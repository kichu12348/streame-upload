import { useState, useEffect, useCallback } from "react";
import {
  FiTv,
  FiAward,
  FiFilm,
  FiImage,
  FiUpload,
  FiPlus,
  FiCheck,
  FiInfo,
  FiList,
  FiAlertCircle,
  FiTrash2,
} from "react-icons/fi";
import {
  createSeries,
  listSeries,
  createEpisode,
  listEpisodes,
  deleteEpisode,
  uploadCover,
  API_BASE_URL,
} from "../../api";
import { chunkedUpload } from "../../helpers/upload";
import type { Series, Episode, AlertState } from "../../types";
import { FileDropzone } from "../ui/FileDropzone";
import { ProgressBar } from "../ui/ProgressBar";
import { StatusBadge } from "../ui/StatusBadge";

export function SeriesPage() {
  const [tab, setTab] = useState<"add-series" | "add-episode" | "list">(
    "add-series",
  );

  // Series form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [seriesStep, setSeriesStep] = useState(0);
  const [createdSeriesId, setCreatedSeriesId] = useState<string | null>(null);

  // Episode form
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [selectedSeriesId, setSelectedSeriesId] = useState("");
  const [seasonNum, setSeasonNum] = useState(1);
  const [episodeNum, setEpisodeNum] = useState(1);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [epStep, setEpStep] = useState(0);
  const [createdEpisodeId, setCreatedEpisodeId] = useState<string | null>(null);

  // List
  const [listSeriesLocal, setListSeriesLocal] = useState<Series[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedListSeries, setSelectedListSeries] = useState("");
  const [loadingList, setLoadingList] = useState(false);

  // Shared
  const [loading, setLoading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const fetchSeriesList = useCallback(async () => {
    try {
      const s = await listSeries();
      setSeriesList(s);
      setListSeriesLocal(s);
    } catch (e: any) {
      console.error(e);
    }
  }, []);

  const fetchEpisodes = useCallback(async () => {
    if (!selectedListSeries) {
      setEpisodes([]);
      return;
    }
    setLoadingList(true);
    try {
      setEpisodes(await listEpisodes(selectedListSeries));
    } finally {
      setLoadingList(false);
    }
  }, [selectedListSeries]);

  const handleDeleteEpisode = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this episode?"))
      return;
    try {
      await deleteEpisode(id);
      fetchEpisodes();
      setAlert({ type: "success", msg: "Episode deleted successfully." });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    }
  };

  useEffect(() => {
    fetchSeriesList();
  }, [fetchSeriesList]);

  useEffect(() => {
    if (tab === "list" || tab === "add-episode") fetchSeriesList();
  }, [tab, fetchSeriesList]);

  useEffect(() => {
    fetchEpisodes();
  }, [fetchEpisodes]);

  const resetSeries = () => {
    setTitle("");
    setDescription("");
    setCoverImage("");
    setCoverFile(null);
    setSeriesStep(0);
    setCreatedSeriesId(null);
    setAlert(null);
  };

  const resetEpisode = (keepSeriesInfo = false) => {
    if (!keepSeriesInfo) {
      setSelectedSeriesId("");
      setSeasonNum(1);
      setEpisodeNum(1);
    } else {
      setEpisodeNum((prev) => prev + 1);
    }
    setVideoFile(null);
    setEpStep(0);
    setCreatedEpisodeId(null);
    setUploadPct(0);
    setAlert(null);
  };

  const handleCreateSeries = async () => {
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
    setAlert({ type: "info", msg: "Creating series..." });
    try {
      let finalCoverImage = coverImage;

      // Upload cover file if provided
      if (coverFile) {
        finalCoverImage = await uploadCover(coverFile);
      }

      const s = await createSeries(title, description, finalCoverImage);
      setCreatedSeriesId(s.id);
      setSeriesStep(1);
      setAlert({ type: "success", msg: `Series "${s.title}" created!` });
      fetchSeriesList();
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEpisode = async () => {
    if (!selectedSeriesId)
      return setAlert({ type: "error", msg: "Please select a series." });
    setLoading(true);
    setAlert(null);
    try {
      const ep = await createEpisode(selectedSeriesId, seasonNum, episodeNum);
      setCreatedEpisodeId(ep.id);
      setEpStep(1);
      setAlert({
        type: "success",
        msg: `Episode S${seasonNum}E${episodeNum} created. Now upload the video.`,
      });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadEpisode = async () => {
    if (!videoFile || !createdEpisodeId) return;
    setLoading(true);
    setAlert({ type: "info", msg: "Uploading episode video..." });
    try {
      await chunkedUpload(videoFile, createdEpisodeId, "episode", (p) =>
        setUploadPct(p),
      );
      setEpStep(2);
      setAlert({
        type: "success",
        msg: "Episode uploaded and queued for processing!",
      });
    } catch (e: any) {
      setAlert({ type: "error", msg: e.message });
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Episode Info", "Upload Video", "Done"];

  return (
    <>
      <div className="tabs">
        <button
          id="series-tab-add"
          className={`tab-btn ${tab === "add-series" ? "active" : ""}`}
          onClick={() => setTab("add-series")}
        >
          <FiPlus /> New Series
        </button>
        <button
          id="series-tab-episode"
          className={`tab-btn ${tab === "add-episode" ? "active" : ""}`}
          onClick={() => setTab("add-episode")}
        >
          <FiFilm /> Add Episode
        </button>
        <button
          id="series-tab-list"
          className={`tab-btn ${tab === "list" ? "active" : ""}`}
          onClick={() => setTab("list")}
        >
          <FiList /> Library
        </button>
      </div>

      {/* —— Add Series —— */}
      {tab === "add-series" && (
        <div className="fade-in">
          {seriesStep === 0 && (
            <div className="card">
              <div className="card-title">
                <FiTv /> Series Details
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="series-title">
                    Title
                  </label>
                  <input
                    id="series-title"
                    className="form-input"
                    type="text"
                    placeholder="e.g. Breaking Bad"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="series-desc">
                    Description (optional)
                  </label>
                  <textarea
                    id="series-desc"
                    className="form-textarea"
                    placeholder="Short synopsis..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="series-cover">
                    Cover Image URL
                  </label>
                  <input
                    id="series-cover"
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
                id="series-create-btn"
                className="btn btn-primary btn-full"
                onClick={handleCreateSeries}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : <FiPlus />} Create
                Series
              </button>
            </div>
          )}
          {seriesStep === 1 && (
            <div
              className="card fade-in"
              style={{ textAlign: "center", padding: "48px 28px" }}
            >
              <div
                style={{
                  fontSize: "3rem",
                  marginBottom: 12,
                  color: "var(--primary)",
                }}
              >
                <FiTv />
              </div>
              <div
                style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}
              >
                Series created!
              </div>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  marginBottom: 8,
                }}
              >
                ID:{" "}
                <code style={{ color: "var(--accent)" }}>
                  {createdSeriesId}
                </code>
              </p>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  marginBottom: 24,
                }}
              >
                Now head to "Add Episode" to add episodes to this series.
              </p>
              <div
                style={{ display: "flex", gap: 10, justifyContent: "center" }}
              >
                <button
                  id="series-add-another-btn"
                  className="btn btn-ghost"
                  onClick={resetSeries}
                >
                  <FiPlus /> Add Another
                </button>
                <button
                  id="series-goto-episode-btn"
                  className="btn btn-primary"
                  onClick={() => {
                    resetSeries();
                    setTab("add-episode");
                    setSelectedSeriesId(createdSeriesId!);
                  }}
                >
                  <FiFilm /> Add Episode
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* —— Add Episode —— */}
      {tab === "add-episode" && (
        <div className="fade-in">
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={i}>
                <div
                  className={`step-circle ${i < epStep ? "done" : i === epStep ? "active" : "pending"}`}
                >
                  {i < epStep ? <FiCheck /> : i + 1}
                </div>
                <span className={`step-label ${i === epStep ? "active" : ""}`}>
                  {s}
                </span>
                {i < steps.length - 1 && <div className="step-line" />}
              </div>
            ))}
          </div>

          {epStep === 0 && (
            <div className="card fade-in">
              <div className="card-title">
                <FiFilm /> Episode Details
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="ep-series">
                    Series
                  </label>
                  <select
                    id="ep-series"
                    className="form-select"
                    value={selectedSeriesId}
                    onChange={(e) => setSelectedSeriesId(e.target.value)}
                  >
                    <option value="">— Select a series —</option>
                    {seriesList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-grid form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ep-season">
                      Season
                    </label>
                    <input
                      id="ep-season"
                      className="form-input"
                      type="number"
                      min={1}
                      value={seasonNum}
                      onChange={(e) => setSeasonNum(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ep-number">
                      Episode
                    </label>
                    <input
                      id="ep-number"
                      className="form-input"
                      type="number"
                      min={1}
                      value={episodeNum}
                      onChange={(e) => setEpisodeNum(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
              {alert && (
                <div className={`alert alert-${alert.type}`}>
                  {alert.type === "error" ? <FiAlertCircle /> : <FiInfo />}{" "}
                  {alert.msg}
                </div>
              )}
              <button
                id="ep-create-btn"
                className="btn btn-primary btn-full"
                onClick={handleCreateEpisode}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : <FiPlus />} Create
                Episode
              </button>
            </div>
          )}

          {epStep === 1 && (
            <div className="card fade-in">
              <div className="card-title">
                <FiUpload /> Upload Episode Video
              </div>
              <FileDropzone
                accept="video/*"
                label="Drop episode video here"
                hint="MKV, MP4, AVI"
                onFile={setVideoFile}
                file={videoFile}
                icon={<FiFilm size={24} />}
              />
              {loading && (
                <ProgressBar pct={uploadPct} label="Uploading episode..." />
              )}
              {alert && (
                <div className={`alert alert-${alert.type}`}>
                  {alert.type === "error" ? <FiAlertCircle /> : <FiInfo />}{" "}
                  {alert.msg}
                </div>
              )}
              <button
                id="ep-upload-btn"
                className="btn btn-primary btn-full"
                onClick={handleUploadEpisode}
                disabled={!videoFile || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload /> Upload Episode
                  </>
                )}
              </button>
            </div>
          )}

          {epStep === 2 && (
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
                Episode uploaded!
              </div>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  marginBottom: 24,
                }}
              >
                Processing started in the background.
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "center",
                }}
              >
                <button
                  id="ep-add-next-btn"
                  className="btn btn-primary"
                  onClick={() => resetEpisode(true)}
                >
                  <FiPlus /> Add Next Episode
                </button>
                <button
                  id="ep-add-another-btn"
                  className="btn btn-ghost"
                  onClick={() => resetEpisode(false)}
                >
                  <FiList /> Start Fresh
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* —— Library —— */}
      {tab === "list" && (
        <div className="fade-in">
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label" htmlFor="list-series-select">
              Filter by Series
            </label>
            <select
              id="list-series-select"
              className="form-select"
              value={selectedListSeries}
              onChange={(e) => setSelectedListSeries(e.target.value)}
            >
              <option value="">— All series —</option>
              {listSeriesLocal.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          {!selectedListSeries ? (
            <div className="media-list">
              {listSeriesLocal.length === 0 ? (
                <div className="empty-state">
                  <FiTv size={32} />
                  <p>No series yet. Add your first one!</p>
                </div>
              ) : (
                listSeriesLocal.map((s) => (
                  <div className="media-item" key={s.id}>
                    <div className="media-item-thumb">
                      {s.coverImage ? (
                        <img src={API_BASE_URL + s.coverImage} alt={s.title} />
                      ) : (
                        <FiImage />
                      )}
                    </div>
                    <div className="media-item-info">
                      <div className="media-item-title">{s.title}</div>
                      <div className="media-item-meta">
                        {s.description || "No description"}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                      }}
                    >
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedListSeries(s.id)}
                      >
                        <FiList /> Episodes
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginBottom: 16 }}
                onClick={() => setSelectedListSeries("")}
              >
                ← Back to series
              </button>
              {loadingList ? (
                <div style={{ textAlign: "center", padding: 40 }}>
                  <span
                    className="spinner"
                    style={{ borderTopColor: "var(--accent)" }}
                  />
                </div>
              ) : episodes.length === 0 ? (
                <div className="empty-state">
                  <FiFilm size={32} />
                  <p>No episodes for this series yet.</p>
                </div>
              ) : (
                <div className="media-list">
                  {episodes.map((ep) => (
                    <div className="media-item" key={ep.id}>
                      <div
                        className="media-item-thumb"
                        style={{
                          justifyContent: "center",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "var(--accent)",
                        }}
                      >
                        S{ep.seasonNumber}E{ep.episodeNumber}
                      </div>
                      <div className="media-item-info">
                        <div className="media-item-title">
                          Season {ep.seasonNumber}, Episode {ep.episodeNumber}
                        </div>
                        <div className="media-item-meta">{ep.id}</div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          alignItems: "center",
                        }}
                      >
                        <StatusBadge status={ep.status} />
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{
                            ...(ep.status !== "ready"
                              ? { cursor: "not-allowed", opacity: 0.5 }
                              : {}),
                            color: "var(--danger)",
                          }}
                          disabled={ep.status !== "ready"}
                          onClick={() => handleDeleteEpisode(ep.id)}
                          title="Delete Episode"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
