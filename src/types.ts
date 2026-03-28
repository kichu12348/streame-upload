export type MediaStatus = "pending" | "processing" | "ready";

export interface Movie {
  id: string;
  title: string;
  coverImage: string;
  status: MediaStatus;
  audios?: string[];
  subtitles?: string[];
}

export interface Series {
  id: string;
  title: string;
  description?: string;
  coverImage: string;
}

export interface Episode {
  id: string;
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  status: MediaStatus;
  audios?: string[];
  subtitles?: string[];
}

export interface AlertState {
  type: "success" | "error" | "info";
  msg: string;
}
