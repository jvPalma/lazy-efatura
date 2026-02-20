import { useState } from "react";
import { CATEGORY_BUTTONS_MAPPING, NifEntry } from "../../types";
import { CategoryIcon } from "../CategoryIcon";
import { CategoryPicker } from "../CategoryPicker";
import styles from "./NifCard.module.css";

const STATUS_BORDER_COLORS: Record<string, string> = {
  validated: "#22c55eab",
  pending: "#F59E0B",
  unknown: "#4B5563",
  error: "#EF4444",
};

interface NifCardProps {
  entry: NifEntry;
  onSelectCategory: (nif: string, category: CATEGORY_BUTTONS_MAPPING) => void;
  onRename: (nif: string, customName: string) => void;
  onReset?: (nif: string) => void;
}

export const NifCard = ({
  entry,
  onSelectCategory,
  onRename,
  onReset,
}: NifCardProps) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(entry.customName);

  const title = entry.customName || entry.originalName || entry.nif;
  const subtitle = entry.originalName
    ? `${entry.nif} - ${entry.originalName}`
    : entry.nif;

  const visualStatus =
    entry.rejectedCategories.length > 0 ? "error" : entry.status;

  const iconOpacity =
    entry.status === "validated" ? 1 : entry.status === "pending" ? 0.6 : 0.4;

  const borderColor = STATUS_BORDER_COLORS[visualStatus] ?? "#4B5563";
  const borderStyle = visualStatus === "validated" ? "solid" : "dashed";

  const handleSaveEdit = () => {
    const trimmed = editValue.trim();
    onRename(entry.nif, trimmed);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSaveEdit();
    if (e.key === "Escape") {
      setEditValue(entry.customName);
      setEditing(false);
    }
  };

  return (
    <>
      <div
        className={styles["card"]}
        style={{ borderColor, borderStyle }}
        data-testid="nif-card"
      >
        <CategoryIcon
          category={entry.category}
          opacity={iconOpacity}
          onClick={() => setPickerOpen(true)}
        />
        <div className={styles["content"]}>
          <div className={styles["titleRow"]}>
            {editing ? (
              <input
                type="text"
                className={styles["editInput"]}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleKeyDown}
                autoFocus
                data-testid="nif-name-input"
              />
            ) : (
              <span className={styles["title"]}>{title}</span>
            )}
            {!editing && (
              <button
                type="button"
                className={styles["editBtn"]}
                onClick={() => {
                  setEditValue(entry.customName);
                  setEditing(true);
                }}
                aria-label="Editar nome"
              >
                &#9998;
              </button>
            )}
          </div>
          <span className={styles["subtitle"]}>{subtitle}</span>
        </div>
        {onReset && entry.status !== "unknown" && (
          <button
            type="button"
            className={styles["resetBtn"]}
            onClick={() => onReset(entry.nif)}
            aria-label="Repor estado"
            title="Repor"
          >
            &times;
          </button>
        )}
      </div>
      {pickerOpen && (
        <CategoryPicker
          rejectedCategories={entry.rejectedCategories}
          onSelect={(cat) => {
            onSelectCategory(entry.nif, cat);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
};
