const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function animateRouteSwap(containerEl) {
  if (REDUCED() || !containerEl.animate) return;
  containerEl.animate(
    [
      { opacity: 0, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: 190, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
  );

  const items = containerEl.querySelectorAll(".project-item");
  items.forEach((el, idx) => {
    el.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      {
        duration: 220,
        delay: Math.min(idx * 45, 240),
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both"
      }
    );
  });
}

export function flashToast(toastEl, message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  window.clearTimeout(flashToast._timer);
  flashToast._timer = window.setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 1800);
}
