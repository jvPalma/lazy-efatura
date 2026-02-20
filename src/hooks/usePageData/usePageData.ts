import { useCallback, useEffect, useState } from "react";
import { NifEntry, PageType, ReceitaEntry } from "@/types";
import { ContentToSidePanelMessage } from "@/types/messages";

interface UsePageDataReturn {
  activePage: PageType | null;
  pageNifs: NifEntry[];
  pageReceitas: ReceitaEntry[];
}

export const usePageData = (): UsePageDataReturn => {
  const [activePage, setActivePage] = useState<PageType | null>(null);
  const [pageNifs, setPageNifs] = useState<NifEntry[]>([]);
  const [pageReceitas, setPageReceitas] = useState<ReceitaEntry[]>([]);

  const handleMessage = useCallback((message: ContentToSidePanelMessage) => {
    if (message.type === "ACTIVE_PAGE") {
      setActivePage(message.page);
    } else if (message.type === "PAGE_DATA") {
      setPageNifs(message.nifs);
    } else if (message.type === "NIF_UPDATED") {
      setPageNifs((prev) => {
        const idx = prev.findIndex((n) => n.nif === message.entry.nif);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = message.entry;
          return next;
        }
        return [...prev, message.entry];
      });
    } else if (message.type === "RECEITA_PAGE_DATA") {
      setPageReceitas(message.entries);
    } else if (message.type === "RECEITA_UPDATED") {
      setPageReceitas((prev) => {
        const idx = prev.findIndex((r) => r.nif === message.entry.nif);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = message.entry;
          return next;
        }
        return [...prev, message.entry];
      });
    }
  }, []);

  useEffect(() => {
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [handleMessage]);

  return { activePage, pageNifs, pageReceitas };
};
