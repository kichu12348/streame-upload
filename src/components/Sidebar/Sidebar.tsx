import styles from "./Sidebar.module.css";
import { FiFilm, FiTv, FiVideo } from "react-icons/fi";

export type SidebarPage = "movies" | "series";

interface SidebarProps {
  activePage: SidebarPage;
  onNavigate: (page: SidebarPage) => void;
}

const navItems: { id: SidebarPage; label: string; icon: React.ReactNode }[] = [
  { id: "movies", label: "Movies", icon: <FiFilm size={17} /> },
  { id: "series", label: "Series & Episodes", icon: <FiTv size={17} /> },
];

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <FiVideo size={26} className={styles.logoIcon} />
        <span className={styles.logoText}>Streame CMS</span>
      </div>

      <span className={styles.sectionLabel}>Content</span>

      {navItems.map((item) => (
        <button
          key={item.id}
          id={`nav-${item.id}`}
          className={`${styles.navItem} ${activePage === item.id ? styles.active : ""}`}
          onClick={() => onNavigate(item.id)}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </aside>
  );
}
