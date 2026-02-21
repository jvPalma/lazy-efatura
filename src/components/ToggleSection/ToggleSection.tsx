import styles from "./ToggleSection.module.css";

interface ToggleSectionProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  onExport: () => void;
  onImport: () => void;
}

export const ToggleSection = ({
  enabled,
  onToggle,
  onExport,
  onImport,
}: ToggleSectionProps) => {
  return (
    <div className={styles["row"]}>
      <div className={styles["toggleCell"]}>
        <span className={styles["label"]}>Ativo</span>
        <label className={styles["toggle"]}>
          <input
            data-testid="toggle-enabled"
            type="checkbox"
            className={styles["toggleInput"]}
            checked={enabled}
            onChange={(e) => onToggle(e.target.checked)}
          />
          <span className={styles["slider"]} />
        </label>
      </div>
      <button
        type="button"
        className={styles["actionBtn"]}
        onClick={onExport}
        aria-label="Exportar dados"
        data-tooltip="Exportar"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </button>
      <button
        type="button"
        className={styles["actionBtn"]}
        onClick={onImport}
        aria-label="Importar dados"
        data-tooltip="Importar"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </button>
    </div>
  );
};
