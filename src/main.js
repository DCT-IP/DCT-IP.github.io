import { PROFILE } from "../data/profile.js";
import { PROJECTS } from "../data/projects.js";
import { getInitialRoute, normalizePath, pushRoute } from "./router.js";
import { applyTheme, initTheme } from "./theme.js";
import { renderView } from "./views.js";
import { createCli } from "./cli.js";

initTheme();

document.querySelector(".site-title").textContent = PROFILE.name;
document.querySelector(".intro").textContent = PROFILE.intro;
document.querySelector(".prompt-label").textContent = PROFILE.promptUser;

const appEl = document.getElementById("app");
const navLinks = Array.from(document.querySelectorAll("#top-nav a"));

function render(path) {
  const route = normalizePath(path);
  navLinks.forEach((a) => {
    const matchProjects = route.startsWith("/projects") && a.dataset.route === "/projects";
    a.classList.toggle("active", a.dataset.route === route || matchProjects);
  });
  appEl.innerHTML = renderView(route, { profile: PROFILE, projects: PROJECTS });
}

function navigate(path) {
  render(pushRoute(path));
}

const cli = createCli({
  inputEl: document.getElementById("cmd-input"),
  outputEl: document.getElementById("cmd-output"),
  profile: PROFILE,
  projects: PROJECTS,
  onNavigate: navigate,
  onTheme: applyTheme
});

document.getElementById("cmd-form").addEventListener("submit", (e) => {
  e.preventDefault();
  cli.execute(e.currentTarget.elements["cmd-input"].value);
  e.currentTarget.reset();
});
document.getElementById("cmd-input").addEventListener("keydown", cli.handleKeydown);

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-route]");
  if (!link) return;
  e.preventDefault();
  navigate(link.dataset.route);
});

window.addEventListener("popstate", () => render(window.location.pathname));
render(getInitialRoute());
