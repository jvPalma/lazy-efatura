import { useEffect, useState } from "react";
import { getNifRegistry, onNifRegistryChanged, NifRegistry } from "@/storage";
import { NifEntry } from "@/types";

interface UseNifRegistryReturn {
  registry: NifRegistry;
  allEntries: NifEntry[];
  loading: boolean;
}

export const useNifRegistry = (): UseNifRegistryReturn => {
  const [registry, setRegistry] = useState<NifRegistry>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNifRegistry()
      .then(setRegistry)
      .catch((err: unknown) => {
        console.error("Failed to load NIF registry:", err);
      })
      .finally(() => setLoading(false));

    return onNifRegistryChanged(setRegistry);
  }, []);

  const allEntries = Object.values(registry);

  return { registry, allEntries, loading };
};
