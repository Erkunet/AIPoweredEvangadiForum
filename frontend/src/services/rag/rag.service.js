// const API_BASE = import.meta.env.VITE_API_URL || "";

// const getAuthHeaders = () => {
//   const token =
//     localStorage.getItem("token") ||
//     localStorage.getItem("authToken") ||
//     localStorage.getItem("accessToken") ||
//     "";

//   return token ? { Authorization: `Bearer ${token}` } : {};
// };

// const parseJsonOrThrow = async (response) => {
//   const data = await response.json().catch(() => null);
//   if (!response.ok) {
//     const message =
//       data?.message || data?.error || `Request failed (${response.status})`;
//     throw new Error(message);
//   }
//   return data;
// };

// export async function listDocuments() {
//   const response = await fetch(`${API_BASE}/api/rag/documents`, {
//     method: "GET",
//     headers: {
//       ...getAuthHeaders(),
//     },
//   });
//   return parseJsonOrThrow(response);
// }

// export async function uploadPdf(file) {
//   const formData = new FormData();
//   formData.append("file", file);

//   const response = await fetch(`${API_BASE}/api/rag/documents`, {
//     method: "POST",
//     headers: {
//       ...getAuthHeaders(),
//     },
//     body: formData,
//   });
//   return parseJsonOrThrow(response);
// }

// export async function deleteDocument(documentId) {
//   const response = await fetch(
//     `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}`,
//     {
//       method: "DELETE",
//       headers: {
//         ...getAuthHeaders(),
//       },
//     },
//   );
//   return parseJsonOrThrow(response);
// }

// export async function searchInDocument(documentId, query) {
//   const params = new URLSearchParams({ q: query });
//   const response = await fetch(
//     `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/search?${params.toString()}`,
//     {
//       method: "GET",
//       headers: {
//         ...getAuthHeaders(),
//       },
//     },
//   );
//   return parseJsonOrThrow(response);
// }

// export async function queryDocument(documentId, query) {
//   const response = await fetch(
//     `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/query`,
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         ...getAuthHeaders(),
//       },
//       body: JSON.stringify({ query, question: query }),
//     },
//   );
//   return parseJsonOrThrow(response);
// }

// export async function fetchPdfObjectUrl(documentId) {
//   const response = await fetch(
//     `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/file`,
//     {
//       method: "GET",
//       headers: {
//         ...getAuthHeaders(),
//       },
//     },
//   );

//   if (!response.ok) {
//     const errData = await response.json().catch(() => null);
//     throw new Error(
//       errData?.message ||
//         errData?.error ||
//         `Failed to load file (${response.status})`,
//     );
//   }

//   const blob = await response.blob();
//   return URL.createObjectURL(blob);
// }

const API_BASE = import.meta.env.VITE_API_URL || "";

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    "";

  return token ? { Authorization: `Bearer ${token}` } : {};
};

const parseJsonOrThrow = async (response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data?.message ||
      data?.msg ||
      data?.error ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
};

export async function listDocuments() {
  const response = await fetch(`${API_BASE}/api/rag/documents`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });
  return parseJsonOrThrow(response);
}

export async function uploadPdf(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/api/rag/documents`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });
  return parseJsonOrThrow(response);
}

export async function deleteDocument(documentId) {
  const response = await fetch(
    `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}`,
    {
      method: "DELETE",
      headers: {
        ...getAuthHeaders(),
      },
    },
  );
  return parseJsonOrThrow(response);
}

export async function searchInDocument(documentId, query) {
  const cleanQuery = typeof query === "string" ? query.trim() : "";
  if (!cleanQuery) {
    throw new Error("Please enter a search term.");
  }

  const params = new URLSearchParams({
    query: cleanQuery,
    q: cleanQuery,
  });

  const response = await fetch(
    `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/search?${params.toString()}`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    },
  );
  return parseJsonOrThrow(response);
}

export async function queryDocument(documentId, query) {
  const cleanQuery = typeof query === "string" ? query.trim() : "";
  if (!cleanQuery) {
    throw new Error("Please enter a question.");
  }

  const response = await fetch(
    `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/query`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ query: cleanQuery, question: cleanQuery }),
    },
  );
  return parseJsonOrThrow(response);
}

export async function fetchPdfObjectUrl(documentId) {
  const response = await fetch(
    `${API_BASE}/api/rag/documents/${encodeURIComponent(documentId)}/file`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    },
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => null);
    throw new Error(
      errData?.message ||
        errData?.msg ||
        errData?.error ||
        `Failed to load file (${response.status})`,
    );
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
