import {
  getAppConfig,
  saveAppConfig,
  onAppConfigChanged,
  DEFAULT_APP_CONFIG,
} from ".";

const CONFIG_KEY = "lazy-efatura-config";

describe("storage", () => {
  describe("getAppConfig", () => {
    it("returns defaults when storage is empty", async () => {
      const config = await getAppConfig();
      expect(config).toEqual(DEFAULT_APP_CONFIG);
    });

    it("merges partial stored config with defaults", async () => {
      vi.mocked(chrome.storage.local.get).mockResolvedValueOnce({
        [CONFIG_KEY]: { enabled: false },
      } as never);

      const config = await getAppConfig();

      expect(config).toEqual({
        ...DEFAULT_APP_CONFIG,
        enabled: false,
      });
    });
  });

  describe("saveAppConfig", () => {
    it("merges partial update with current config", async () => {
      vi.mocked(chrome.storage.local.get).mockResolvedValueOnce({
        [CONFIG_KEY]: undefined,
      } as never);

      await saveAppConfig({ enabled: false });

      expect(chrome.storage.local.set).toHaveBeenCalledWith({
        [CONFIG_KEY]: { ...DEFAULT_APP_CONFIG, enabled: false },
      });
    });
  });

  describe("onAppConfigChanged", () => {
    it("calls callback when storage key changes in local area", () => {
      const callback = vi.fn();
      onAppConfigChanged(callback);

      const listener = vi.mocked(chrome.storage.onChanged.addListener).mock
        .calls[0]![0] as (
        changes: Record<string, { newValue?: unknown }>,
        areaName: string,
      ) => void;

      listener({ [CONFIG_KEY]: { newValue: { enabled: false } } }, "local");

      expect(callback).toHaveBeenCalledWith({
        ...DEFAULT_APP_CONFIG,
        enabled: false,
      });
    });

    it("does not call callback for other keys", () => {
      const callback = vi.fn();
      onAppConfigChanged(callback);

      const listener = vi.mocked(chrome.storage.onChanged.addListener).mock
        .calls[0]![0] as (
        changes: Record<string, { newValue?: unknown }>,
        areaName: string,
      ) => void;

      listener({ "other-key": { newValue: "something" } }, "local");

      expect(callback).not.toHaveBeenCalled();
    });

    it("does not call callback for non-local area", () => {
      const callback = vi.fn();
      onAppConfigChanged(callback);

      const listener = vi.mocked(chrome.storage.onChanged.addListener).mock
        .calls[0]![0] as (
        changes: Record<string, { newValue?: unknown }>,
        areaName: string,
      ) => void;

      listener({ [CONFIG_KEY]: { newValue: { enabled: false } } }, "sync");

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
