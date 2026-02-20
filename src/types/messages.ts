import {
  CATEGORY_BUTTONS_MAPPING,
  NifEntry,
  PageType,
  ReceitaEntry,
  ReceitaValueCoverage,
} from "./index";

// Content Script → Side Panel

export interface ActivePageMessage {
  type: "ACTIVE_PAGE";
  page: PageType;
}

// Faturas
export interface PageDataMessage {
  type: "PAGE_DATA";
  nifs: NifEntry[];
}

export interface NifUpdatedMessage {
  type: "NIF_UPDATED";
  entry: NifEntry;
}

// Receitas
export interface ReceitaPageDataMessage {
  type: "RECEITA_PAGE_DATA";
  entries: ReceitaEntry[];
}

export interface ReceitaUpdatedMessage {
  type: "RECEITA_UPDATED";
  entry: ReceitaEntry;
}

// Side Panel → Content Script (via chrome.tabs.sendMessage)

export interface ApplyCategoryMessage {
  type: "APPLY_CATEGORY";
  nif: string;
  category: CATEGORY_BUTTONS_MAPPING;
}

export interface RenameNifMessage {
  type: "RENAME_NIF";
  nif: string;
  customName: string;
}

export interface ResetNifMessage {
  type: "RESET_NIF";
  nif: string;
}

export interface ApplyReceitaMessage {
  type: "APPLY_RECEITA";
  nif: string;
  hasReceita: boolean;
  valueCovered: ReceitaValueCoverage | null;
}

export interface SubmitFaturasMessage {
  type: "SUBMIT_FATURAS";
}

export interface SubmitReceitasMessage {
  type: "SUBMIT_RECEITAS";
}

export type ContentToSidePanelMessage =
  | ActivePageMessage
  | PageDataMessage
  | NifUpdatedMessage
  | ReceitaPageDataMessage
  | ReceitaUpdatedMessage;

export type SidePanelToContentMessage =
  | ApplyCategoryMessage
  | RenameNifMessage
  | ResetNifMessage
  | ApplyReceitaMessage
  | SubmitFaturasMessage
  | SubmitReceitasMessage;

export type ExtensionMessage =
  | ContentToSidePanelMessage
  | SidePanelToContentMessage;
