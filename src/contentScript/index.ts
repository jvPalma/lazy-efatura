import { CATEGORY_BUTTONS_MAPPING, NifEntry, ReceitaEntry } from "../types";
import {
  getAppConfig,
  getNifRegistry,
  getReceitaRegistry,
  upsertNifEntry,
  upsertNifEntries,
  upsertReceitaEntry,
} from "../storage";
import { NifRegistry, ReceitaRegistry } from "../storage/types";
import { SidePanelToContentMessage } from "../types/messages";
import { COLUMNS_MAPPING } from "./constants";
import {
  detectPageType,
  extractNifFromReceitaRow,
  extractNifFromRow,
  getActiveCategoryIndex,
  getReceitaRowValue,
  hasActiveButton,
  isErrorRow,
} from "./helpers";

const sendToSidePanel = (msg: unknown): void => {
  chrome.runtime.sendMessage(msg).catch(() => {
    // Side panel may not be open — ignore
  });
};

// --- Shared helpers (no closure dependencies) ---

// Enum values match DOM children indices directly.
// Index 6 is a <p> tag in the portal DOM (not a button),
// and the enum skips 6, so values 0-5 and 7-13 map 1:1.
const categoryEnumToButtonIndex = (
  category: CATEGORY_BUTTONS_MAPPING,
): number => category;

const clickCategoryButton = (
  rowEl: Element,
  category: CATEGORY_BUTTONS_MAPPING,
): void => {
  const container =
    rowEl.children[COLUMNS_MAPPING.CATEGORY_BUTTONS_POSITION]?.children[0];
  if (!container) return;

  const btnIndex = categoryEnumToButtonIndex(category);
  (container.children[btnIndex] as HTMLElement | undefined)?.click();
};

const waitForModalClose = (modal: HTMLElement): Promise<void> =>
  new Promise((resolve) => {
    const check = () => {
      const isVisible =
        modal.classList.contains("in") || modal.style.display === "block";
      if (isVisible) setTimeout(check, 100);
      else resolve();
    };
    setTimeout(check, 100);
  });

const removeStaleBackdrops = () => {
  document
    .querySelectorAll(".modal-backdrop")
    .forEach((backdrop) => backdrop.remove());
};

const formatEuroValue = (value: number): string =>
  value.toFixed(2).replace(".", ",");

const colorReceitaRow = (rowEl: Element, entry: ReceitaEntry): void => {
  let bg = "";
  if (entry.hasReceita === true) {
    if (entry.valueCovered === "CUSTOM") bg = "#f6e455b5";
    else if (entry.valueCovered === "HALF") bg = "#55acf64d";
    else bg = "#55f6734d";
  } else if (entry.hasReceita === false) {
    bg = "#f6555538";
  }
  for (const td of rowEl.children) {
    (td as HTMLElement).style.backgroundColor = bg;
  }
};

// ============================================================
// FATURAS PAGE
// ============================================================

