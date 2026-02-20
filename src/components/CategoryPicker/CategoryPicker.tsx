import { CATEGORY_BUTTONS_MAPPING } from "../../types";
import { CATEGORY_BG_COLORS, CATEGORY_ICONS } from "../CategoryIcon";
import styles from "./CategoryPicker.module.css";

interface CategoryPickerProps {
  rejectedCategories: CATEGORY_BUTTONS_MAPPING[];
  onSelect: (category: CATEGORY_BUTTONS_MAPPING) => void;
  onClose: () => void;
}

const GRID_CATEGORIES = [
  CATEGORY_BUTTONS_MAPPING.Saude,
  CATEGORY_BUTTONS_MAPPING.Educacao,
  CATEGORY_BUTTONS_MAPPING["Alimentacao/Hotelaria"],
  CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"],
  CATEGORY_BUTTONS_MAPPING["Reparacao Motas"],
  CATEGORY_BUTTONS_MAPPING.Ginasio,
  CATEGORY_BUTTONS_MAPPING.Transportes,
  CATEGORY_BUTTONS_MAPPING.Imoveis,
  CATEGORY_BUTTONS_MAPPING.Lares,
  CATEGORY_BUTTONS_MAPPING["Animais de Estimacao"],
  CATEGORY_BUTTONS_MAPPING["Jornais e Revista"],
  CATEGORY_BUTTONS_MAPPING.Cabeleireiro,
];

const SHORT_LABELS: Partial<Record<string, string>> = {
  "Reparacao Automovel": "Rep Carro",
  "Reparacao Motas": "Rep Mota",
  "Alimentacao/Hotelaria": "Alimentacao",
  "Animais de Estimacao": "Animais",
  "Jornais e Revista": "Jornais",
};

export const CategoryPicker = ({
  rejectedCategories,
  onSelect,
  onClose,
}: CategoryPickerProps) => {
  const renderButton = (cat: CATEGORY_BUTTONS_MAPPING, className: string) => {
    const name = CATEGORY_BUTTONS_MAPPING[cat] ?? "";
    const isRejected = rejectedCategories.includes(cat);
    const bg = CATEGORY_BG_COLORS[name] ?? "#6B7280";
    const svg = CATEGORY_ICONS[name];
    const label = SHORT_LABELS[name] ?? name;

    return (
      <button
        key={cat}
        type="button"
        className={`${className} ${isRejected ? styles["rejected"] : ""}`}
        disabled={isRejected}
        style={{ backgroundColor: bg }}
        onClick={() => onSelect(cat)}
        data-testid={`category-option-${name}`}
        title={name}
      >
        {svg && <span dangerouslySetInnerHTML={{ __html: svg }} />}
        <span className={styles["label"]}>{label}</span>
      </button>
    );
  };

  return (
    <div className={styles["overlay"]} onClick={onClose}>
      <div
        className={styles["grid"]}
        onClick={(e) => e.stopPropagation()}
        data-testid="category-picker"
      >
        {GRID_CATEGORIES.map((cat) => renderButton(cat, styles["item"] ?? ""))}
        {renderButton(
          CATEGORY_BUTTONS_MAPPING.Outros,
          `${styles["item"] ?? ""} ${styles["fullWidth"] ?? ""}`,
        )}
      </div>
    </div>
  );
};
