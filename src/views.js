export function renderProjectList(projects) {
  return `
    <ul class="project-list">
      ${projects.map((p) => `
        <li class="project-item">
          <div class="project-head">
            <a class="project-title" href="/projects/${p.slug}" data-route="/projects/${p.slug}">${p.name}</a>
            <span class="project-cmd">open ${p.slug}</span>
          </div>
          <div class="muted">${p.tagline}</div>
        </li>
      `).join("")}
    </ul>
  `;
}

export function renderView(route, { profile, projects }) {
  if (route === "/" || route === "/home" || route === "/projects") {
    return `<h1>Projects</h1>${renderProjectList(projects)}`;
  }

  if (route === "/about") {
    return `
      <h1>About</h1>
      <p><strong>${profile.education}</strong>.</p>
      <h2>Interests</h2>
      <p>${profile.interests}</p>
      <h2>Campus</h2>
      <p>${profile.campus}</p>
    `;
  }

  if (route === "/resume") {
    const items = profile.resume.highlights.map((line) => `<li>${line}</li>`).join("");
    return `
      <h1>Resume</h1>
      <p class="muted">Snapshot (${profile.resume.lastUpdated}) — place your PDF at <code>assets/resume.pdf</code> to enable inline preview &amp; download.</p>
      <p>${profile.resume.summary}</p>
      <ul>${items}</ul>
      <p>
        <a href="${profile.resume.pdfPath}" target="_blank" rel="noreferrer">Open / Download PDF</a>
      </p>
      <div class="resume-frame-wrap">
        <object data="${profile.resume.pdfPath}" type="application/pdf" width="100%" height="640">
          <p class="muted">PDF preview unavailable in this browser. Use the link above to open <code>assets/resume.pdf</code>.</p>
        </object>
      </div>
    `;
  }

  if (route === "/contact") {
    return `
      <h1>Contact</h1>
      <ul>
        <li>GitHub: <a href="${profile.github}" target="_blank" rel="noreferrer">${profile.github}</a></li>
        <li>LinkedIn: <a href="${profile.linkedin}" target="_blank" rel="noreferrer">${profile.linkedin}</a></li>
        <li>Email: <a href="mailto:${profile.email}">${profile.email}</a></li>
        <li>Resume: <a href="/resume" data-route="/resume">/resume</a></li>
      </ul>
    `;
  }

  if (route.startsWith("/projects/")) {
    const slug = route.slice("/projects/".length);
    const project = projects.find((p) => p.slug === slug);
    if (!project) {
      return `<h1>404 // Project Not Found</h1><p class="muted">Unknown slug <code>${slug}</code>.</p>`;
    }
    const photos = project.photos.length
      ? project.photos.map((src) => `<div class="photo-slot"><img src="${src}" alt="${project.name}" /></div>`).join("")
      : `<div class="photo-slot">[ photo slot 01 ]</div><div class="photo-slot">[ photo slot 02 ]</div>`;
    const repo = project.private
      ? `<div class="meta-note">Code is private while being rebuilt.</div>`
      : `<p>GitHub: <a href="${project.github}" target="_blank" rel="noreferrer">${project.github}</a></p>`;
    return `
      <h1>${project.name}</h1>
      <p class="muted">${project.tagline}</p>
      <p>${project.writeup}</p>
      <div class="photo-grid">${photos}</div>
      ${repo}
      <p><a href="/projects" data-route="/projects">← Back to Projects</a></p>
    `;
  }

  return `<h1>404 // Not Found</h1><p class="muted">Unknown path <code>${route}</code>.</p>`;
}
