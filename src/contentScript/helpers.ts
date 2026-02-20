import { CATEGORY_BUTTONS_MAPPING, PageType } from "../types";

export const hasActiveButton = (rowEl: Element): boolean =>
  rowEl.querySelector(".selecaoSector button.active") !== null;

export const isErrorRow = (rowEl: Element): boolean =>
  rowEl.querySelector("td[colspan]") !== null;

export const extractNifFromRow = (
  rowEl: Element,
): { nif: string; companyName: string } | null => {
  const text = rowEl.firstChild?.textContent?.trim() ?? "";
  const dashIndex = text.indexOf(" - ");
  if (dashIndex === -1) return null;

  const nif = text.slice(0, dashIndex).trim();
  const companyName = text.slice(dashIndex + 3).trim();

  if (!nif || !/^\d+$/.test(nif)) return null;
  return { nif, companyName };
};

export const getActiveCategoryIndex = (
  rowEl: Element,
): CATEGORY_BUTTONS_MAPPING | null => {
  const buttons = rowEl.querySelectorAll(".selecaoSector button");
  for (let i = 0; i < buttons.length; i++) {
    if (buttons[i]?.classList.contains("active")) {
      // Map button position back to CATEGORY_BUTTONS_MAPPING
      // Positions 0-5 map directly, position 6+ maps to enum value 7+
      return i >= 6
        ? ((i + 1) as CATEGORY_BUTTONS_MAPPING)
        : (i as CATEGORY_BUTTONS_MAPPING);
    }
  }
  return null;
};

// --- Receitas helpers ---

export const detectPageType = (): PageType | null => {
  if (document.querySelector("#listaPendencias > tbody")) return "faturas";
  if (document.querySelector("#listaPossiveisAssociarReceita > tbody"))
    return "receitas";
  return null;
};

export const extractNifFromReceitaRow = (
  rowEl: Element,
): { nif: string; companyName: string } | null => {
  const td = rowEl.querySelector("td.leftText");
  const text = td?.textContent?.trim() ?? "";
  const dashIndex = text.indexOf(" - ");
  if (dashIndex === -1) return null;

  const nif = text.slice(0, dashIndex).trim();
  const companyName = text.slice(dashIndex + 3).trim();

  if (!nif || !/^\d+$/.test(nif)) return null;
  return { nif, companyName };
};

export const parseEuroValue = (text: string): number => {
  // "11,25 €" → 11.25
  const cleaned = text.replaceAll(/[€\s]/g, "").replace(",", ".");
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : 0;
};

export const getReceitaRowValue = (rowEl: Element): number => {
  const td = rowEl.children[3];
  return parseEuroValue(td?.textContent ?? "");
};
