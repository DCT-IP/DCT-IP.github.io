import { icon } from "./icons.js";
import { escapeHtml } from "./html.js";

// Owns window geometry and lifecycle. App content stays mounted when minimized.
export function createWindowManager({ layer, taskbar, onActive, onMount }) {
  const windows = new Map();
  let activeId = null;
  let order = 0;
  const compact = () => window.matchMedia("(max-width: 700px)").matches;
  const launchers = document.getElementById("desktop-icons");

  function constrain(record) {
    const bounds = layer.getBoundingClientRect();
    record.x = Math.max(0, Math.min(record.x, Math.max(0, bounds.width - record.el.offsetWidth)));
    record.y = Math.max(0, Math.min(record.y, Math.max(0, bounds.height - record.el.offsetHeight)));
    record.el.style.left = `${record.x}px`;
    record.el.style.top = `${record.y}px`;
  }

  function sync() {
    const isCompact = compact();
    launchers.inert = isCompact && activeId !== null;
    windows.forEach((record) => {
      const active = record.id === activeId;
      record.el.hidden = record.minimized;
      record.el.classList.toggle("is-active", active);
      record.el.inert = record.minimized || (isCompact && !active);
      record.task.setAttribute("aria-pressed", String(active));
      record.task.title = `${record.minimized ? "Restore" : active ? "Minimize" : "Switch to"} ${record.title}`;
      record.task.setAttribute("aria-label", record.task.title);
      record.task.classList.toggle("is-minimized", record.minimized);
    });
    layer.classList.toggle("has-active-window", Boolean(activeId));
  }

  function focus(record, moveFocus = true) {
    record.minimized = false;
    activeId = record.id;
    record.order = ++order;
    record.el.style.zIndex = record.order;
    sync();
    if (!record.maximized && !compact()) constrain(record);
    onActive(record);
    if (moveFocus) record.el.querySelector(".window-titlebar").focus({ preventScroll: true });
  }

  function nextActive(fallback) {
    const next = [...windows.values()].filter((record) => !record.minimized).sort((a, b) => b.order - a.order)[0];
    if (next) focus(next);
    else {
      activeId = null;
      sync();
      onActive(null);
      (fallback || document.getElementById("show-desktop")).focus({ preventScroll: true });
    }
  }

  function minimize(record) {
    record.minimized = true;
    if (activeId === record.id) nextActive(record.task);
    else sync();
  }

  function maximize(record) {
    record.maximized = !record.maximized;
    record.el.classList.toggle("is-maximized", record.maximized);
    const button = record.el.querySelector('[data-window-action="maximize"]');
    button.setAttribute("aria-label", `${record.maximized ? "Restore" : "Maximize"} ${record.title}`);
    button.title = record.maximized ? "Restore size" : "Maximize";
    button.textContent = record.maximized ? "❐" : "□";
    if (!record.maximized) constrain(record);
    focus(record, false);
  }

  function close(record) {
    record.cleanup?.();
    record.el.remove();
    record.task.remove();
    windows.delete(record.id);
    if (activeId === record.id) nextActive(launchers.querySelector(`[data-route="/${record.id}"]`));
    else sync();
  }

  function wireDragging(record, bar) {
    let drag = null;
    bar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button") || record.maximized || compact()) return;
      drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x: record.x, y: record.y };
      bar.setPointerCapture(event.pointerId);
      record.el.classList.add("is-dragging");
      bar.focus({ preventScroll: true });
      event.preventDefault();
    });
    bar.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      record.x = drag.x + event.clientX - drag.startX;
      record.y = drag.y + event.clientY - drag.startY;
      constrain(record);
    });
    const stop = () => { drag = null; record.el.classList.remove("is-dragging"); };
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
    bar.addEventListener("lostpointercapture", stop);
    bar.addEventListener("dblclick", (event) => {
      if (!event.target.closest("button") && !compact()) maximize(record);
    });
    bar.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); minimize(record); return; }
      if (event.target !== bar) return;
      if (record.maximized || compact()) return;
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const delta = directions[event.key];
      if (!delta) return;
      event.preventDefault();
      const step = event.shiftKey ? 40 : 12;
      record.x += delta[0] * step;
      record.y += delta[1] * step;
      constrain(record);
    });
  }

  function setContent(record, route, html) {
    record.cleanup?.();
    record.route = route;
    record.body.innerHTML = html;
    record.body.scrollTop = 0;
    record.cleanup = onMount(record) || null;
  }

  function open(app, route, html) {
    let record = windows.get(app.id);
    if (record) {
      if (record.route !== route) setContent(record, route, html);
      focus(record);
      return record;
    }
    const el = document.createElement("section");
    el.className = "app-window";
    el.dataset.app = app.id;
    el.setAttribute("role", "region");
    el.setAttribute("aria-labelledby", `window-title-${app.id}`);
    el.innerHTML = `<div class="window-titlebar" tabindex="0" title="Drag to move. Arrow keys move; Escape minimizes.">
      <span class="window-title" id="window-title-${app.id}">${icon(app.icon)} ${escapeHtml(app.title)}</span>
      <div class="window-controls">
        <button type="button" data-window-action="minimize" aria-label="Minimize ${escapeHtml(app.title)}" title="Minimize">−</button>
        <button type="button" data-window-action="maximize" aria-label="Maximize ${escapeHtml(app.title)}" title="Maximize">□</button>
        <button type="button" data-window-action="close" aria-label="Close ${escapeHtml(app.title)}" title="Close">×</button>
      </div></div><div class="window-body"></div><div class="window-status"><span>${escapeHtml(app.title)} / DCT-OS</span><span class="window-move-hint">drag to move · double-click to expand</span></div>`;
    const task = document.createElement("button");
    task.type = "button";
    task.className = "window-task";
    task.innerHTML = `${icon(app.icon)}<span>${escapeHtml(app.title)}</span><span class="task-indicator" aria-hidden="true"></span>`;
    task.dataset.app = app.id;
    taskbar.append(task);
    layer.append(el);
    const offset = windows.size % 6;
    record = { ...app, el, task, body: el.querySelector(".window-body"), route, minimized: false, maximized: false, x: Math.max(12, (layer.clientWidth - 740) / 2) + offset * 24, y: 30 + offset * 24, order: 0, cleanup: null };
    windows.set(app.id, record);
    constrain(record);
    setContent(record, route, html);
    el.addEventListener("pointerdown", () => { if (activeId !== record.id) focus(record, false); });
    el.addEventListener("focusin", () => { if (activeId !== record.id) focus(record, false); });
    el.querySelector(".window-controls").addEventListener("click", (event) => {
      const action = event.target.closest("[data-window-action]")?.dataset.windowAction;
      if (action === "minimize") minimize(record);
      if (action === "maximize") maximize(record);
      if (action === "close") close(record);
    });
    task.addEventListener("click", () => {
      if (activeId === record.id && !record.minimized) minimize(record);
      else focus(record);
    });
    wireDragging(record, el.querySelector(".window-titlebar"));
    focus(record);
    return record;
  }

  function showDesktop() {
    windows.forEach((record) => { record.minimized = true; });
    activeId = null;
    sync();
    onActive(null);
    launchers.focus({ preventScroll: true });
  }

  window.addEventListener("resize", () => {
    if (!compact()) windows.forEach((record) => { if (!record.minimized && !record.maximized) constrain(record); });
    sync();
  });
  return { open, showDesktop };
}
