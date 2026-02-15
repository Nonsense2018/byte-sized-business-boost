import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "bsbb_favorites";

function getFavorites(): number[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>(getFavorites);

  useEffect(() => {
    const update = () => setFavorites(getFavorites());
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  const toggleFavorite = useCallback((businessId: number) => {
    const current = getFavorites();
    const next = current.includes(businessId)
      ? current.filter((id) => id !== businessId)
      : [...current, businessId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setFavorites(next);
    notifyListeners();
  }, []);

  const isFavorite = useCallback(
    (businessId: number) => favorites.includes(businessId),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite };
}
