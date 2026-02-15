import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "bsbb_liked_questions";

function getLiked(): number[] {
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

export function useLikes() {
  const [liked, setLiked] = useState<number[]>(getLiked);

  useEffect(() => {
    const update = () => setLiked(getLiked());
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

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
