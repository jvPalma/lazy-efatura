import { NifEntry, ReceitaEntry } from "../types";
import {
  AppConfig,
  DEFAULT_APP_CONFIG,
  NifRegistry,
  ReceitaRegistry,
} from "./types";

export { DEFAULT_APP_CONFIG } from "./types";
export type { AppConfig, NifRegistry, ReceitaRegistry } from "./types";

const CONFIG_KEY = "lazy-efatura-config";
const NIFS_KEY = "lazy-efatura-nifs";
const RECEITAS_KEY = "lazy-efatura-receitas";

// --- App Config ---

export const getAppConfig = async (): Promise<AppConfig> => {
  const result = await chrome.storage.local.get(CONFIG_KEY);
  const stored = result[CONFIG_KEY] as Partial<AppConfig> | undefined;
  return { ...DEFAULT_APP_CONFIG, ...stored };
};

export const saveAppConfig = async (
  partial: Partial<AppConfig>,
): Promise<void> => {
  const current = await getAppConfig();
  await chrome.storage.local.set({ [CONFIG_KEY]: { ...current, ...partial } });
};

export const onAppConfigChanged = (
  callback: (config: AppConfig) => void,
): (() => void) => {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ) => {
    if (areaName === "local" && changes[CONFIG_KEY]) {
      const newVal = changes[CONFIG_KEY].newValue as
        | Partial<AppConfig>
        | undefined;
      callback({ ...DEFAULT_APP_CONFIG, ...newVal });
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
};

// --- NIF Registry (faturas) ---

export const getNifRegistry = async (): Promise<NifRegistry> => {
  const result = await chrome.storage.local.get(NIFS_KEY);
  return (result[NIFS_KEY] as NifRegistry | undefined) ?? {};
};

export const getNifEntry = async (
  nif: string,
): Promise<NifEntry | undefined> => {
  const registry = await getNifRegistry();
  return registry[nif];
};

export const upsertNifEntry = async (entry: NifEntry): Promise<void> => {
  const registry = await getNifRegistry();
  registry[entry.nif] = entry;
  await chrome.storage.local.set({ [NIFS_KEY]: registry });
};

export const upsertNifEntries = async (entries: NifEntry[]): Promise<void> => {
  const registry = await getNifRegistry();
  for (const entry of entries) {
    registry[entry.nif] = entry;
  }
  await chrome.storage.local.set({ [NIFS_KEY]: registry });
};

export const onNifRegistryChanged = (
  callback: (registry: NifRegistry) => void,
): (() => void) => {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ) => {
    if (areaName === "local" && changes[NIFS_KEY]) {
      callback((changes[NIFS_KEY].newValue as NifRegistry) ?? {});
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
};

// --- Receita Registry ---

export const getReceitaRegistry = async (): Promise<ReceitaRegistry> => {
  const result = await chrome.storage.local.get(RECEITAS_KEY);
  return (result[RECEITAS_KEY] as ReceitaRegistry | undefined) ?? {};
};

export const getReceitaEntry = async (
  nif: string,
): Promise<ReceitaEntry | undefined> => {
  const registry = await getReceitaRegistry();
  return registry[nif];
};

export const upsertReceitaEntry = async (
  entry: ReceitaEntry,
): Promise<void> => {
  const registry = await getReceitaRegistry();
  registry[entry.nif] = entry;
  await chrome.storage.local.set({ [RECEITAS_KEY]: registry });
};

export const upsertReceitaEntries = async (
  entries: ReceitaEntry[],
): Promise<void> => {
  const registry = await getReceitaRegistry();
  for (const entry of entries) {
    registry[entry.nif] = entry;
  }
  await chrome.storage.local.set({ [RECEITAS_KEY]: registry });
};

export const onReceitaRegistryChanged = (
  callback: (registry: ReceitaRegistry) => void,
): (() => void) => {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ) => {
    if (areaName === "local" && changes[RECEITAS_KEY]) {
      callback((changes[RECEITAS_KEY].newValue as ReceitaRegistry) ?? {});
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
};
