import { useState, useEffect } from "react";
import type { BoardType } from "./boardConfig";

export interface SchoolSettings {
  board: BoardType;
  schoolName: string;
  city: string;
  phone: string;
  email: string;
  academicStart: string;
  academicEnd: string;
}

const DEFAULTS: SchoolSettings = {
  board: "CBSE",
  schoolName: "",
  city: "",
  phone: "",
  email: "",
  academicStart: "2025-04-01",
  academicEnd: "2026-03-31",
};

const KEY = "educentral_settings";

export function loadSettings(): SchoolSettings {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) return { ...DEFAULTS, ...JSON.parse(stored) };
  } catch {}
  return { ...DEFAULTS };
}

export function saveSettings(settings: Partial<SchoolSettings>) {
  const current = loadSettings();
  const merged = { ...current, ...settings };
  localStorage.setItem(KEY, JSON.stringify(merged));
  return merged;
}

export function useSchoolSettings() {
  const [settings, setSettings] = useState<SchoolSettings>(loadSettings);

  useEffect(() => {
    const handler = () => setSettings(loadSettings());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const update = (patch: Partial<SchoolSettings>) => {
    const merged = saveSettings(patch);
    setSettings(merged);
  };

  return { settings, update };
}

export function getSchoolBoard(): BoardType {
  return loadSettings().board;
}
