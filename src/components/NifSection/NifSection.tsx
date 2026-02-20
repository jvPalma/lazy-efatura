import { useState } from "react";
import { CATEGORY_BUTTONS_MAPPING, NifEntry } from "../../types";
import { NifCard } from "../NifCard";
import styles from "./NifSection.module.css";

interface NifSectionProps {
  title: string;
  entries: NifEntry[];
  onSelectCategory: (nif: string, category: CATEGORY_BUTTONS_MAPPING) => void;
  onRename: (nif: string, customName: string) => void;
  onReset?: (nif: string) => void;
  collapsedLimit?: number;
  children?: React.ReactNode;
}

export const NifSection = ({
  title,
  entries,
  onSelectCategory,
  onRename,
  onReset,
  collapsedLimit,
  children,
}: NifSectionProps) => {
  const [expanded, setExpanded] = useState(false);

  if (entries.length === 0 && !children) return null;

  const hasLimit =
    collapsedLimit !== undefined && entries.length > collapsedLimit;
  const visible =
    hasLimit && !expanded ? entries.slice(0, collapsedLimit) : entries;
  const hiddenCount = entries.length - (collapsedLimit ?? 0);

  return (
    <div className={styles["section"]} data-testid="nif-section">
      <h3 className={styles["title"]}>
        {title}
        <span className={styles["count"]}>{entries.length}</span>
      </h3>
      {children}
      <div className={styles["list"]}>
        {visible.map((entry) => (
          <NifCard
            key={entry.nif}
            entry={entry}
            onSelectCategory={onSelectCategory}
            onRename={onRename}
            onReset={onReset}
          />
        ))}
      </div>
      {hasLimit && !expanded && (
        <button
          type="button"
          className={styles["showMore"]}
          onClick={() => setExpanded(true)}
        >
          Mostrar mais {hiddenCount}
        </button>
      )}
      {hasLimit && expanded && (
        <button
          type="button"
          className={styles["showMore"]}
          onClick={() => setExpanded(false)}
        >
          Mostrar menos
        </button>
      )}
    </div>
  );
};
