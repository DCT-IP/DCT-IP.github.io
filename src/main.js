import { PROFILE } from "../data/profile.js?v=desktop-1";
import { PROJECTS } from "../data/projects.js?v=desktop-1";
import { APPS, appForRoute } from "../data/apps.js";
import { getInitialRoute, pushRoute, replaceRoute } from "./router.js?v=desktop-1";
import { applyTheme, initTheme } from "./theme.js?v=desktop-1";
import { renderView } from "./views.js?v=desktop-1";
import { createCli } from "./cli.js?v=desktop-1";
import { flashToast } from "./motion.js";
import { runBootScreen } from "./boot.js?v=desktop-1";
import { createWindowManager } from "./window-manager.js";
import { icon } from "./icons.js";
import { mountComments } from "./comments.js";
import { mountProjectWriteup } from "./project-writeup.js";
import { escapeHtml } from "./html.js";

const toast = message => flashToast(document.getElementById("toast"), message);
initTheme();
document.getElementById("desktop-icons").innerHTML = APPS.map(app =>
  `<a class="desktop-icon" href="${app.route}" data-route="${app.route}" title="${escapeHtml(app.caption)}">${icon(app.icon)}<span>${escapeHtml(app.title)}</span></a>`
).join("");

async function copyText(label, value) {
  try { await navigator.clipboard.writeText(value); toast(`Copied ${label}`); return true; }
  catch { toast(`Copy unavailable. ${value}`); return false; }
}
function syncThemeButtons() {
  document.querySelectorAll("[data-theme-mode]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.themeMode === (document.documentElement.dataset.theme || "auto"))));
}
document.addEventListener("themechange", syncThemeButtons);

const manager = createWindowManager({
  layer: document.getElementById("windows"),
  taskbar: document.getElementById("window-tasks"),
  onActive: record => {
    pushRoute(record?.route || "/");
    document.title = record ? `${record.title} // DCT-IP` : "DCT-IP // Desktop";
  },
  onMount: record => {
    if (record.id === "comments") return mountComments(record.body, record.route, navigate);
    if (record.id === "projects") return mountProjectWriteup(record.body);
    if (record.id !== "terminal") return;
    const input = record.body.querySelector("#cmd-input");
    const cli = createCli({
      inputEl: input, outputEl: record.body.querySelector("#cmd-output"),
      profile: PROFILE, projects: PROJECTS, onNavigate: navigate,
      onTheme: applyTheme, onBoot: () => runBootScreen({ force: true }), onCopy: copyText
    });
    record.body.querySelector("#cmd-form").addEventListener("submit", event => {
      event.preventDefault();
      const command = input.value;
      input.value = "";
      cli.execute(command);
    });
    input.addEventListener("keydown", cli.handleKeydown);
    record.body.querySelector(".cmd-chips").addEventListener("click", event => {
      const button = event.target.closest("[data-cmd]");
      if (button) cli.execute(button.dataset.cmd);
    });
  }
});

function renderRoute(route) {
  if (route === "/") { manager.showDesktop(); return; }
  manager.open(appForRoute(route), route, renderView(route, { profile: PROFILE, projects: PROJECTS }));
}
function navigate(path) { renderRoute(pushRoute(path)); }

document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = event.target.closest("[data-route], [data-theme-mode], [data-copy], [data-replay-boot]");
  if (!target) return;
  if (target.dataset.route) { event.preventDefault(); navigate(target.dataset.route); }
  else if (target.dataset.themeMode) { applyTheme(target.dataset.themeMode); toast("Appearance updated"); }
  else if (target.dataset.copy) copyText(target.dataset.copyLabel || "value", target.dataset.copy);
  else if (target.hasAttribute("data-replay-boot")) runBootScreen({ force: true });
});
document.getElementById("show-desktop").addEventListener("click", () => navigate("/"));
window.addEventListener("popstate", () => renderRoute(replaceRoute(window.location.pathname)));
function updateClock() {
  const now = new Date();
  const clock = document.getElementById("clock");
  clock.dateTime = now.toISOString();
  clock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  clock.title = now.toLocaleDateString([], { dateStyle: "full" });
}
updateClock();
setInterval(updateClock, 30000);

renderRoute(getInitialRoute());
runBootScreen();
