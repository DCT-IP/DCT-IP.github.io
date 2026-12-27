const LEGACY_SLUGS = {
  "Machine Learning from scratch": "machine-learning-from-scratch",
  "Systems Programming in C": "systems-programming-c",
  "All in one Marketplace ": "all-in-marketplace"
};
export function normalizePath(rawPath = "/") {
  let path;
  try {
    const url = new URL(rawPath, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    path = url.pathname.replace(/^\/+/, "/");
  } catch { return "/"; }
  path = path.replace(/\/+$/, "") || "/";
  if (path === "/index.html" || path === "/home") return "/";
  if (path === "/blog" || path.startsWith("/blog/")) return "/comments";
  if (path.startsWith("/projects/")) {
    try {
      const slug = decodeURIComponent(path.slice(10));
      if (Object.hasOwn(LEGACY_SLUGS, slug)) return `/projects/${LEGACY_SLUGS[slug]}`;
    } catch { /* Keep malformed paths for the 404 view. */ }
  }
  return path;
}
export function getInitialRoute() {
  const redirected = new URLSearchParams(window.location.search).get("p");
  if (redirected && redirected.startsWith("/") && !redirected.startsWith("//")) {
    try {
      const target = new URL(redirected, window.location.origin);
      if (target.origin === window.location.origin) {
        const route = normalizePath(target.pathname);
        window.history.replaceState({ ...window.history.state, route }, "", route + target.search + target.hash);
        return route;
      }
    } catch { /* Fall back to the current page. */ }
  }
  return replaceRoute(window.location.pathname);
}
export function pushRoute(path) {
  const route = normalizePath(path);
  if (normalizePath(window.location.pathname) === route) return replaceRoute(route);
  window.history.pushState({ route }, "", route);
  return route;
}
export function replaceRoute(path) {
  const route = normalizePath(path);
  const { pathname, search, hash } = window.location;
  if (pathname !== route || window.history.state?.route !== route) {
    window.history.replaceState({ ...window.history.state, route }, "", route + search + hash);
  }
  return route;
}
