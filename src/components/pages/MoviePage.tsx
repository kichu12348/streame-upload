import { useState, useEffect, useCallback } from "react";
import {
  FiFilm,
  FiAward,
  FiImage,
  FiUpload,
  FiPlus,
  FiCheck,
  FiRefreshCw,
  FiAlertCircle,
  FiInfo,
  FiTrash2,
} from "react-icons/fi";
import {
  API_BASE_URL,
  createMovie,
  listMovies,
  uploadCover,
  deleteMovie,
} from "../../api";
import { chunkedUpload, CHUNK_SIZE } from "../../helpers/upload";
import type { Movie, AlertState } from "../../types";
import { FileDropzone } from "../ui/FileDropzone";
import { ProgressBar } from "../ui/ProgressBar";
import { StatusBadge } from "../ui/StatusBadge";

export function MoviePage() {
  const [tab, setTab] = useState<"add" | "list">("add");
  const [step, setStep] = useState(0);

  // Form
  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  // State
  const [movieId, setMovieId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [alert, setAlert] = useState<AlertState | null>(null);

  // List
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchMovies = useCallback(async () => {
    setLoadingList(true);
    try {
      setMovies(await listMovies());
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoadingList(false);
    }
  }, []);

  const handleDeleteMovie = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this movie?")) return;
    try {
      await deleteMovie(id);
      fetchMovies();
      setAlert({ type: "success", msg: "Movie deleted successfully." });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    }
  };

  useEffect(() => {
    if (tab === "list") fetchMovies();
  }, [tab, fetchMovies]);

  const reset = () => {
    setStep(0);
    setTitle("");
    setCoverImage("");
    setCoverFile(null);
    setVideoFile(null);
    setMovieId(null);
    setUploadPct(0);
    setAlert(null);
  };

  const handleCreateMovie = async () => {
    if (!title)
      return setAlert({
        type: "error",
        msg: "Title is required.",
      });
    if (!coverImage && !coverFile)
      return setAlert({
        type: "error",
        msg: "Cover image is required.",
      });

    setLoading(true);
    setAlert({ type: "info", msg: "Creating movie..." });
    try {
      let finalCoverImage = coverImage;

      // Upload cover file if provided
      if (coverFile) {
        finalCoverImage = await uploadCover(coverFile);
      }

      const m = await createMovie(title, finalCoverImage);
      setMovieId(m.id);
      setStep(1);
      setAlert({
        type: "success",
        msg: `Movie "${m.title}" created! Now upload the video file.`,
      });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadVideo = async () => {
    if (!videoFile || !movieId) return;
    setLoading(true);
    setAlert({ type: "info", msg: "Uploading... please wait." });
    try {
      await chunkedUpload(videoFile, movieId, "movie", (p) => setUploadPct(p));
      setStep(2);
      setAlert({
        type: "success",
        msg: "Upload complete! Video is being processed in the background.",
      });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Movie Info", "Upload Video", "Done"];

  return (
    <>
      <div className="tabs">
        <button
          id="movies-tab-add"
          className={`tab-btn ${tab === "add" ? "active" : ""}`}
          onClick={() => setTab("add")}
        >
          <FiPlus style={{ marginRight: 6 }} /> Add Movie
        </button>
        <button
          id="movies-tab-list"
          className={`tab-btn ${tab === "list" ? "active" : ""}`}
          onClick={() => setTab("list")}
        >
          <FiFilm style={{ marginRight: 6 }} /> Library
        </button>
      </div>

      {tab === "add" && (
        <div className="fade-in">
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={i}>
                <div
                  className={`step-circle ${i < step ? "done" : i === step ? "active" : "pending"}`}
                >
                  {i < step ? <FiCheck /> : i + 1}
                </div>
                <span className={`step-label ${i === step ? "active" : ""}`}>
                  {s}
                </span>
                {i < steps.length - 1 && <div className="step-line" />}
              </div>
            ))}
          </div>

          {step === 0 && (
            <div className="card fade-in">
              <div className="card-title">
                <FiFilm /> Movie Details
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="movie-title">
                    Title
                  </label>
                  <input
                    id="movie-title"
                    className="form-input"
                    type="text"
                    placeholder="e.g. Inception"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="movie-cover">
                    Cover Image URL
                  </label>
                  <input
                    id="movie-cover"
                    className="form-input"
                    type="url"
                    placeholder="https://..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">— or pick a cover file —</label>
                  <FileDropzone
                    accept="image/*"
                    label="Drop cover image here"
                    hint="JPG, PNG, WebP"
                    onFile={(f) => {
                      setCoverFile(f);
                      setCoverImage(URL.createObjectURL(f));
                    }}
                    file={coverFile}
                    icon={<FiImage size={24} />}
                  />
                </div>
              </div>
              {alert && (
                <div className={`alert alert-${alert.type}`}>
                  {alert.type === "error" ? <FiAlertCircle /> : <FiInfo />}{" "}
                  {alert.msg}
                </div>
              )}
              <button
                id="movie-create-btn"
                className="btn btn-primary btn-full"
                onClick={handleCreateMovie}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : <FiPlus />} Create
                Movie
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="card fade-in">
              <div className="card-title">
                <FiUpload /> Upload Video
              </div>
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                  marginBottom: 16,
                }}
              >
                Uploading in{" "}
                {Math.ceil(videoFile ? videoFile.size / CHUNK_SIZE : 5)} chunks
                of 5 MB each.
              </p>
              <FileDropzone
                accept="video/*"
                label="Drop your video file here"
                hint="MKV, MP4, AVI — up to several GB"
                onFile={setVideoFile}
                file={videoFile}
                icon={<FiFilm size={24} />}
              />
              {loading && (
                <ProgressBar pct={uploadPct} label="Uploading video..." />
              )}
              {alert && (
                <div className={`alert alert-${alert.type}`}>
                  {alert.type === "error" ? <FiAlertCircle /> : <FiInfo />}{" "}
                  {alert.msg}
                </div>
              )}
              <button
                id="movie-upload-btn"
                className="btn btn-primary btn-full"
                onClick={handleUploadVideo}
                disabled={!videoFile || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload /> Upload Video
                  </>
                )}
              </button>
            </div>
          )}

          {step === 2 && (
            <div
              className="card fade-in"
              style={{ textAlign: "center", padding: "48px 28px" }}
            >
              <div
                style={{
                  fontSize: "3rem",
                  marginBottom: 12,
                  color: "var(--accent)",
                }}
              >
                <FiAward />
              </div>
              <div
                style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}
              >
                All done!
              </div>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  marginBottom: 24,
                }}
              >
                Your movie is queued for processing. It will be ready to stream
                once FFmpeg finishes.
              </p>
              <button
                id="movie-add-another-btn"
                className="btn btn-ghost"
                onClick={reset}
              >
                <FiPlus /> Add Another Movie
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "list" && (
        <div className="fade-in">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <span
              style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}
            >
              {movies.length} movie(s)
            </span>
            <button
              id="movies-refresh-btn"
              className="btn btn-ghost btn-sm"
              onClick={fetchMovies}
              disabled={loadingList}
            >
              <FiRefreshCw /> Refresh
            </button>
          </div>
          {loadingList ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <span
                className="spinner"
                style={{ borderTopColor: "var(--accent)" }}
              />
            </div>
          ) : movies.length === 0 ? (
            <div className="empty-state">
              <FiFilm size={32} />
              <p>No movies yet. Add your first one!</p>
            </div>
          ) : (
            <div className="media-list">
              {movies.map((m) => (
                <div className="media-item" key={m.id}>
                  <div className="media-item-thumb">
                    {m.coverImage ? (
                      <img src={API_BASE_URL + m.coverImage} alt={m.title} />
                    ) : (
                      <FiImage />
                    )}
                  </div>
                  <div className="media-item-info">
                    <div className="media-item-title">{m.title}</div>
                    <div className="media-item-meta">{m.id}</div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    <StatusBadge status={m.status} />
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDeleteMovie(m.id)}
                      style={{
                        color: "var(--danger)",
                        ...(m.status !== "ready"
                          ? { cursor: "not-allowed", opacity: 0.5 }
                          : {}),
                      }}
                      disabled={m.status !== "ready"}
                      title="Delete Movie"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
