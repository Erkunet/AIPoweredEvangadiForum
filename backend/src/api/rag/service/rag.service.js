import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { PDFParse } from 'pdf-parse';
import { db, safeExecute } from '../../../../db/config.js';
import { BadRequestError, NotFoundError } from '../../../utils/errors/index.js';
import {
  generateEmbedding as embedText,
  cosineSimilarity,
  generateStructuredJson,
} from "../../../utils/gemini.js";

const generateText = async (prompt) => {
  const res = await generateStructuredJson({
    systemInstruction:
      'Return a JSON object with a single key "answer" containing your response.',
    prompt,
  });
  return res?.answer || "";
};

const root = path.resolve(process.env.RAG_UPLOAD_DIR || 'uploads/rag');
const maxChunks = Number(process.env.RAG_MAX_CHUNKS_PER_DOC || 1000);
const chunkSize = Number(process.env.RAG_CHUNK_CHARS || 900);
const overlap = Number(process.env.RAG_CHUNK_OVERLAP || 120);
const threshold = Number(process.env.RAG_SEARCH_THRESHOLD || 0.45);
const safeName = name => path.basename(name).replace(/[^a-zA-Z0-9._-]/g,'_');

export async function assertOwnedDocument(documentId,userId) {
  const rows=await safeExecute('SELECT * FROM documents WHERE document_id=? AND user_id=? LIMIT 1',[documentId,userId]);
  if(!rows.length) throw new NotFoundError('Document not found.');
  return rows[0];
}
function splitIntoChunks(text) {
  const clean=String(text||'').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').trim();
  const chunks=[];
  let start=0;
  while(start<clean.length && chunks.length<maxChunks) {
    let end=Math.min(start+chunkSize,clean.length);
    if(end<clean.length) {
      const boundary=clean.lastIndexOf('\n',end);
      if(boundary>start+Math.floor(chunkSize*0.55)) end=boundary;
    }
    const piece=clean.slice(start,end).trim();
    if(piece) chunks.push(piece);
    if(end>=clean.length) break;
    start=Math.max(end-overlap,start+1);
  }
  return chunks;
}

export async function createDocumentFromUploadService(file,userId) {
  if(!file) throw new BadRequestError('Select a PDF file to upload.');
  const userDir=path.join(root,String(userId));
  await fs.mkdir(userDir,{recursive:true});
  const storedName=`${Date.now()}-${crypto.randomUUID()}.pdf`;
  const absolutePath=path.join(userDir,storedName);
  await fs.writeFile(absolutePath,file.buffer,{flag:'wx'});
  const relativePath=path.relative(process.cwd(),absolutePath);
  const insert=await safeExecute(
    "INSERT INTO documents (user_id,title,mime_type,storage_path,byte_size,status) VALUES (?,?, 'application/pdf', ?, ?, 'processing')",
    [userId,safeName(file.originalname),relativePath,file.size],
  );
  const documentId=insert.insertId;
  try {
    const parser=new PDFParse({data:file.buffer});
    let parsed;
    try { parsed=await parser.getText(); } finally { await parser.destroy(); }
    const text=parsed?.text || '';
    if(text.trim().length < Number(process.env.RAG_MIN_TEXT_CHARS || 50)) {
      throw new BadRequestError('This PDF does not contain enough extractable text. Scanned PDFs need OCR before upload.');
    }
    const chunks=splitIntoChunks(text);
    const connection=await db.getConnection();
    try {
      await connection.beginTransaction();
      for(let i=0;i<chunks.length;i++) {
        const [chunkResult]=await connection.execute(
          'INSERT INTO document_chunks (document_id,chunk_index,content) VALUES (?,?,?)',[documentId,i,chunks[i]],
        );
        try {
          const vector=await embedText(chunks[i],'RETRIEVAL_DOCUMENT');
          await connection.execute(
            "INSERT INTO document_chunk_vectors (chunk_id,source_text,embedding,status) VALUES (?,?,?,'ready')",
            [chunkResult.insertId,chunks[i],JSON.stringify(vector)],
          );
        } catch(error) {
          throw new Error(`Embedding failed for PDF chunk ${i+1}: ${error.message}`);
        }
      }
      await connection.execute("UPDATE documents SET status='ready',error_message=NULL WHERE document_id=?",[documentId]);
      await connection.commit();
    } catch(error) {
      await connection.rollback();
      throw error;
    } finally { connection.release(); }
    return (await assertOwnedDocument(documentId,userId));
  } catch(error) {
    await safeExecute("UPDATE documents SET status='failed',error_message=? WHERE document_id=?",[String(error.message).slice(0,2000),documentId]);
    throw error;
  }
}

