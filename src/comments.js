import { PROJECTS } from "../data/projects.js?v=desktop-1";
import { escapeHtml as esc } from "./html.js";

const repository = "DCT-IP/DCT-IP.github.io";
const issuesUrl = `https://github.com/${repository}/issues`;
const marker = "[Portfolio feedback]";

function issueSearch(project) {
  const title = project ? `${marker} ${project.name}` : marker;
  return `"${title}" in:title`;
}

export function renderComments(route) {
  const project = PROJECTS.find(item => route === `/comments/${item.slug}`);
  if (!project && route !== "/comments") {
    return '<h1>Comment topic not found</h1><a href="/comments" data-route="/comments">All comments</a>';
  }
  const title = `${marker} ${project?.name || "General"}`;
  const browse = new URLSearchParams({ q: `is:issue ${issueSearch(project)}` });
  return `<h1>${project ? `Comments on ${esc(project.name)}` : "Comments"}</h1>
    <p class="muted">Share feedback or ask a question about my work. Comments are public on GitHub and require a GitHub account.</p>
    <form class="feedback-form" action="${issuesUrl}/new" method="get" target="_blank" rel="noopener">
      <input type="hidden" name="title" value="${esc(title)}">
      <label>Your feedback<textarea name="body" rows="5" maxlength="500" required></textarea></label>
      <div class="action-row"><button type="submit">Continue on GitHub ↗</button></div>
    </form>
    <form class="action-row" aria-label="Comment topics" data-topic-form>
      ${project ? '<a href="/comments" data-route="/comments">All comments</a>' : ""}
      <label for="comment-topic">Project</label>
      <select id="comment-topic"><option value="/comments">All projects</option>${PROJECTS.map(item =>
        `<option value="/comments/${esc(item.slug)}"${item === project ? " selected" : ""}>${esc(item.name)}</option>`).join("")}</select>
      <button type="submit">Show comments</button>
    </form>
    <h2>Recent feedback</h2>
    <div role="status" data-feedback-status>Loading comments…</div>
    <ul class="feedback-list" data-feedback-list hidden></ul>
    <p><a href="${issuesUrl}?${esc(browse)}" target="_blank" rel="noreferrer">Browse on GitHub ↗</a></p>`;
}

export function mountComments(root, route, navigate) {
  const picker = root.querySelector("#comment-topic");
  if (!picker) return;
  root.querySelector("[data-topic-form]").addEventListener("submit", event => {
    event.preventDefault();
    navigate(picker.value);
  });
  const project = PROJECTS.find(item => route === `/comments/${item.slug}`);
  const params = new URLSearchParams({
    q: `repo:${repository} is:issue ${issueSearch(project)}`,
    sort: "created",
    order: "desc",
    per_page: "15"
  });
  const controller = new AbortController();
  const status = root.querySelector("[data-feedback-status]");
  const list = root.querySelector("[data-feedback-list]");
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]);

  async function load() {
    try {
      const response = await fetch(`https://api.github.com/search/issues?${params}`, { signal });
      if (response.status === 429 || (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0")) {
        if (!controller.signal.aborted) status.textContent = "GitHub is limiting requests. Try again later or browse comments on GitHub.";
        return;
      }
      if (!response.ok) throw new Error("GitHub comments unavailable");
      const { items } = await response.json();
      if (controller.signal.aborted) return;
      const prefix = project ? `${marker} ${project.name}` : marker;
      const feedback = items.filter(issue => Number.isSafeInteger(issue?.number) && issue.number > 0 && typeof issue.title === "string" &&
        (issue.title === prefix || issue.title.startsWith(project ? `${prefix}: ` : `${prefix} `)));
      status.textContent = feedback.length ? "" : "No comments found.";
      list.innerHTML = feedback.map(issue => `<li><a href="${issuesUrl}/${issue.number}" target="_blank" rel="noreferrer">${esc(issue.title.slice(marker.length).trim() || "Portfolio feedback")}</a>
        <p>${esc(typeof issue.body === "string" ? issue.body.slice(0, 240) : "")}</p>
        <small class="muted">${Number.isSafeInteger(issue.comments) ? issue.comments : 0} replies</small></li>`).join("");
      list.hidden = !feedback.length;
    } catch {
      if (!controller.signal.aborted) status.textContent = "Could not load comments here. You can still browse them on GitHub.";
    }
  }
  load();
  return () => controller.abort();
}
