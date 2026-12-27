// Shared by the desktop, taskbar, and route resolver.
export const APPS = [
  { id: "about", title: "About me", route: "/about", icon: "user", caption: "A quick introduction" },
  { id: "projects", title: "Projects", route: "/projects", icon: "folder", caption: "Things I've built" },
  { id: "comments", title: "Comments", route: "/comments", icon: "mail", caption: "Feedback on my work" },
  { id: "terminal", title: "Terminal", route: "/terminal", icon: "terminal", caption: "The command line" },
  { id: "resume", title: "Resume", route: "/resume", icon: "file", caption: "Experience & education" },
  { id: "contact", title: "Contact", route: "/contact", icon: "mail", caption: "Let's connect" },
  { id: "settings", title: "Settings", route: "/settings", icon: "settings", caption: "Make yourself at home" }
];

export function appForRoute(route) {
  return APPS.find((app) => route === app.route || (["projects", "comments"].includes(app.id) && route.startsWith(`${app.route}/`)))
    || { id: "not-found", title: "Not found", route, icon: "file" };
}
