import { renderHook, waitFor, act } from "@testing-library/react";
import { useConfig } from "./useConfig";
import { DEFAULT_APP_CONFIG } from "@/storage";

vi.mock("@/storage", async () => {
  const actual = await vi.importActual<typeof import("@/storage")>("@/storage");
  return {
    ...actual,
    getAppConfig: vi.fn(),
    saveAppConfig: vi.fn(),
    onAppConfigChanged: vi.fn(),
  };
});

import { getAppConfig, saveAppConfig, onAppConfigChanged } from "@/storage";

describe("useConfig", () => {
  beforeEach(() => {
    vi.mocked(getAppConfig).mockResolvedValue({ ...DEFAULT_APP_CONFIG });
    vi.mocked(onAppConfigChanged).mockReturnValue(() => {});
  });

  it("starts with loading=true and config=null", () => {
    const { result } = renderHook(() => useConfig());

    expect(result.current.loading).toBe(true);
    expect(result.current.config).toBeNull();
  });

  it("loads config on mount", async () => {
    const { result } = renderHook(() => useConfig());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.config).toEqual(DEFAULT_APP_CONFIG);
    expect(getAppConfig).toHaveBeenCalledOnce();
  });

  it("registers onAppConfigChanged listener", async () => {
    renderHook(() => useConfig());

    await waitFor(() => {
      expect(onAppConfigChanged).toHaveBeenCalledOnce();
    });
  });

  it("updateConfig calls saveAppConfig with partial", async () => {
    const { result } = renderHook(() => useConfig());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.updateConfig({ enabled: false });
    });

    expect(saveAppConfig).toHaveBeenCalledWith({ enabled: false });
  });

  it("handles getAppConfig error gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getAppConfig).mockRejectedValueOnce(new Error("storage error"));

    const { result } = renderHook(() => useConfig());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.config).toBeNull();
    consoleSpy.mockRestore();
  });

  it("handles saveAppConfig error gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(saveAppConfig).mockRejectedValueOnce(new Error("save error"));

    const { result } = renderHook(() => useConfig());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.updateConfig({ enabled: false });
    });

    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