const runFaturas = async () => {
  const table = document.querySelector("#listaPendencias > tbody");
  if (!table) return;

  let tableObserver: MutationObserver | null = null;
  let modalProcessing = false;
  let nifRegistry: NifRegistry = await getNifRegistry();

  // --- Validation logic (pending → validated/rejected) ---

  const validatePendingNifs = async (
    currentNifsInTable: Set<string>,
  ): Promise<void> => {
    const entriesToUpdate: NifEntry[] = [];

    for (const entry of Object.values(nifRegistry)) {
      if (entry.status !== "pending") continue;

      if (!currentNifsInTable.has(entry.nif)) {
        entriesToUpdate.push({ ...entry, status: "validated" });
      }
    }

    if (entriesToUpdate.length > 0) {
      await upsertNifEntries(entriesToUpdate);
      for (const e of entriesToUpdate) {
        nifRegistry[e.nif] = e;
        sendToSidePanel({ type: "NIF_UPDATED", entry: e });
      }
    }
  };

  // --- Validation logic (errored → validated when error disappears) ---

  const validateErroredNifs = async (
    currentErrorNifs: Set<string>,
  ): Promise<void> => {
    const entriesToUpdate: NifEntry[] = [];

    for (const entry of Object.values(nifRegistry)) {
      if (entry.rejectedCategories.length === 0) continue;
      if (currentErrorNifs.has(entry.nif)) continue;

      entriesToUpdate.push({
        ...entry,
        status: "validated",
        rejectedCategories: [],
      });
    }

    if (entriesToUpdate.length > 0) {
      await upsertNifEntries(entriesToUpdate);
      for (const e of entriesToUpdate) {
        nifRegistry[e.nif] = e;
        sendToSidePanel({ type: "NIF_UPDATED", entry: e });
      }
    }
  };

  // --- Check for rejection: NIF row followed by error row ---

  const checkRejection = async (
    rowEl: Element,
    entry: NifEntry,
  ): Promise<void> => {
    const nextSibling = rowEl.nextElementSibling;
    if (!nextSibling || !isErrorRow(nextSibling)) return;

    const rejectedCategory = entry.category;
    const rejectedCategories = [...entry.rejectedCategories];

    if (
      rejectedCategory !== null &&
      !rejectedCategories.includes(rejectedCategory)
    ) {
      rejectedCategories.push(rejectedCategory);
    }

    const updated: NifEntry = {
      ...entry,
      status: "unknown",
      category: null,
      rejectedCategories,
    };

    await upsertNifEntry(updated);
    nifRegistry[updated.nif] = updated;
    sendToSidePanel({ type: "NIF_UPDATED", entry: updated });
  };

  // --- Row processing ---

  const processRows = async (): Promise<void> => {
    if (modalProcessing || table.childElementCount === 0) return;

    tableObserver?.disconnect();

    const pageNifs: NifEntry[] = [];
    const currentNifsInTable = new Set<string>();
    const currentErrorNifs = new Set<string>();

    for (const row of table.children) {
      if (isErrorRow(row)) continue;

      const parsed = extractNifFromRow(row);
      if (!parsed) continue;

      currentNifsInTable.add(parsed.nif);

      const nextSibling = row.nextElementSibling;
      if (nextSibling && isErrorRow(nextSibling)) {
        currentErrorNifs.add(parsed.nif);
      }

      const existing = nifRegistry[parsed.nif];

      if (existing) {
        if (!existing.originalName && parsed.companyName) {
          existing.originalName = parsed.companyName;
          await upsertNifEntry(existing);
        }

        await checkRejection(row, existing);
        const current = nifRegistry[parsed.nif] ?? existing;

        if (current.status === "validated" && current.category !== null) {
          if (!hasActiveButton(row)) {
            clickCategoryButton(row, current.category);
          }
          pageNifs.push(current);
        } else {
          pageNifs.push(current);
        }
      } else {
        const newEntry: NifEntry = {
          nif: parsed.nif,
          category: null,
          originalName: parsed.companyName,
          customName: "",
          status: "unknown",
          rejectedCategories: [],
        };
        await upsertNifEntry(newEntry);
        nifRegistry[parsed.nif] = newEntry;
        pageNifs.push(newEntry);
      }
    }

    await validatePendingNifs(currentNifsInTable);
    await validateErroredNifs(currentErrorNifs);

    sendToSidePanel({ type: "PAGE_DATA", nifs: pageNifs });

    tableObserver?.observe(table, { childList: true, subtree: true });
  };

  // --- User click detection ---

  const observeUserClicks = (): void => {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        const target = mutation.target;
        if (!(target instanceof HTMLElement)) continue;

        if (!target.classList.contains("active") || target.tagName !== "BUTTON")
          continue;

        const row = target.closest("tr");
        if (!row) continue;

        const parsed = extractNifFromRow(row);
        if (!parsed) continue;

        const categoryIndex = getActiveCategoryIndex(row);
        if (categoryIndex === null) continue;

        const existing = nifRegistry[parsed.nif];
        const updated: NifEntry = {
          nif: parsed.nif,
          category: categoryIndex,
          originalName: existing?.originalName ?? parsed.companyName,
          customName: existing?.customName ?? "",
          status: existing?.status === "validated" ? "validated" : "pending",
          rejectedCategories: existing?.rejectedCategories ?? [],
        };

        nifRegistry[parsed.nif] = updated;
        upsertNifEntry(updated);
        sendToSidePanel({ type: "NIF_UPDATED", entry: updated });
      }
    });

    observer.observe(table, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true,
    });
  };

  // --- Message handling from side panel ---

  const handleMessage = (message: SidePanelToContentMessage): void => {
    if (message.type === "SUBMIT_FATURAS") {
      document
        .querySelector<HTMLButtonElement>("#guardarResolverListaPendenciasBtn")
        ?.click();
      return;
    }

    if (message.type === "APPLY_CATEGORY") {
      for (const row of table.children) {
        if (isErrorRow(row)) continue;
        const parsed = extractNifFromRow(row);
        if (parsed?.nif === message.nif) {
          clickCategoryButton(row, message.category);

          const existing = nifRegistry[message.nif];
          const updated: NifEntry = {
            nif: message.nif,
            category: message.category,
            originalName: existing?.originalName ?? "",
            customName: existing?.customName ?? "",
            status: existing?.status === "validated" ? "validated" : "pending",
            rejectedCategories: existing?.rejectedCategories ?? [],
          };
          nifRegistry[message.nif] = updated;
          upsertNifEntry(updated);
          sendToSidePanel({ type: "NIF_UPDATED", entry: updated });
          break;
        }
      }
    } else if (message.type === "RENAME_NIF") {
      const existing = nifRegistry[message.nif];
      if (existing) {
        const updated: NifEntry = {
          ...existing,
          customName: message.customName,
        };
        nifRegistry[message.nif] = updated;
        upsertNifEntry(updated);
        sendToSidePanel({ type: "NIF_UPDATED", entry: updated });
      }
    } else if (message.type === "RESET_NIF") {
      const existing = nifRegistry[message.nif];
      if (existing) {
        const updated: NifEntry = {
          ...existing,
          status: "unknown",
          category: null,
        };
        nifRegistry[message.nif] = updated;
        upsertNifEntry(updated);
        sendToSidePanel({ type: "NIF_UPDATED", entry: updated });
      }
    }
  };

  // --- Init ---

  const modal = document.querySelector<HTMLElement>("#modalPendencias");

  const confirmModalIfVisible = async () => {
    if (!modal) return;
    const isVisible =
      modal.classList.contains("in") || modal.style.display === "block";
    if (!isVisible) return;

    modalProcessing = true;
    const allBtn = modal.querySelector<HTMLButtonElement>(
      ".modal-footer #allBtn",
    );
    if (allBtn) {
      allBtn.click();
      await waitForModalClose(modal);
      removeStaleBackdrops();
    }
    modalProcessing = false;
  };

  if (modal) {
    const modalObserver = new MutationObserver(() => {
      confirmModalIfVisible();
    });
    modalObserver.observe(modal, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
  }

  tableObserver = new MutationObserver(() => {
    processRows();
  });
  tableObserver.observe(table, { childList: true, subtree: true });

  observeUserClicks();

  chrome.runtime.onMessage.addListener((message: SidePanelToContentMessage) => {
    handleMessage(message);
  });

  await processRows();
};

