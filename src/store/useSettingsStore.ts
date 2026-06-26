import { create } from "zustand";

type Theme = "light" | "dark" | "system";
type Language = "en" | "ar";

interface SettingsState {
  theme: Theme;
  language: Language;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: "dark", // Starting with dark based on existing code preference
  language: "en",
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
}));
