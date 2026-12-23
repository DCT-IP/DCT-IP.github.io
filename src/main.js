import { PROFILE } from "../data/profile.js";
import { PROJECTS } from "../data/projects.js";
import { getInitialRoute, normalizePath, pushRoute } from "./router.js";
import { applyTheme, initTheme } from "./theme.js";
import { renderView } from "./views.js";
import { createCli } from "./cli.js";
import { animateRouteSwap, flashToast } from "./motion.js";
import { runBootScreen } from "./boot.js";

const bootEl = document.getElementById("boot-screen");
if (bootEl) bootEl.dataset.booted = "1";

initTheme();
runBootScreen();

const appEl = document.getElementById("app");
const navLinks = Array.from(document.querySelectorAll("#top-nav a"));
const toastEl = document.getElementById("toast");
const themeButtons = Array.from(document.querySelectorAll(".theme-switch button"));

function syncThemeButtons(mode) {
  themeButtons.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeMode === mode));
  });
}

function render(path) {
  const route = normalizePath(path);
  navLinks.forEach((a) => {
    const matchProjects = route.startsWith("/projects") && a.dataset.route === "/projects";
    a.classList.toggle("active", a.dataset.route === route || matchProjects);
  });
  appEl.innerHTML = renderView(route, { profile: PROFILE, projects: PROJECTS });
  animateRouteSwap(appEl);
}

function navigate(path) {
  render(pushRoute(path));
}

async function copyText(label, value) {
  if (!value) {
    flashToast(toastEl, `${label}: unavailable`);
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    flashToast(toastEl, `copied ${label}`);
  } catch {
    flashToast(toastEl, `copy failed — ${value}`);
  }
}

try {
  document.querySelector(".site-title").textContent = PROFILE.name;
  document.querySelector(".intro").textContent = PROFILE.intro;
  document.querySelector(".prompt-label").textContent = PROFILE.promptUser;

  const currentTheme = localStorage.getItem("dct_ip_theme") || "auto";
  syncThemeButtons(currentTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = applyTheme(btn.dataset.themeMode);
      syncThemeButtons(mode);
      flashToast(toastEl, `theme: ${mode}`);
    });
  });

  const cli = createCli({
    inputEl: document.getElementById("cmd-input"),
    outputEl: document.getElementById("cmd-output"),
    profile: PROFILE,
    projects: PROJECTS,
    onNavigate: navigate,
    onTheme: (mode) => {
      const applied = applyTheme(mode);
      syncThemeButtons(applied);
      return applied;
    },
    onBoot: () => runBootScreen({ force: true }),
    onCopy: copyText
  });

  document.getElementById("cmd-form").addEventListener("submit", (e) => {
    e.preventDefault();
    cli.execute(e.currentTarget.elements["cmd-input"].value);
    e.currentTarget.reset();
  });

  document.getElementById("cmd-input").addEventListener("keydown", cli.handleKeydown);

  document.querySelector(".cmd-chips")?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cmd]");
    if (!chip) return;
    cli.execute(chip.dataset.cmd);
  });

  document.addEventListener("click", (e) => {
    const printBtn = e.target.closest("[data-print-resume]");
    if (printBtn) {
      window.print();
      return;
    }

    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.dataset.copyLabel || "value", copyBtn.dataset.copy);
      return;
    }

    const link = e.target.closest("a[data-route]");
    if (!link) return;
    e.preventDefault();
    navigate(link.dataset.route);
  });

  window.addEventListener("popstate", () => render(window.location.pathname));
  render(getInitialRoute());
} catch (err) {
  console.error("Portfolio init failed:", err);
  bootEl?.classList.add("is-hidden");
}
