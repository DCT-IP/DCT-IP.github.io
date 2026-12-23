const BOOT_KEY = "dct_ip_boot_seen";

const LINES = [
  "[ OK ] Mounting data/profile.js",
  "[ OK ] Indexing data/projects.js",
  "[ OK ] Binding CLI parser & router",
  "[ OK ] Phosphor theme synced"
];

export function runBootScreen({ force = false } = {}) {
  const screen = document.getElementById("boot-screen");
  const logEl = document.getElementById("boot-log");
  const barEl = document.getElementById("boot-bar-fill");
  if (!screen) return;

  const timers = [];
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    while (timers.length) window.clearTimeout(timers.pop());
    try { sessionStorage.setItem(BOOT_KEY, "1"); } catch (_) {}
    screen.classList.add("is-hidden");
    window.removeEventListener("keydown", finish);
    screen.removeEventListener("click", finish);
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let alreadySeen = false;
  try { alreadySeen = sessionStorage.getItem(BOOT_KEY) === "1"; } catch (_) {}

  if (!force && (alreadySeen || reduced)) {
    finish();
    return;
  }

  screen.classList.remove("is-hidden");
  if (logEl) logEl.textContent = "";
  if (barEl) barEl.style.width = "0%";

  window.addEventListener("keydown", finish, { once: true });
  screen.addEventListener("click", finish, { once: true });

  // Hard safety valve so the overlay can never strand the page
  timers.push(window.setTimeout(finish, 3500));

  let step = 0;
  const tick = () => {
    if (finished) return;
    if (step < LINES.length) {
      if (logEl) logEl.textContent += (step ? "\n" : "") + LINES[step];
      step += 1;
      if (barEl) barEl.style.width = `${Math.round((step / LINES.length) * 100)}%`;
      timers.push(window.setTimeout(tick, 220));
    } else {
      timers.push(window.setTimeout(finish, 260));
    }
  };

  timers.push(window.setTimeout(tick, 120));
}
