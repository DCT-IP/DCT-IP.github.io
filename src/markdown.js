import { escapeHtml as esc } from "./html.js";

const inline = text => esc(text).replace(/`([^`]+)`|\*\*([^*]+)\*\*/g,
  (_match, code, bold) => code === undefined ? `<strong>${bold}</strong>` : `<code>${code}</code>`);
// A deliberately small, safe Markdown subset. No raw HTML or executable links.
export function renderMarkdown(source) {
  const lines = String(source).replace(/\r/g, "").split("\n");
  let html = "", paragraph = [], list = [], code = [], inCode = false;
  const flush = () => {
    if (paragraph.length) html += `<p>${inline(paragraph.join(" "))}</p>`;
    if (list.length) html += `<ul>${list.map(item => `<li>${inline(item)}</li>`).join("")}</ul>`;
    paragraph = []; list = [];
  };
  for (const line of lines) {
    if (line.startsWith("```")) {
      if (inCode) { html += `<pre><code>${esc(code.join("\n"))}</code></pre>`; code = []; }
      else flush();
      inCode = !inCode;
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (/^\s*<!--.*-->\s*$/.test(line)) continue;
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) { flush(); const level = Math.min(heading[1].length + 1, 4); html += `<h${level}>${inline(heading[2])}</h${level}>`; }
    else if (/^-\s+/.test(line)) { if (paragraph.length) flush(); list.push(line.replace(/^-\s+/, "")); }
    else if (!line.trim()) flush();
    else { if (list.length) flush(); paragraph.push(line); }
  }
  flush();
  if (inCode) html += `<pre><code>${esc(code.join("\n"))}</code></pre>`;
  return html;
}

