import { useState } from "react";
import Sidebar, { type SidebarPage } from "./components/Sidebar/Sidebar";
import { MoviePage } from "./components/pages/MoviePage";
import { SeriesPage } from "./components/pages/SeriesPage";

export default function App() {
  const [page, setPage] = useState<SidebarPage>("movies");

  return (
    <div className="app-layout">
      <Sidebar activePage={page} onNavigate={setPage} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
        }}
      >
        <main className="main-content">
          <div className="page-header">
            {page === "movies" ? (
              <>
                <h1 className="page-title">Movies</h1>
                <p className="page-subtitle">
                  Add new movies and upload their video files.
                </p>
              </>
            ) : (
              <>
                <h1 className="page-title">Series & Episodes</h1>
                <p className="page-subtitle">
                  Create series, then add episodes with their video files.
                </p>
              </>
            )}
          </div>

          {page === "movies" && <MoviePage />}
          {page === "series" && <SeriesPage />}
        </main>
      </div>
    </div>
  );
}
