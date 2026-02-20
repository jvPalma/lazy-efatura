import styles from "./SearchInput.module.css";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchInput = ({
  value,
  onChange,
  placeholder = "Pesquisar por NIF ou nome...",
}: SearchInputProps) => {
  return (
    <div className={styles["container"]}>
      <svg
        className={styles["searchIcon"]}
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
          clipRule="evenodd"
        />
      </svg>
      <input
        type="text"
        className={styles["input"]}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        data-testid="search-input"
      />
      {value && (
        <button
          type="button"
          className={styles["clear"]}
          onClick={() => onChange("")}
          aria-label="Limpar pesquisa"
        >
          &times;
        </button>
      )}
    </div>
  );
};
