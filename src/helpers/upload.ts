import { initUpload, uploadChunk, completeUpload } from "../api";

export const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB

export async function chunkedUpload(
  file: File,
  referenceId: string,
  referenceType: "movie" | "episode",
  onProgress: (percent: number) => void,
): Promise<{ success: boolean; message: string }> {
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  const MAX_RETRIES = 3;

  const { uploadId } = await initUpload(
    file.name,
    totalChunks,
    referenceId,
    referenceType,
  );

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const blob = file.slice(start, end);

    let attempt = 0;
    while (attempt < MAX_RETRIES) {
      try {
        await uploadChunk(uploadId, i, blob, file.name);
        break; // Success
      } catch (error) {
        attempt++;
        if (attempt >= MAX_RETRIES) {
          throw new Error(
            `Failed to upload chunk ${i} after ${MAX_RETRIES} attempts`,
          );
        }
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt)); // exponential backoff
      }
    }

    onProgress(Math.round(((i + 1) / totalChunks) * 100));
  }

  return completeUpload(uploadId);
}
