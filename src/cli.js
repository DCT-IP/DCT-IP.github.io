import { COMMAND_NAMES, HELP_LINES } from "../data/commands.js?v=desktop-1";
export function createCli({ inputEl, outputEl, profile, projects, onNavigate, onTheme, onBoot, onCopy }) {
  const history = [];
  let index = 0;
  const print = message => { outputEl.textContent = message; };
  function execute(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line); index = history.length;
    const [command, ...rest] = line.split(/\s+/);
    const cmd = command.toLowerCase(), arg = rest.join(" ").toLowerCase();
    if (cmd === "help") return print(HELP_LINES.join("\n"));
    if (["home", "desktop", "about", "projects", "resume", "contact", "comments", "blog", "settings"].includes(cmd)) {
      const route = ["home", "desktop"].includes(cmd) ? "/" : cmd === "blog" ? "/comments" : `/${cmd}`;
      print(`→ ${route}`); return onNavigate(route);
    }
    if (cmd === "ls") return print(projects.map(project => project.slug).join("\n"));
    if (cmd === "open") {
      const project = projects.find(project => project.slug.toLowerCase() === arg || project.name.toLowerCase() === arg);
      if (!project) return print(`Project not found: ${arg}. Try 'ls'.`);
      print(`→ ${project.name}`); return onNavigate(`/projects/${project.slug}`);
    }
    if (["github", "linkedin", "email"].includes(cmd)) return print(profile[cmd]);
    if (cmd === "theme") {
      if (!["", "auto", "dark", "light", "green", "midnight"].includes(arg)) return print("usage: theme <auto|dark|light|green|midnight>");
      return print(`Theme set to: ${onTheme(arg || "auto")}`);
    }
    if (cmd === "history") return print(history.map((entry, i) => `${i + 1}  ${entry}`).join("\n"));
    if (cmd === "boot") { print("Replaying startup…"); return onBoot(); }
    if (cmd === "neofetch") return print([`${profile.name} @ DCT-OS`, "environment : personal desktop", `education   : ${profile.education}`, `projects    : ${projects.length}`, `theme       : ${document.documentElement.dataset.theme || "auto"}`].join("\n"));
    if (cmd === "grep") {
      if (!arg) return print("usage: grep <keyword>");
      const matches = projects.filter(project => [project.slug, project.name, project.tagline].some(field => field?.toLowerCase().includes(arg)));
      return print(matches.length ? matches.map(project => `${project.slug} — ${project.tagline}`).join("\n") : `No matches for '${arg}'.`);
    }
    if (cmd === "copy") {
      if (!["email", "github", "linkedin"].includes(arg)) return print("usage: copy <email|github|linkedin>");
      print(`Copying ${arg}…`);
      return Promise.resolve(onCopy(arg, profile[arg])).then(ok => print(ok ? `Copied ${arg}.` : `Copy failed. ${profile[arg]}`));
    }
    if (cmd === "clear") return print("");
    print(`Unknown command '${cmd}'. Type 'help'.`);
  }
  function handleKeydown(event) {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault(); index = Math.max(0, index - 1); inputEl.value = history[index];
    } else if (event.key === "ArrowDown" && history.length) {
      event.preventDefault(); index = Math.min(history.length, index + 1); inputEl.value = history[index] || "";
    } else if (event.key === "Tab" && !event.shiftKey) {
      const value = inputEl.value.trimStart().toLowerCase();
      const match = value.startsWith("open ")
        ? projects.map(project => `open ${project.slug}`).find(item => item.startsWith(value))
        : value && COMMAND_NAMES.find(item => item.startsWith(value));
      if (match && match !== inputEl.value) { event.preventDefault(); inputEl.value = match; }
    }
  }
  return { execute, handleKeydown };
}
