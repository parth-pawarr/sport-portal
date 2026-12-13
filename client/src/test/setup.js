// Shared Vitest setup for client tests.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let storage;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}

if (!storage) {
  const values = new Map();
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
      clear: () => values.clear(),
    },
  });
}
