"use client";

import { useState, useEffect, useCallback } from "react";

type Space = {
  id: string;
  name: string;
  color?: string | null;
  _count?: {
    notes: number;
  };
  isOwner?: boolean;
  role?: string;
  owner?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
};

let globalRefreshCallback: (() => void) | null = null;

export function useSpaces() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSpaces = useCallback(async () => {
    try {
      const response = await fetch("/api/spaces");
      if (response.ok) {
        const data = await response.json();
        setSpaces(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des spaces:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpaces();
    globalRefreshCallback = fetchSpaces;

    return () => {
      globalRefreshCallback = null;
    };
  }, [fetchSpaces]);

  return { spaces, loading, refreshSpaces: fetchSpaces };
}

// Global function to trigger refresh from anywhere
export function refreshSpaces() {
  if (globalRefreshCallback) {
    globalRefreshCallback();
  }
}
