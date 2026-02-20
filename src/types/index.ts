export enum CATEGORY_BUTTONS_MAPPING {
  "Saude",
  "Ginasio",
  "Educacao",
  "Imoveis",
  "Lares",
  "Outros",
  // Number 6 is a <p> tag in the portal DOM
  "Reparacao Automovel" = 7,
  "Reparacao Motas",
  "Alimentacao/Hotelaria",
  "Cabeleireiro",
  "Animais de Estimacao",
  "Transportes",
  "Jornais e Revista",
}

export type NifStatus = "unknown" | "pending" | "validated";

export interface NifEntry {
  nif: string;
  category: CATEGORY_BUTTONS_MAPPING | null;
  originalName: string;
  customName: string;
  status: NifStatus;
  rejectedCategories: CATEGORY_BUTTONS_MAPPING[];
}

export type PageType = "faturas" | "receitas";

export type ReceitaValueCoverage = "TOTAL" | "HALF" | "CUSTOM";

export interface ReceitaEntry {
  nif: string;
  originalName: string;
  customName: string;
  hasReceita: boolean | null;
  valueCovered: ReceitaValueCoverage | null;
}
