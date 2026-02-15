// Custom hook for tracking which community questions the user has liked
// Same localStorage pattern as useFavorites - keeps likes persistent across sessions
import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "bsbb_liked_questions";

// Reads liked question IDs from localStorage
function getLiked(): number[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Shared listener set so all components stay in sync (same pattern as useFavorites)
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function useLikes() {
  const [liked, setLiked] = useState<number[]>(getLiked);

  useEffect(() => {
    const update = () => setLiked(getLiked());
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  // Toggles like status and returns the new state (true = now liked, false = unliked)
  const toggleLike = useCallback((questionId: number) => {
    const current = getLiked();
    const isLiked = current.includes(questionId);
    const next = isLiked
      ? current.filter((id) => id !== questionId)
      : [...current, questionId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setLiked(next);
    notifyListeners();
    return !isLiked;
  }, []);

  const isLiked = useCallback(
    (questionId: number) => liked.includes(questionId),
    [liked]
  );

  return { liked, toggleLike, isLiked };
}
