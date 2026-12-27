const frame = document.getElementById("site");
const output = document.getElementById("results");
const results = [];
const errors = [];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const saved = new Map(["dct_ip_theme"].map(key => [key, localStorage.getItem(key)]));
const bootSaved = sessionStorage.getItem("dct_ip_boot_seen");
function check(name, condition) { results.push({ name, pass: Boolean(condition) }); if (!condition) throw new Error(name); }
async function until(test) { for (let i = 0; i < 100; i++) { if (test()) return; await pause(50); } throw new Error("Timed out waiting for app"); }
let win, doc;
const $ = selector => doc.querySelector(selector);
const click = selector => { const element = $(selector); if (!element) throw new Error("Missing element: " + selector); element.click(); };
const app = id => $(`.app-window[data-app="${id}"]`);
function command(value) { $("#cmd-input").value = value; $("#cmd-form").dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })); }
async function load(url) {
  frame.src = url;
  await new Promise(resolve => frame.addEventListener("load", resolve, { once: true }));
  win = frame.contentWindow; doc = win.document;
  win.addEventListener("error", event => errors.push(event.message));
  win.addEventListener("unhandledrejection", event => errors.push(String(event.reason)));
  await until(() => $(".desktop-icon"));
  if (!$("#boot-screen").classList.contains("is-hidden")) click("#boot-skip");
}
try {
  await load("/");
  check("Desktop boots without opening Projects", !$(".app-window") && $(".desktop-icon"));
  check("All local stylesheets load", [...doc.querySelectorAll('link[rel="stylesheet"]')].filter(link => !link.href.includes("googleapis")).every(link => link.sheet));
  const entryUrl = new URL($('script[type="module"][src]').src);
  const assets = win.performance.getEntriesByType("resource").map(entry => new URL(entry.name))
    .filter(url => url.origin === win.location.origin && /\.(?:js|css)$/.test(url.pathname));
  const themeRequests = assets.filter(url => url.pathname === "/src/theme.js");
  check("Direct and indirect desktop assets use the same release", entryUrl.searchParams.has("v") &&
    assets.every(url => url.searchParams.get("v") === entryUrl.searchParams.get("v")) && themeRequests.length === 1);
  check("Desktop stylesheet applies", win.getComputedStyle($(".desktop-shell")).display === "grid");
  check("Seven desktop applications", doc.querySelectorAll(".desktop-icon").length === 7);
  click('[data-route="/about"]');
  check("Opening an app focuses its title bar", doc.activeElement === app("about").querySelector(".window-titlebar"));
  const closeAbout = app("about").querySelector('[data-window-action="close"]');
  closeAbout.focus();
  closeAbout.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  check("Escape from a window control minimizes and focuses its task", app("about").hidden && doc.activeElement === $('.window-task[data-app="about"]'));
  doc.activeElement.click();
  check("Restoring from the taskbar focuses the window", doc.activeElement === app("about").querySelector(".window-titlebar"));
  closeAbout.click();
  check("Closing the last window returns focus to its launcher", doc.activeElement === $('.desktop-icon[data-route="/about"]'));
  click('[data-route="/projects"]');
  check("Projects opens as a window", app("projects")?.classList.contains("is-active"));
  check("All eight projects render", doc.querySelectorAll(".project-item").length === 8);
  check("URL follows application", win.location.pathname === "/projects");
  click('[data-route="/about"]');
  check("Multiple windows stay open", doc.querySelectorAll(".app-window").length === 2);
  click('.window-task[data-app="projects"]');
  check("Taskbar switches active window", app("projects").classList.contains("is-active"));
  click('.window-task[data-app="projects"]');
  check("Taskbar minimizes active window", app("projects").hidden);
  click('.window-task[data-app="projects"]');
  check("Taskbar restores window", !app("projects").hidden);
  const bar = app("projects").querySelector(".window-titlebar");
  const before = app("projects").offsetLeft;
  bar.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  check("Keyboard moves window", app("projects").offsetLeft === before + 12);
  click('.app-window[data-app="projects"] [data-window-action="maximize"]');
  check("Maximize fills workspace", Math.abs(app("projects").getBoundingClientRect().width - $("#windows").clientWidth) <= 1);
  click('.app-window[data-app="projects"] [data-window-action="maximize"]');
  check("Restore returns window geometry", app("projects").offsetLeft === before + 12);
  click('[data-route="/projects/machine-learning-from-scratch"]');
  check("Project details open within same app", doc.querySelectorAll('.app-window[data-app="projects"]').length === 1 && app("projects").textContent.includes("Classical machine learning"));
  click("#show-desktop");
  check("Show desktop minimizes every app", [...doc.querySelectorAll(".app-window")].every(element => element.hidden) && win.location.pathname === "/");
  click('[data-route="/settings"]');
  for (const theme of ["dark", "green", "midnight", "light", "auto"]) {
    click(`[data-theme-mode="${theme}"]`);
    check("Theme switches: " + theme, (doc.documentElement.dataset.theme || "auto") === theme);
    check("Theme selection updates: " + theme, $(`[data-theme-mode="${theme}"]`).getAttribute("aria-pressed") === "true");
  }
  click('[data-theme-mode="green"]');
  check("Theme persists in browser storage", localStorage.getItem("dct_ip_theme") === "green");
  click('[data-route="/terminal"]');
  command("grep risk");
  check("Terminal grep works", $("#cmd-output").textContent.includes("quant-risk"));
  command("open systems-programming-c");
  check("Terminal opens a project", win.location.pathname === "/projects/systems-programming-c");
  click('.window-task[data-app="terminal"]');
  command("history");
  check("Terminal history survives app switching", $("#cmd-output").textContent.includes("grep risk"));
  $("#cmd-input").value = "open mach";
  $("#cmd-input").dispatchEvent(new win.KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
  check("Terminal autocompletes project slug", $("#cmd-input").value === "open machine-learning-from-scratch");
  const completedTab = new win.KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
  $("#cmd-input").dispatchEvent(completedTab);
  const reverseTab = new win.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true });
  $("#cmd-input").value = "open mach";
  $("#cmd-input").dispatchEvent(reverseTab);
  check("Terminal allows Tab out after completion and always allows Shift+Tab out", !completedTab.defaultPrevented && !reverseTab.defaultPrevented);
  command("boot");
  check("Boot command replays startup", !$("#boot-screen").classList.contains("is-hidden") && $("#desktop-shell").inert);
  click("#boot-skip");
  check("Boot skip restores desktop interaction", $("#boot-screen").classList.contains("is-hidden") && !$("#desktop-shell").inert);
  const fetchFromSite = win.fetch.bind(win);
  let feedbackMode = "ok";
  win.fetch = async (url, options) => {
    if (String(url).endsWith("/data/project-posts/ai-learning.md")) return new win.Response(null, { status: 404 });
    if (String(url).endsWith("/data/project-posts/quant-risk.md")) {
      return new win.Response("## Example\n\n\x60**literal**\x60\n\n\x60\x60\x60\n<example>\n");
    }
    if (!String(url).startsWith("https://api.github.com/search/issues?")) return fetchFromSite(url, options);
    if (feedbackMode === "limited") return new win.Response(null, { status: 429 });
    if (feedbackMode === "offline") throw new TypeError("Network unavailable");
    return win.Response.json({ items: [
      { number: 42, title: "[Portfolio feedback] QUANT//RISK", body: "Looks good <img src=x>", comments: 2 },
      { number: 43, title: "Unrelated issue", body: "Keep this out of the list", comments: 0 }
    ] });
  };
  click('[data-route="/comments"]');
  const form = $(".feedback-form");
  form.elements.body.value = "My feedback";
  check("Feedback form prefills a public GitHub issue", form.action === "https://github.com/DCT-IP/DCT-IP.github.io/issues/new" && new win.FormData(form).get("body") === "My feedback");
  await until(() => $('[data-feedback-list] a'));
  check("Only feedback issues appear", $('[data-feedback-list]').querySelectorAll("li").length === 1 && $('[data-feedback-list] a').href.endsWith("/issues/42"));
  check("Visitor feedback renders as text", !$('[data-feedback-list] img') && $('[data-feedback-list]').textContent.includes("<img src=x>"));
  click('.app-window[data-app="comments"] [data-window-action="close"]');
  check("Close removes app and task", !app("comments") && !$('.window-task[data-app="comments"]'));
  click('[data-route="/projects"]');
  click('[data-route="/projects/machine-learning-from-scratch"]');
  await until(() => $("[data-project-post] p")?.textContent.includes("mathematical foundations"));
  check("Project write-up loads from Markdown", $("[data-project-post]").dataset.projectPost === "machine-learning-from-scratch");
  click('[data-route="/comments/machine-learning-from-scratch"]');
  check("Project link opens scoped feedback", win.location.pathname === "/comments/machine-learning-from-scratch" && $(".feedback-form").elements.title.value.includes("Machine Learning from Scratch"));
  await until(() => $('[data-feedback-status]').textContent === "No comments found.");
  check("Project feedback excludes other projects", $('[data-feedback-list]').hidden);
  feedbackMode = "limited";
  const topicPicker = $("#comment-topic");
  topicPicker.value = "/comments/quant-risk";
  topicPicker.dispatchEvent(new win.Event("change", { bubbles: true }));
  check("Changing a topic leaves the current window in place until submitted", win.location.pathname === "/comments/machine-learning-from-scratch");
  $("[data-topic-form]").requestSubmit();
  await until(() => $('[data-feedback-status]').textContent.includes("limiting requests"));
  check("Rate-limited feedback keeps the submission form and GitHub link usable", win.location.pathname === "/comments/quant-risk" && $(".feedback-form") && app("comments").querySelector('a[href^="https://github.com/"]'));
  feedbackMode = "offline";
  click('[data-route="/comments"]');
  await until(() => $('[data-feedback-status]').textContent.includes("Could not load"));
  check("Offline feedback displays a fallback", $('[data-feedback-list]').hidden && $(".feedback-form"));
  click('.desktop-icon[data-route="/projects"]');
  click('[data-route="/projects/ai-learning"]');
  await until(() => $("[data-project-post]").textContent.includes("No write-up"));
  check("A missing Markdown file leaves project navigation available", $('[data-route="/comments/ai-learning"]'));
  click('.desktop-icon[data-route="/projects"]');
  click('[data-route="/projects/quant-risk"]');
  await until(() => $("[data-project-post] pre code"));
  check("Unclosed Markdown fence renders literal text and inline code keeps its punctuation",
    $("[data-project-post] pre code").textContent.includes("<example>") && $("[data-project-post] p code").textContent === "**literal**");
  const router = await import("/src/router.js");
  check("Legacy project URLs normalize", router.normalizePath("/projects/All%20in%20one%20Marketplace%20") === "/projects/all-in-marketplace");
  check("Query strings do not break route matching", router.normalizePath("/blog?ref=home#note") === "/comments");
  await load("/?p=" + encodeURIComponent("/projects/quant-risk"));
  check("GitHub Pages deep links restore", app("projects") && win.location.pathname === "/projects/quant-risk");
  await load("/?p=" + encodeURIComponent("/projects/All%20in%20one%20Marketplace%20?ref=legacy#details"));
  check("Legacy redirects preserve query and fragment and set canonical history state",
    win.location.pathname === "/projects/all-in-marketplace" && win.location.search === "?ref=legacy" && win.location.hash === "#details" &&
    win.history.state?.route === win.location.pathname && app("projects").classList.contains("is-active"));
  check("Theme survives reload", doc.documentElement.dataset.theme === "green");
  await load("/?p=" + encodeURIComponent("/terminal/unknown"));
  check("Unknown nested route opens safe 404", app("not-found")?.textContent.includes("Nothing here yet"));
  await load("/?p=" + encodeURIComponent('/<img src=x onerror=alert(1)>'));
  check("Unknown paths escape HTML", !$(".window-body img"));
  await load("/");
  click('[data-route="/about"]'); click('[data-route="/projects"]');
  win.history.back();
  await until(() => win.location.pathname === "/about");
  check("Back restores matching window", app("about").classList.contains("is-active"));
  win.history.forward();
  await until(() => win.location.pathname === "/projects");
  check("Forward restores matching window", app("projects").classList.contains("is-active"));
  click('.window-task[data-app="about"]');
  const historySize = win.history.length;
  win.history.back();
  await until(() => win.location.pathname === "/projects" && app("projects").classList.contains("is-active"));
  check("Taskbar activation preserves the previous window in history", win.history.state.route === "/projects");
  win.history.forward();
  await until(() => win.location.pathname === "/about" && app("about").classList.contains("is-active"));
  check("History traversal does not append entries", win.history.length === historySize && win.history.state.route === "/about");
  click('.window-task[data-app="projects"]');
  frame.style.width = "375px";
  frame.style.height = "667px";
  await pause(150);
  check("Mobile window fills workspace", Math.abs(app("projects").getBoundingClientRect().width - $("#windows").clientWidth) <= 1);
  check("Mobile background windows and desktop icons are inert", app("about").inert && $("#desktop-icons").inert);
  check("No page horizontal overflow on mobile", doc.documentElement.scrollWidth === doc.documentElement.clientWidth);
  click('[data-route="/terminal"]');
  check("Terminal has no horizontal overflow", app("terminal").querySelector(".window-body").scrollWidth <= app("terminal").querySelector(".window-body").clientWidth);
  click('[data-route="/comments"]');
  check("Comments window fits mobile", app("comments").querySelector(".window-body").scrollWidth <= app("comments").querySelector(".window-body").clientWidth);
  frame.style.width = "320px";
  await pause(150);
  check("Comments window fits narrow phones", app("comments").querySelector(".window-body").scrollWidth <= app("comments").querySelector(".window-body").clientWidth);
  const mobileControls = [app("comments").querySelector('[data-window-action="close"]'), $("#show-desktop"), $(".settings-shortcut"), $('.window-task[data-app="comments"]')];
  check("Mobile window and taskbar controls have 44 px tap targets", mobileControls.every(control => {
    const rect = control.getBoundingClientRect();
    return rect.width >= 44 && rect.height >= 44;
  }));
  click(".settings-shortcut");
  click('[data-theme-mode="light"]');
  const settingsBody = app("settings").querySelector(".window-body");
  check("Light theme is applied in mobile Settings", doc.documentElement.dataset.theme === "light");
  check("Mobile Settings fills the workspace", Math.abs(app("settings").getBoundingClientRect().width - $("#windows").clientWidth) <= 1);
  check("Mobile Settings avoids horizontal clipping", settingsBody.scrollWidth <= settingsBody.clientWidth);
  check("Narrow layout stays within the viewport",
    doc.documentElement.scrollWidth <= win.innerWidth && win.innerWidth === frame.clientWidth &&
    $("#windows").clientWidth === win.innerWidth && $(".taskbar").getBoundingClientRect().right <= win.innerWidth);
  check("No uncaught browser errors", errors.length === 0);
} catch (error) { results.push({ name: error.message, pass: false }); }
finally {
  for (const [key, value] of saved) { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); }
  if (bootSaved === null) sessionStorage.removeItem("dct_ip_boot_seen"); else sessionStorage.setItem("dct_ip_boot_seen", bootSaved);
  window.testResults = results;
  window.testsDone = true;
  output.className = results.every(result => result.pass) ? "pass" : "fail";
  output.textContent = results.map(result => `${result.pass ? "PASS" : "FAIL"} ${result.name}`).join("\n") + `\n\n${results.filter(result => result.pass).length}/${results.length} passed`;
}
