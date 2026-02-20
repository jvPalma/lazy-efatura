import { useEffect, useState } from "react";
import {
  getReceitaRegistry,
  onReceitaRegistryChanged,
  ReceitaRegistry,
} from "@/storage";
import { ReceitaEntry } from "@/types";

interface UseReceitaRegistryReturn {
  registry: ReceitaRegistry;
  allEntries: ReceitaEntry[];
  loading: boolean;
}

export const useReceitaRegistry = (): UseReceitaRegistryReturn => {
  const [registry, setRegistry] = useState<ReceitaRegistry>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReceitaRegistry()
      .then(setRegistry)
      .catch((err: unknown) => {
        console.error("Failed to load receita registry:", err);
      })
      .finally(() => setLoading(false));

    return onReceitaRegistryChanged(setRegistry);
  }, []);

  const allEntries = Object.values(registry);

  return { registry, allEntries, loading };
};
