/**
 * Tiny replaying external store (ported from ciao-style, docs/CIAO_STYLE_PATTERNS.md):
 * `subscribe` immediately replays the current value so late-mounting consumers
 * (StrictMode remounts, lazily-activated media) never miss a change. Directly
 * `useSyncExternalStore`-compatible.
 */

export type Listener<T> = (value: T) => void;

export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: Listener<T>): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<Listener<T>>();
  return {
    get: () => value,
    set(next) {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(value) : next;
      if (Object.is(resolved, value)) return;
      value = resolved;
      for (const listener of [...listeners]) listener(value);
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(value);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function patchState<T extends object>(store: Store<T>, patch: Partial<T>): void {
  store.set((prev) => ({ ...prev, ...patch }));
}

export interface AppState {
  /** Weighted critical-asset load progress, 0..1. */
  loadProgress: number;
  assetsReady: boolean;
  /** Loader finished, scroll unlocked. */
  introDone: boolean;
  /** Route transition wipe currently covering the page. */
  transitioning: boolean;
}

export const appStore = createStore<AppState>({
  loadProgress: 0,
  assetsReady: false,
  introDone: false,
  transitioning: false,
});
