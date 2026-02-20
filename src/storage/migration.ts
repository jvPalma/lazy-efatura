import { SEED_NIFS } from "../data";
import { AppConfig, NifRegistry } from "./types";

const OLD_CONFIG_KEY = "lazy-efatura-config";
const NIFS_KEY = "lazy-efatura-nifs";

interface V1Config {
  customMappings?: Array<{ company: string; category: number }>;
  customKeywords?: Array<{ keywords: string[]; category: number }>;
  apiUrl?: string;
  enabled?: boolean;
}

export const migrateFromV1 = async (): Promise<void> => {
  const result = await chrome.storage.local.get(OLD_CONFIG_KEY);
  const stored = result[OLD_CONFIG_KEY] as
    | (V1Config & Partial<AppConfig>)
    | undefined;

  // Already v2 or fresh install — nothing to migrate
  if (!stored || stored.version === 2) return;

  // Preserve the enabled flag, drop everything else
  const newConfig: AppConfig = {
    enabled: stored.enabled ?? true,
    version: 2,
  };

  await chrome.storage.local.set({ [OLD_CONFIG_KEY]: newConfig });
};

export const initializeSeedData = async (): Promise<void> => {
  const result = await chrome.storage.local.get(NIFS_KEY);
  const existing = (result[NIFS_KEY] as NifRegistry | undefined) ?? {};

  let changed = false;
  for (const seed of SEED_NIFS) {
    // Only write seed entries that don't already exist
    if (!existing[seed.nif]) {
      existing[seed.nif] = seed;
      changed = true;
    }
  }

  if (changed) {
    await chrome.storage.local.set({ [NIFS_KEY]: existing });
  }
};
