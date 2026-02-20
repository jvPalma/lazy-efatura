import { useCallback, useEffect, useState } from "react";
import {
  getAppConfig,
  saveAppConfig,
  onAppConfigChanged,
  AppConfig,
} from "@/storage";

interface UseConfigReturn {
  config: AppConfig | null;
  loading: boolean;
  updateConfig: (partial: Partial<AppConfig>) => Promise<void>;
}

export const useConfig = (): UseConfigReturn => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppConfig()
      .then(setConfig)
      .catch((err: unknown) => {
        console.error("Failed to load config:", err);
      })
      .finally(() => setLoading(false));

    return onAppConfigChanged(setConfig);
  }, []);

  const updateConfig = useCallback(async (partial: Partial<AppConfig>) => {
    try {
      await saveAppConfig(partial);
    } catch (err: unknown) {
      console.error("Failed to save config:", err);
    }
  }, []);

  return { config, loading, updateConfig };
};
