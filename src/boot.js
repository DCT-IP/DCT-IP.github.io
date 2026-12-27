const BOOT_KEY = "dct_ip_boot_seen";
const STEPS = [
  ["Checking the workspace", "[ OK ] Personal workspace ready"],
  ["Opening the project cabinet", "[ OK ] Projects indexed"],
  ["Preparing feedback", "[ OK ] Comments app ready"],
  ["Starting the window manager", "[ OK ] Window controls connected"],
  ["Applying your palette", "[ OK ] Appearance preferences loaded"],
  ["Welcome to DCT-OS", "[ OK ] Desktop ready. Make yourself at home."]
];
let cancelBoot = null;
export function runBootScreen({ force = false } = {}) {
  cancelBoot?.();
  const screen = document.getElementById("boot-screen");
  const shell = document.getElementById("desktop-shell");
  if (!screen) return;
  let seen = false;
  try { seen = sessionStorage.getItem(BOOT_KEY) === "1"; } catch {}
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || (!force && seen)) return;
  let timer;
  let done = false;
  const previousFocus = document.activeElement;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    clearTimeout(safety);
    screen.classList.add("is-hidden");
    screen.setAttribute("aria-hidden", "true");
    shell.inert = false;
    window.removeEventListener("keydown", skip);
    screen.removeEventListener("click", finish);
    try { sessionStorage.setItem(BOOT_KEY, "1"); } catch {}
    if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({ preventScroll: true });
    else document.querySelector(".desktop-icon")?.focus({ preventScroll: true });
    cancelBoot = null;
  };
  const skip = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || ["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    finish();
  };
  const log = document.getElementById("boot-log");
  const progress = document.getElementById("boot-progress");
  const bar = document.getElementById("boot-bar-fill");
  const percent = document.getElementById("boot-percent");
  const status = document.getElementById("boot-status");
  log.textContent = "";
  bar.style.width = "0%";
  percent.textContent = "0%";
  progress.setAttribute("aria-valuenow", "0");
  status.textContent = "Starting desktop";
  shell.inert = true;
  screen.classList.remove("is-hidden");
  screen.setAttribute("aria-hidden", "false");
  document.getElementById("boot-skip").focus();
  window.addEventListener("keydown", skip);
  screen.addEventListener("click", finish);
  const safety = setTimeout(finish, 5000);
  cancelBoot = finish;
  let step = 0;
  const tick = () => {
    const [label, line] = STEPS[step];
    log.textContent += (step ? "\n" : "") + line;
    status.textContent = label;
    const value = Math.round((++step / STEPS.length) * 100);
    percent.textContent = value + "%";
    progress.setAttribute("aria-valuenow", String(value));
    bar.style.width = value + "%";
    timer = setTimeout(step < STEPS.length ? tick : finish, step < STEPS.length ? 300 : 450);
  };
  timer = setTimeout(tick, 200);
}