// T-24: List all RAG documents uploaded by the authenticated user
export const listDocumentsForUserService = async ({ userId }) => {
  const documents = await safeExecute(
    `SELECT
       document_id,
       title,
       mime_type,
       byte_size,
       status,
       error_message,
       created_at,
       updated_at
     FROM documents
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId],
  );

  return documents;
};
// export async function listDocumentsForUserService(userId) {
//   return safeExecute('SELECT document_id,title,mime_type,byte_size,status,error_message,created_at,updated_at FROM documents WHERE user_id=? ORDER BY created_at DESC',[userId]);
// }
export async function getDocumentMetaService(documentId,userId) { return assertOwnedDocument(documentId,userId); }
export async function getDocumentFileService(documentId,userId) {
  const doc=await assertOwnedDocument(documentId,userId);
  const absolute=path.resolve(process.cwd(),doc.storage_path);
  if(!absolute.startsWith(root + path.sep) && absolute!==root) throw new BadRequestError('Invalid document storage path.');
  return { ...doc, absolutePath:absolute };
}
export async function deleteDocumentService(documentId,userId) {
  const doc=await assertOwnedDocument(documentId,userId);
  await safeExecute('DELETE FROM documents WHERE document_id=? AND user_id=?',[documentId,userId]);
  try { await fs.unlink(path.resolve(process.cwd(),doc.storage_path)); } catch(e) { if(e.code!=='ENOENT') console.error('Unable to remove PDF file:',e.message); }
  return {id:Number(documentId)};
}
export async function searchInDocumentService({documentId,userId,query,k=5}) {
  const doc=await assertOwnedDocument(documentId,userId);
  if(doc.status!=='ready') throw new BadRequestError(`Document is ${doc.status}; search is available when processing is complete.`);
  const queryVector=await embedText(query,'RETRIEVAL_QUERY');
  const rows=await safeExecute(
    `SELECT c.chunk_id,c.chunk_index,c.content,v.embedding FROM document_chunks c
     JOIN document_chunk_vectors v ON v.chunk_id=c.chunk_id
     WHERE c.document_id=? AND v.status='ready'`,[documentId],
  );
  const results=rows.map(r=>{
    let vector=r.embedding; if(typeof vector==='string') {try{vector=JSON.parse(vector)}catch{vector=[]}}
    return {chunkId:r.chunk_id,chunkIndex:r.chunk_index,score:cosineSimilarity(queryVector,vector),excerpt:r.content};
  }).filter(r=>r.score>=threshold).sort((a,b)=>b.score-a.score).slice(0,Math.min(Math.max(Number(k)||5,1),20));
  return {query,results};
}
export async function queryDocumentService({documentId,userId,query}) {
  const found=await searchInDocumentService({documentId,userId,query,k:8});
  if(!found.results.length) return {answer:'I could not find relevant information in this document to answer that question.',citations:[],chunksUsed:[]};
  const context=found.results.map((r,i)=>`[${i+1}] ${r.excerpt}`).join('\n\n');
  const prompt=`Answer the user using ONLY the provided PDF excerpts. If the excerpts do not contain the answer, clearly say so. Do not use outside knowledge or invent details. Cite claims with [1], [2], etc.\n\nPDF excerpts:\n${context}\n\nQuestion: ${query}\n\nAnswer:`;
  const answer=await generateText(prompt);
  return {
    answer,
    citations:found.results.map((r,i)=>({ref:i+1,chunkIndex:r.chunkIndex})),
    chunksUsed:found.results.map(r=>r.chunkId),
  };
}