// ============================================================
// RECEITAS PAGE
// ============================================================

const runReceitas = async () => {
  const table = document.querySelector(
    "#listaPossiveisAssociarReceita > tbody",
  );
  if (!table) return;

  let receitaRegistry: ReceitaRegistry = await getReceitaRegistry();
  let tableObserver: MutationObserver | null = null;

  const applyReceitaToRow = (rowEl: Element, entry: ReceitaEntry): void => {
    const controlsDiv = rowEl.querySelector(".controls");
    if (!controlsDiv) return;

    const simCheckbox = controlsDiv.querySelector<HTMLInputElement>(
      ".temReceitaCheckSim",
    );
    const naoCheckbox = controlsDiv.querySelector<HTMLInputElement>(
      ".temReceitaCheckNao",
    );
    const valueInput =
      controlsDiv.querySelector<HTMLInputElement>(".valorReceitaValue");

    if (!simCheckbox || !naoCheckbox) return;

    if (entry.hasReceita === true) {
      if (!simCheckbox.checked) simCheckbox.click();

      if (valueInput && entry.valueCovered !== "CUSTOM") {
        const rowValue = getReceitaRowValue(rowEl);
        const fillValue =
          entry.valueCovered === "HALF"
            ? Math.round((rowValue / 2) * 100) / 100
            : rowValue;

        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value",
        )?.set;
        nativeInputValueSetter?.call(valueInput, formatEuroValue(fillValue));
        valueInput.dispatchEvent(new Event("input", { bubbles: true }));
        valueInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else if (entry.hasReceita === false && !naoCheckbox.checked) {
      naoCheckbox.click();
    }

    colorReceitaRow(rowEl, entry);
  };

  // --- Row processing ---

  const processReceitaRows = async (): Promise<void> => {
    if (table.childElementCount === 0) return;

    tableObserver?.disconnect();

    const pageEntries: ReceitaEntry[] = [];

    for (const row of table.children) {
      const parsed = extractNifFromReceitaRow(row);
      if (!parsed) continue;

      const existing = receitaRegistry[parsed.nif];

      if (existing) {
        if (!existing.originalName && parsed.companyName) {
          existing.originalName = parsed.companyName;
          await upsertReceitaEntry(existing);
        }

        // Auto-fill for configured entries
        if (existing.hasReceita !== null) {
          applyReceitaToRow(row, existing);
        }

        pageEntries.push(existing);
      } else {
        const newEntry: ReceitaEntry = {
          nif: parsed.nif,
          originalName: parsed.companyName,
          customName: "",
          hasReceita: null,
          valueCovered: null,
        };
        await upsertReceitaEntry(newEntry);
        receitaRegistry[parsed.nif] = newEntry;
        pageEntries.push(newEntry);
      }
    }

    sendToSidePanel({ type: "RECEITA_PAGE_DATA", entries: pageEntries });

    tableObserver?.observe(table, { childList: true, subtree: true });
  };

  // --- Message handling from side panel ---

  const handleMessage = (message: SidePanelToContentMessage): void => {
    if (message.type === "SUBMIT_RECEITAS") {
      document
        .querySelector<HTMLButtonElement>(
          "#guardarAssociarReceitasDocumentosBtn",
        )
        ?.click();
      return;
    }

    if (message.type !== "APPLY_RECEITA") return;

    const existing = receitaRegistry[message.nif];
    const updated: ReceitaEntry = {
      nif: message.nif,
      originalName: existing?.originalName ?? "",
      customName: existing?.customName ?? "",
      hasReceita: message.hasReceita,
      valueCovered: message.valueCovered,
    };

    receitaRegistry[message.nif] = updated;
    upsertReceitaEntry(updated);
    sendToSidePanel({ type: "RECEITA_UPDATED", entry: updated });

    // Apply to matching rows in the table
    for (const row of table.children) {
      const parsed = extractNifFromReceitaRow(row);
      if (parsed?.nif === message.nif) {
        applyReceitaToRow(row, updated);
      }
    }
  };

  // --- Init ---

  tableObserver = new MutationObserver(() => {
    processReceitaRows();
  });
  tableObserver.observe(table, { childList: true, subtree: true });

  chrome.runtime.onMessage.addListener((message: SidePanelToContentMessage) => {
    handleMessage(message);
  });

  await processReceitaRows();
};

// ============================================================
// MAIN — detect page type and run appropriate logic
// ============================================================

const run = async () => {
  const config = await getAppConfig();
  if (!config.enabled) return;

  const pageType = detectPageType();
  if (!pageType) return;

  sendToSidePanel({ type: "ACTIVE_PAGE", page: pageType });

  if (pageType === "faturas") {
    await runFaturas();
  } else {
    await runReceitas();
  }
};

run();
