import { NifEntry, ReceitaEntry } from "../types";

export interface AppConfig {
  enabled: boolean;
  version: number;
}

export const DEFAULT_APP_CONFIG: AppConfig = {
  enabled: true,
  version: 2,
};

export type NifRegistry = Record<string, NifEntry>;

export type ReceitaRegistry = Record<string, ReceitaEntry>;
