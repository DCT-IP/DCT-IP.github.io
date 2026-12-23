import { COMMAND_NAMES, HELP_LINES } from "../data/commands.js";

export function createCli({ inputEl, outputEl, profile, projects, onNavigate, onTheme }) {
  const history = [];
  let index = -1;

  const print = (msg) => { outputEl.textContent = msg; };

  function execute(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    index = history.length;

    const [cmdRaw, ...rest] = line.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(" ").toLowerCase();

    if (cmd === "help") return print(HELP_LINES.join("\n"));
    if (["home", "about", "projects", "resume", "contact"].includes(cmd)) {
      const dest = cmd === "home" ? "/" : `/${cmd}`;
      print(`-> ${dest}`);
      return onNavigate(dest);
    }
    if (cmd === "ls") return print(projects.map((p) => p.slug).join("  "));
    if (cmd === "open") {
      const match = projects.find((p) => p.slug === arg || p.name.toLowerCase() === arg);
      if (!match) return print(`Project not found: ${arg}. Try 'ls'.`);
      print(`-> /projects/${match.slug}`);
      return onNavigate(`/projects/${match.slug}`);
    }
    if (cmd === "github") return print(`GitHub: ${profile.github}`);
    if (cmd === "linkedin") return print(`LinkedIn: ${profile.linkedin}`);
    if (cmd === "email") return print(`Email: ${profile.email}`);
    if (cmd === "theme") {
      const mode = ["auto", "dark", "light"].includes(arg) ? arg : "auto";
      return print(`Theme set to: ${onTheme(mode)}`);
    }
    if (cmd === "clear") return print("");
    print(`Unknown command '${cmd}'. Type 'help'.`);
    // Inside execute(raw):
if (cmd === "history") {
  outputEl.textContent = history.length
    ? history.map((entry, i) => `${i + 1}  ${entry}`).join("\n")
    : "no commands in history";
  return;
}

if (cmd === "boot") {
  onBoot?.();
  outputEl.textContent = "replaying BIOS sequence...";
  return;
}

if (cmd === "neofetch") {
  const privateCount = projects.filter((p) => p.private).length;
  outputEl.textContent = [
    `${profile.name} @ terminal`,
    `education : ${profile.education}`,
    `focus     : backend · systems · cybersecurity`,
    `projects  : ${projects.length} total (${privateCount} private/rebuild)`,
    `theme     : ${document.documentElement.dataset.theme || "auto"}`
  ].join("\n");
  return;
}

if (cmd.startsWith("grep ")) {
  const term = raw.slice(5).trim().toLowerCase();
  if (!term) {
    outputEl.textContent = "usage: grep <keyword>";
    return;
  }
  const matches = projects.filter((p) =>
    [p.slug, p.name, p.tagline, p.writeup]
      .filter(Boolean)
      .some((field) => field.toLowerCase().includes(term))
  );
  outputEl.textContent = matches.length
    ? matches.map((p) => `${p.slug} — ${p.tagline}`).join("\n")
    : `no matches for '${term}'`;
  return;
}

if (cmd.startsWith("copy ")) {
  const target = cmd.slice(5).trim().toLowerCase();
  const map = {
    email: ["email", profile.email],
    github: ["github", profile.github],
    linkedin: ["linkedin", profile.linkedin]
  };
  if (!map[target]) {
    outputEl.textContent = "usage: copy <email|github|linkedin>";
    return;
  }
  const [label, value] = map[target];
  onCopy?.(label, value);
  outputEl.textContent = `copied ${label}`;
  return;
}

  }

  function handleKeydown(e) {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      index = Math.max(0, index - 1);
      inputEl.value = history[index];
    } else if (e.key === "ArrowDown" && history.length) {
      e.preventDefault();
      index = Math.min(history.length, index + 1);
      inputEl.value = index === history.length ? "" : history[index];
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = inputEl.value.trimStart().toLowerCase();
      if (!val) return;
      if (val.startsWith("open ")) {
        const match = projects.find((p) => p.slug.startsWith(val.slice(5)));
        if (match) inputEl.value = `open ${match.slug}`;
        return;
      }
      const match = COMMAND_NAMES.find((c) => c.startsWith(val));
      if (match) inputEl.value = match;
    }
  }

  return { execute, handleKeydown };
}
