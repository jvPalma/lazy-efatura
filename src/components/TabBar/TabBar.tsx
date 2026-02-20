import { PageType } from "../../types";
import styles from "./TabBar.module.css";

interface TabBarProps {
  activeTab: PageType;
  onTabChange: (tab: PageType) => void;
}

export const TabBar = ({ activeTab, onTabChange }: TabBarProps) => {
  return (
    <div className={styles["tabBar"]}>
      <button
        type="button"
        className={`${styles["tab"]} ${activeTab === "faturas" ? styles["active"] : ""}`}
        onClick={() => onTabChange("faturas")}
      >
        Faturas
      </button>
      <button
        type="button"
        className={`${styles["tab"]} ${activeTab === "receitas" ? styles["active"] : ""}`}
        onClick={() => onTabChange("receitas")}
      >
        Receitas
      </button>
    </div>
  );
};
