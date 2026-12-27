import { renderMarkdown } from "./markdown.js";

export function mountProjectWriteup(root) {
  const article = root.querySelector("[data-project-post]");
  if (!article) return;
  const controller = new AbortController();
  const slug = encodeURIComponent(article.dataset.projectPost);
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]);

  async function load() {
    try {
      const response = await fetch(`/data/project-posts/${slug}.md`, { signal });
      if (response.status === 404) {
        if (!controller.signal.aborted) article.textContent = "No write-up has been added yet.";
        return;
      }
      if (!response.ok) throw new Error("Project write-up unavailable");
      const markdown = await response.text();
      if (controller.signal.aborted) return;
      article.innerHTML = renderMarkdown(markdown);
      article.hidden = !article.innerHTML;
    } catch {
      if (!controller.signal.aborted) article.textContent = "The project write-up could not be loaded.";
    }
  }
  load();
  return () => controller.abort();
}
