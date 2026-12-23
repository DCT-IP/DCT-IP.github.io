const STORAGE_KEY = "dct_ip_theme";

export function applyTheme(mode = "auto") {
  const root = document.documentElement;
  if (mode === "dark" || mode === "light") {
    root.dataset.theme = mode;
    localStorage.setItem(STORAGE_KEY, mode);
  } else {
    delete root.dataset.theme;
    localStorage.removeItem(STORAGE_KEY);
  }
  return mode;
}

export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") {
    document.documentElement.dataset.theme = saved;
  }
}
