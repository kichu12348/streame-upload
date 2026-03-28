import axios from "axios";
import type { Movie, Series, Episode } from "../types";

export const API_BASE_URL = "http://localhost:3000";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

// ── Movies ─────────────────────────────────────────────────────────────────

export async function createMovie(
  title: string,
  coverImage: string,
): Promise<Movie> {
  const { data } = await api.post<Movie>("/manage/movies", {
    title,
    coverImage,
  });
  return data;
}

export async function listMovies(): Promise<Movie[]> {
  const { data } = await api.get<Movie[]>("/manage/movies");
  return data;
}

export async function updateMovie(
  id: string,
  payload: Partial<Movie>,
): Promise<Movie> {
  const { data } = await api.patch<Movie>(`/manage/movies/${id}`, payload);
  return data;
}

export async function deleteMovie(id: string): Promise<void> {
  await api.delete(`/manage/movies/${id}`);
}

// ── Series ─────────────────────────────────────────────────────────────────

export async function createSeries(
  title: string,
  description: string,
  coverImage: string,
): Promise<Series> {
  const { data } = await api.post<Series>("/manage/series", {
    title,
    description,
    coverImage,
  });
  return data;
}

export async function listSeries(): Promise<Series[]> {
  const { data } = await api.get<Series[]>("/manage/series");
  return data;
}

export async function updateSeries(
  id: string,
  payload: Partial<Series>,
): Promise<Series> {
  const { data } = await api.patch<Series>(`/manage/series/${id}`, payload);
  return data;
}

export async function deleteSeries(id: string): Promise<void> {
  await api.delete(`/manage/series/${id}`);
}

// ── Episodes ───────────────────────────────────────────────────────────────

export async function createEpisode(
  seriesId: string,
  seasonNumber: number,
  episodeNumber: number,
): Promise<Episode> {
  const { data } = await api.post<Episode>("/manage/episodes", {
    seriesId,
    seasonNumber,
    episodeNumber,
  });
  return data;
}

export async function listEpisodes(seriesId: string): Promise<Episode[]> {
  const { data } = await api.get<Episode[]>(
    `/manage/series/${seriesId}/episodes`,
  );
  return data;
}

export async function updateEpisode(
  id: string,
  payload: Partial<Episode>,
): Promise<Episode> {
  const { data } = await api.patch<Episode>(`/manage/episodes/${id}`, payload);
  return data;
}

export async function deleteEpisode(id: string): Promise<void> {
  await api.delete(`/manage/episodes/${id}`);
}

export async function uploadCover(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post<{ success: boolean; coverUrl: string }>(
    "/upload/cover",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return data.coverUrl;
}

// ── Upload init/chunk/complete ─────────────────────────────────────────────

export async function initUpload(
  filename: string,
  totalChunks: number,
  referenceId: string,
  referenceType: "movie" | "episode",
): Promise<{ uploadId: string }> {
  const { data } = await api.post("/upload/init", {
    filename,
    totalChunks,
    referenceId,
    referenceType,
  });
  return data;
}

export async function uploadChunk(
  uploadId: string,
  chunkIndex: number,
  blob: Blob,
  filename: string,
): Promise<void> {
  const fd = new FormData();
  fd.append("chunkIndex", String(chunkIndex));
  fd.append("file", blob, filename);
  await api.post(`/upload/chunk/${uploadId}`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export async function completeUpload(
  uploadId: string,
): Promise<{ success: boolean; message: string }> {
  const { data } = await api.post(`/upload/complete/${uploadId}`);
  return data;
}
