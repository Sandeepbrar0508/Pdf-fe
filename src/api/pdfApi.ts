// PDF API utility for Express backend
export const baseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

// Types




export const initChunkUpload = async (payload: any) => {
  const response = await fetch(`${baseUrl}/api/chunk-upload/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${payload.token}`, },
    body: JSON.stringify(payload),
  });
  return response.json();
};

export const uploadChunk = async (formData: FormData, token: string) => {
  console.log('Uploading chunk with formData:', formData);
  const response = await fetch(`${baseUrl}/api/chunk-upload/chunks`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return response.json();
};



export const getFileStream = async (
  payload: { fileId: string },
  token: string
) => {
  // Fetch all thumbnails using the new API endpoint
  const response = await fetch(`${baseUrl}/api/chunk-upload/stream/${payload.fileId}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}`,'Cache-Control': 'no-cache' },
  });
  return response.blob();
};

// Helper function to convert stream to blob with progress
export const streamToBlob = async (
  stream: ReadableStream<Uint8Array>,
  contentLength: number,
  onProgress?: (progress: number) => void
): Promise<Blob> => {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let receivedLength = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;
      
      chunks.push(value);
      receivedLength += value.length;
      
      if (onProgress && contentLength > 0) {
        const progress = Math.round((receivedLength / contentLength) * 100);
        onProgress(progress);
      }
    }
  } finally {
    reader.releaseLock();
  }

  // Convert chunks to proper format for Blob
  const blobParts = chunks.map(chunk => {
    // Create a new Uint8Array with a proper ArrayBuffer
    const newArray = new Uint8Array(chunk.length);
    newArray.set(chunk);
    return newArray;
  });

  return new Blob(blobParts, { type: 'application/pdf' });
};

export const finalizeChunkUpload = async (fileId: string) => {
  const response = await fetch(`${baseUrl}/api/chunk-upload/finalize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });
  return response.json();
};

export const cleanupChunkUpload = async (fileId: string) => {
  await fetch(`${baseUrl}/api/chunk-upload/cleanup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });
};

export const deletePdfPages = async (fileId: string, pagesToDelete: number[],token:any) => {
  const response = await fetch(`${baseUrl}/api/pdf/delete-pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json',Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fileId, pagesToDelete }),
  });
  return response.json();
};

export const downloadPdf = async (fileId: string) => {
  const response = await fetch(`${baseUrl}/api/pdf/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });
  return response.json();
};

export const cleanupPdf = async (fileId: string) => {
  await fetch(`${baseUrl}/api/pdf/cleanup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });
};

