import "@testing-library/jest-dom";

const mockStorage: Record<string, unknown> = {};

Object.defineProperty(globalThis, "chrome", {
  value: {
    storage: {
      local: {
        get: vi.fn((keys?: string | string[]) => {
          if (typeof keys === "string") {
            return Promise.resolve({ [keys]: mockStorage[keys] });
          }
          return Promise.resolve({ ...mockStorage });
        }),
        set: vi.fn((items: Record<string, unknown>) => {
          Object.assign(mockStorage, items);
          return Promise.resolve();
        }),
      },
      onChanged: {
        addListener: vi.fn(),
        removeListener: vi.fn(),
      },
    },
  },
  writable: true,
  configurable: true,
});

beforeEach(() => {
  Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
  vi.clearAllMocks();
});
