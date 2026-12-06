import fs from 'node:fs/promises';
import { createDocumentFromUploadService,listDocumentsForUserService,getDocumentMetaService,getDocumentFileService,deleteDocumentService,searchInDocumentService,queryDocumentService } from './rag.service.js';

export const createDocumentController=async(req,res,next)=>{
  try { const data=await createDocumentFromUploadService(req.file,req.user.id); res.status(201).json({success:true,message:'Document uploaded and processed.',data}); } catch(e){ if(req.file?.path) await fs.unlink(req.file.path).catch(()=>{}); next(e); }
};
export const listDocumentsController=async(req,res,next)=>{
  try { const data=await listDocumentsForUserService(req.user.id); res.json({success:true,message:'Documents fetched successfully.',data}); } catch(e){next(e);}
};
export const getDocumentMetaController=async(req,res,next)=>{
  try { const data=await getDocumentMetaService(req.params.documentId,req.user.id); res.json({success:true,message:'Document fetched successfully.',data}); } catch(e){next(e);}
};
export const getDocumentFileController=async(req,res,next)=>{
  try { const data=await getDocumentFileService(req.params.documentId,req.user.id); res.type('application/pdf').set('Content-Disposition',`inline; filename="${String(data.title).replace(/["\\r\\n]/g,'_')}"`).sendFile(data.absolutePath); } catch(e){next(e);}
};
export const deleteDocumentController=async(req,res,next)=>{
  try { const data=await deleteDocumentService(req.params.documentId,req.user.id); res.json({success:true,message:'Document deleted successfully.',data}); } catch(e){next(e);}
};
export const searchInDocumentController=async(req,res,next)=>{
  try { const data=await searchInDocumentService({documentId:req.params.documentId,userId:req.user.id,query:req.query.query,k:req.query.k}); res.json({success:true,message:'Ranked chunk excerpts',data}); } catch(e){next(e);}
};
export const queryDocumentController=async(req,res,next)=>{
  try { const data=await queryDocumentService({documentId:req.params.documentId,userId:req.user.id,query:req.body.query}); res.json({success:true,message:'Answer and citations',data}); } catch(e){next(e);}
};
