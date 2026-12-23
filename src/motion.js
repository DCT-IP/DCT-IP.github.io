const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function animateRouteSwap(containerEl) {
  if (!containerEl || REDUCED() || typeof containerEl.animate !== "function") return;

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

export function flashToast(containerEl, message) {
  if (!containerEl) return;

  containerEl.textContent = message;
  containerEl.classList.add("is-visible");
  window.clearTimeout(containerEl._toastTimeout);
  containerEl._toastTimeout = window.setTimeout(() => {
    containerEl.classList.remove("is-visible");
  }, 1800);
}
