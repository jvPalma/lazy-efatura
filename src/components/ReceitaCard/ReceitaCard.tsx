import { ReceitaEntry, ReceitaValueCoverage } from "../../types";
import styles from "./ReceitaCard.module.css";

interface ReceitaCardProps {
  entry: ReceitaEntry;
  onUpdate: (
    nif: string,
    hasReceita: boolean | null,
    valueCovered: ReceitaValueCoverage | null,
  ) => void;
}

const COVERAGE_OPTIONS: ReceitaValueCoverage[] = ["TOTAL", "HALF", "CUSTOM"];

const COVERAGE_LABELS: Record<ReceitaValueCoverage, string> = {
  TOTAL: "Total",
  HALF: "Metade",
  CUSTOM: "Personalizado",
};

export const ReceitaCard = ({ entry, onUpdate }: ReceitaCardProps) => {
  const title = entry.customName || entry.originalName || entry.nif;
  const subtitle = entry.originalName
    ? `${entry.nif} - ${entry.originalName}`
    : entry.nif;

  const handleReceita = (value: boolean) => {
    if (entry.hasReceita === value) {
      onUpdate(entry.nif, null, null);
      return;
    }
    onUpdate(entry.nif, value, value ? (entry.valueCovered ?? "TOTAL") : null);
  };

  const handleCoverage = (coverage: ReceitaValueCoverage) => {
    if (entry.valueCovered === coverage) return;
    onUpdate(entry.nif, true, coverage);
  };

  const yesClass =
    entry.hasReceita === true
      ? `${styles["receitaBtn"]} ${styles["receitaYes"]}`
      : styles["receitaBtn"];

  const noClass =
    entry.hasReceita === false
      ? `${styles["receitaBtn"]} ${styles["receitaNo"]}`
      : styles["receitaBtn"];

  return (
    <div className={styles["card"]} data-testid="receita-card">
      <div className={styles["header"]}>
        <span className={styles["title"]}>{title}</span>
        <span className={styles["subtitle"]}>{subtitle}</span>
      </div>

      <div className={styles["controls"]}>
        <button
          type="button"
          className={yesClass}
          onClick={() => handleReceita(true)}
          data-testid="receita-yes"
        >
          Sim
        </button>
        <button
          type="button"
          className={noClass}
          onClick={() => handleReceita(false)}
          data-testid="receita-no"
        >
          Não
        </button>
      </div>

      {entry.hasReceita === true && (
        <div className={styles["coverageRow"]}>
          {COVERAGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={
                entry.valueCovered === opt
                  ? `${styles["coverageBtn"]} ${styles["coverageActive"]}`
                  : styles["coverageBtn"]
              }
              onClick={() => handleCoverage(opt)}
              data-testid={`coverage-${opt.toLowerCase()}`}
            >
              {COVERAGE_LABELS[opt]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
