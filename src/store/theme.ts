import { create } from "zustand";

export const themes = ["newyear", "classic"] as const;
export type Theme = (typeof themes)[number];

/** После праздников достаточно поменять здесь на "classic". */
export const DEFAULT_THEME: Theme = "newyear";
const KEY = "nele-theme";

const isTheme = (v: unknown): v is Theme => themes.some((theme) => theme === v);

/** Выполняется до первой отрисовки, чтобы выбранная тема не мигала. */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(${JSON.stringify(themes)}.includes(t))document.documentElement.dataset.theme=t}catch(e){}`;

interface ThemeState {
  theme: Theme;
  /** Подхватить тему, которую уже поставил themeScript. */
  sync: () => void;
  setTheme: (theme: Theme) => void;
}

export const useTheme = create<ThemeState>()((set) => ({
  theme: DEFAULT_THEME,
  sync: () => {
    const current = document.documentElement.dataset.theme;
    if (isTheme(current)) set({ theme: current });
  },
  setTheme: (theme) => {
    const apply = () => {
      document.documentElement.dataset.theme = theme;
      set({ theme });
    };
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Хранилище закрыто: тема сменится до перезагрузки.
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && "startViewTransition" in document)
      document.startViewTransition(apply);
    else apply();
  },
}));
