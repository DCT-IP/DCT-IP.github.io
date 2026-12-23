export function normalizePath(rawPath) {
  let clean = (rawPath || "/").replace(/\/+$/, "") || "/";
  if (clean.endsWith("/index.html")) {
    clean = clean.slice(0, -"/index.html".length) || "/";
  }
  if (window.location.protocol === "file:" && clean.toLowerCase().endsWith("/dct-ip.github.io")) {
    return "/";
  }
  return clean;
}

export function getInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const redirected = params.get("p");
  if (redirected) {
    if (window.location.protocol !== "file:") {
      window.history.replaceState({}, "", redirected);
    }
    return normalizePath(redirected);
  }
  return normalizePath(window.location.pathname);
}

export function pushRoute(path) {
  const target = normalizePath(path);
  if (window.location.protocol !== "file:" && normalizePath(window.location.pathname) !== target) {
    window.history.pushState({}, "", target);
  }
  return target;
}
