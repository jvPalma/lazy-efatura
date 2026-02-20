import { CATEGORY_BUTTONS_MAPPING } from "../../types";
import { CATEGORY_BG_COLORS, CATEGORY_ICONS } from "./icons";
import styles from "./CategoryIcon.module.css";

interface CategoryIconProps {
  category: CATEGORY_BUTTONS_MAPPING | null;
  size?: number;
  opacity?: number;
  onClick?: () => void;
}

export const CategoryIcon = ({
  category,
  size = 32,
  opacity = 1,
  onClick,
}: CategoryIconProps) => {
  const name = category === null ? null : CATEGORY_BUTTONS_MAPPING[category];
  const svg = name ? CATEGORY_ICONS[name] : null;
  const bg = name ? CATEGORY_BG_COLORS[name] : "#6B7280";

  return (
    <button
      type="button"
      className={styles["icon"]}
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color: "#fff",
        opacity,
      }}
      onClick={onClick}
      data-testid="category-icon"
      aria-label={name ?? "Sem categoria"}
    >
      {svg ? (
        <span dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <span className={styles["placeholder"]}>?</span>
      )}
    </button>
  );
};
