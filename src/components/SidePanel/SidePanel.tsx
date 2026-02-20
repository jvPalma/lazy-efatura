import { useCallback, useMemo, useRef, useState } from "react";
import {
  CATEGORY_BUTTONS_MAPPING,
  NifEntry,
  PageType,
  ReceitaEntry,
  ReceitaValueCoverage,
} from "../../types";
import {
  getNifRegistry,
  getReceitaRegistry,
  upsertNifEntries,
  upsertReceitaEntries,
} from "../../storage";
import { useConfig } from "../../hooks/useConfig";
import { usePageData } from "../../hooks/usePageData";
import { useNifRegistry } from "../../hooks/useNifRegistry";
import { useReceitaRegistry } from "../../hooks/useReceitaRegistry";
import { ToggleSection } from "../ToggleSection";
import { NifSection } from "../NifSection";
import { SearchInput } from "../SearchInput";
import { TabBar } from "../TabBar";
import { ReceitaCard } from "../ReceitaCard";
import styles from "./SidePanel.module.css";

const sendToContentScript = async (msg: unknown): Promise<void> => {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, msg).catch(() => {});
  }
};

const reverseOrder = <T,>(entries: T[]): T[] => entries.toReversed();

const receitaSortKey = (e: ReceitaEntry): number => {
  if (e.hasReceita === null || e.hasReceita === undefined) return 0;
  if (e.hasReceita === false) return 1;
  if (e.valueCovered === "CUSTOM") return 2;
  if (e.valueCovered === "HALF") return 3;
  // TOTAL
  return 4;
};

interface ReceitaGroup {
  label: string;
  entries: ReceitaEntry[];
}

const groupReceitas = (entries: ReceitaEntry[]): ReceitaGroup[] => {
  const sorted = entries.toSorted(
    (a, b) => receitaSortKey(a) - receitaSortKey(b),
  );

  const unconfigured: ReceitaEntry[] = [];
  const no: ReceitaEntry[] = [];
  const custom: ReceitaEntry[] = [];
  const half: ReceitaEntry[] = [];
  const total: ReceitaEntry[] = [];

  for (const e of sorted) {
    const key = receitaSortKey(e);
    if (key === 0) unconfigured.push(e);
    else if (key === 1) no.push(e);
    else if (key === 2) custom.push(e);
    else if (key === 3) half.push(e);
    else total.push(e);
  }

  return [
    { label: "Por configurar", entries: unconfigured },
    { label: "Sem receita", entries: no },
    { label: "Personalizado", entries: custom },
    { label: "Metade", entries: half },
    { label: "Total", entries: total },
  ].filter((g) => g.entries.length > 0);
};

const filterBySearch = (entries: NifEntry[], query: string): NifEntry[] => {
  if (!query.trim()) return entries;
  const q = query.toLowerCase();
  return entries.filter(
    (n) =>
      n.nif.includes(q) ||
      n.originalName.toLowerCase().includes(q) ||
      n.customName.toLowerCase().includes(q),
  );
};

