import { type PersistStorage, type StorageValue } from 'zustand/middleware'

/**
 * SSR-safe JSON persistence for Zustand.
 *
 * Returns a real `PersistStorage` only in a genuine browser (where
 * localStorage.getItem is a function). On the server / Next.js edge runtime
 * — where `localStorage` is undefined OR a non-functional stub — we return a
 * no-op storage so store creation never throws and SSR never 500s.
 */

function realLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    const ls = window.localStorage
    if (typeof ls?.getItem !== 'function') return null
    return ls as Storage
  } catch {
    return null
  }
}

export function createSafeJSONStorage<S>(): PersistStorage<S> {
  return {
    getItem: (name): StorageValue<S> | null => {
      try {
        const saved = realLocalStorage()?.getItem(name)
        return saved ? (JSON.parse(saved) as StorageValue<S>) : null
      } catch {
        return null
      }
    },
    setItem: (name, value): void => {
      try {
        realLocalStorage()?.setItem(name, JSON.stringify(value))
      } catch {
        // Keep the in-memory cart available when persistence is blocked or full.
      }
    },
    removeItem: (name): void => {
      try {
        realLocalStorage()?.removeItem(name)
      } catch {
        // Removing the persisted value is best effort.
      }
    },
  }
}
