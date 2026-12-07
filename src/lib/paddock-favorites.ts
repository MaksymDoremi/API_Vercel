"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "paddock-favorites-student-4";
const FAVORITES_EVENT = "paddock:favorites-change";
const EMPTY_FAVORITES: string[] = [];
let favoriteSnapshot: string[] | null = null;

function readFavorites(): string[] {
  if (favoriteSnapshot) return favoriteSnapshot;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    favoriteSnapshot = Array.isArray(parsed) && parsed.every((item) => typeof item === "string") ? parsed : EMPTY_FAVORITES;
  } catch {
    favoriteSnapshot = EMPTY_FAVORITES;
  }
  return favoriteSnapshot;
}

function subscribe(listener: () => void): () => void {
  const onStorage = () => {
    favoriteSnapshot = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FAVORITES_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FAVORITES_EVENT, listener);
  };
}

function saveFavorites(next: string[]): void {
  favoriteSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep favorites available in this page if browser storage is disabled.
  }
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function usePaddockFavorites() {
  const favoriteIds = useSyncExternalStore(subscribe, readFavorites, () => EMPTY_FAVORITES);

  function toggleFavorite(slug: string, recordId: string) {
    const current = readFavorites();
    const key = slug || recordId;
    const alreadySaved = current.includes(key) || current.includes(recordId);
    saveFavorites(alreadySaved ? current.filter((id) => id !== key && id !== recordId) : [...current, key]);
  }

  return { favoriteIds, toggleFavorite };
}