export const SidePanel = () => {
  const { config, loading: configLoading, updateConfig } = useConfig();
  const { activePage, pageNifs } = usePageData();
  const { allEntries, loading: registryLoading } = useNifRegistry();
  const { allEntries: receitaEntries, loading: receitaLoading } =
    useReceitaRegistry();
  const [activeTab, setActiveTab] = useState<PageType>("faturas");
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync tab to content script's active page when it reports in
  const effectiveTab = activePage ?? activeTab;

  const handleTabChange = (tab: PageType) => {
    setActiveTab(tab);
  };

  const handleToggle = (enabled: boolean) => {
    updateConfig({ enabled });
  };

  const handleExport = useCallback(async () => {
    const [nifRegistry, receitaRegistry] = await Promise.all([
      getNifRegistry(),
      getReceitaRegistry(),
    ]);
    const exportData = { nifs: nifRegistry, receitas: receitaRegistry };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lazy-efatura-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const imported = JSON.parse(text) as Record<string, unknown>;

        // Support both new format { nifs, receitas } and legacy { [nif]: NifEntry }
        if ("nifs" in imported && typeof imported["nifs"] === "object") {
          const nifs = Object.values(
            imported["nifs"] as Record<string, NifEntry>,
          );
          if (nifs.length > 0) await upsertNifEntries(nifs);

          if (
            "receitas" in imported &&
            typeof imported["receitas"] === "object"
          ) {
            const receitas = Object.values(
              imported["receitas"] as Record<string, ReceitaEntry>,
            );
            if (receitas.length > 0) await upsertReceitaEntries(receitas);
          }
        } else {
          // Legacy format: flat NifEntry record
          const entries = Object.values(imported as Record<string, NifEntry>);
          if (entries.length > 0) await upsertNifEntries(entries);
        }
      } catch {
        console.error("Failed to import file");
      }

      e.target.value = "";
    },
    [],
  );

  // --- Faturas handlers ---

  const handleSelectCategory = (
    nif: string,
    category: CATEGORY_BUTTONS_MAPPING,
  ) => {
    sendToContentScript({ type: "APPLY_CATEGORY", nif, category });
  };

  const handleRename = (nif: string, customName: string) => {
    sendToContentScript({ type: "RENAME_NIF", nif, customName });
  };

  const handleReset = (nif: string) => {
    sendToContentScript({ type: "RESET_NIF", nif });
  };

  // --- Receita handlers ---

  const handleReceitaUpdate = (
    nif: string,
    hasReceita: boolean | null,
    valueCovered: ReceitaValueCoverage | null,
  ) => {
    if (hasReceita !== null) {
      sendToContentScript({
        type: "APPLY_RECEITA",
        nif,
        hasReceita,
        valueCovered,
      });
    }
  };

  // --- Faturas grouping ---

  const { errorEntries, unknownEntries, pendingEntries, validatedEntries } =
    useMemo(() => {
      const error: NifEntry[] = [];
      const unknown: NifEntry[] = [];
      const pending: NifEntry[] = [];
      const validated: NifEntry[] = [];

      for (const entry of allEntries) {
        if (entry.rejectedCategories.length > 0) {
          error.push(entry);
        } else if (entry.status === "unknown") {
          unknown.push(entry);
        } else if (entry.status === "pending") {
          pending.push(entry);
        } else {
          validated.push(entry);
        }
      }

      return {
        errorEntries: reverseOrder(error),
        unknownEntries: reverseOrder(unknown),
        pendingEntries: reverseOrder(pending),
        validatedEntries: reverseOrder(validated),
      };
    }, [allEntries]);

  const pageNifSet = useMemo(
    () => new Set(pageNifs.map((n) => n.nif)),
    [pageNifs],
  );

  // Sort validated: page entries first, then the rest
  const sortedValidated = useMemo(() => {
    const onPage: NifEntry[] = [];
    const offPage: NifEntry[] = [];
    for (const entry of validatedEntries) {
      if (pageNifSet.has(entry.nif)) {
        onPage.push(entry);
      } else {
        offPage.push(entry);
      }
    }
    return [...onPage, ...offPage];
  }, [validatedEntries, pageNifSet]);

  const filteredValidated = useMemo(
    () => filterBySearch(sortedValidated, search),
    [sortedValidated, search],
  );

  const receitaGroups = useMemo(
    () => groupReceitas(receitaEntries),
    [receitaEntries],
  );

  const validatedCollapsedLimit = useMemo(() => {
    const onPageCount = validatedEntries.filter((e) =>
      pageNifSet.has(e.nif),
    ).length;
    return onPageCount > 0 ? onPageCount : undefined;
  }, [validatedEntries, pageNifSet]);

  if (configLoading || registryLoading || receitaLoading) {
    return <div className={styles["loading"]}>A carregar...</div>;
  }

  const sharedProps = {
    onSelectCategory: handleSelectCategory,
    onRename: handleRename,
  };

  return (
    <div className={styles["panel"]}>
      <div className={styles["content"]}>
        <ToggleSection
          enabled={config?.enabled ?? true}
          onToggle={handleToggle}
          onExport={handleExport}
          onImport={handleImport}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        <TabBar activeTab={effectiveTab} onTabChange={handleTabChange} />

        {effectiveTab === "faturas" && (
          <>
            <button
              type="button"
              className={styles["submitBtn"]}
              onClick={() => sendToContentScript({ type: "SUBMIT_FATURAS" })}
              data-testid="submit-faturas"
            >
              Submeter
            </button>

            <NifSection title="Erros" entries={errorEntries} {...sharedProps} />

            <NifSection
              title="Desconhecido"
              entries={unknownEntries}
              {...sharedProps}
            />

            <NifSection
              title="A processar"
              entries={pendingEntries}
              {...sharedProps}
              onReset={handleReset}
            />

            <NifSection
              title="Validado"
              entries={filteredValidated}
              {...sharedProps}
              onReset={handleReset}
              collapsedLimit={validatedCollapsedLimit}
            >
              <SearchInput value={search} onChange={setSearch} />
            </NifSection>
          </>
        )}

        {effectiveTab === "receitas" && (
          <div className={styles["receitaList"]}>
            {receitaEntries.length > 0 && (
              <button
                type="button"
                className={styles["submitBtn"]}
                onClick={() => sendToContentScript({ type: "SUBMIT_RECEITAS" })}
                data-testid="submit-receitas"
              >
                Submeter
              </button>
            )}
            {receitaGroups.length === 0 && (
              <div className={styles["emptyState"]}>
                Nenhuma receita encontrada. Abre a página de receitas no
                e-Fatura para carregar as entradas.
              </div>
            )}
            {receitaGroups.map((group) => (
              <div key={group.label} className={styles["receitaGroup"]}>
                <div className={styles["receitaGroupLabel"]}>
                  {group.label}
                  <span className={styles["receitaGroupCount"]}>
                    {group.entries.length}
                  </span>
                </div>
                {group.entries.map((entry) => (
                  <ReceitaCard
                    key={entry.nif}
                    entry={entry}
                    onUpdate={handleReceitaUpdate}
                  />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
