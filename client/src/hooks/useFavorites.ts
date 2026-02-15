// Custom hook for managing favorite businesses
// We use localStorage here so favorites persist even after refreshing the page
import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "bsbb_favorites";

// Reads the favorites array from localStorage (returns empty array if nothing saved yet)
function getFavorites(): number[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Listener pattern so multiple components using this hook stay in sync
// Without this, if you favorite something on one page, it wouldn't update on another
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>(getFavorites);

  // Subscribe to changes from other components that also use this hook
  useEffect(() => {
    const update = () => setFavorites(getFavorites());
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  // Toggles a business in/out of the favorites list and saves to localStorage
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
