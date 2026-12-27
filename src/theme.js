export const THEMES = [
  { id: "auto", name: "System", description: "Follow your device", colors: ["#171009", "#f5b041", "#f6eedc"] },
  { id: "dark", name: "Amber", description: "The original phosphor glow", colors: ["#171009", "#f5b041", "#5c3d16"] },
  { id: "green", name: "Green screen", description: "Late nights at the terminal", colors: ["#0b1712", "#83dda6", "#285640"] },
  { id: "midnight", name: "Midnight", description: "A cooler point of view", colors: ["#101523", "#a6b9f7", "#485778"] },
  { id: "light", name: "Paper", description: "A little daylight", colors: ["#f6eedc", "#4a2e12", "#c2aa83"] }
];
const STORAGE_KEY = "dct_ip_theme";
let current = "auto";
export function getTheme() { return current; }
export function applyTheme(mode = "auto") {
  current = THEMES.some((theme) => theme.id === mode) ? mode : "auto";
  if (current === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = current;
  try {
    if (current === "auto") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, current);
  } catch { /* Theme switching also works without storage. */ }
  document.dispatchEvent(new CustomEvent("themechange", { detail: current }));
  return current;
}
export function initTheme() {
  let saved = "auto";
  try { saved = localStorage.getItem(STORAGE_KEY) || "auto"; } catch {}
  return applyTheme(saved);
}
