const shapes = {
  folder: '<path d="M3 8h9l3 3h14v15H3z"/><path d="M3 8V5h10l3 3h11v3"/>',
  user: '<circle cx="16" cy="11" r="5"/><path d="M6 28v-4a10 10 0 0 1 20 0v4z"/>',
  book: '<path d="M16 8C12 5 6 5 3 6v20c5-2 9-1 13 1 4-2 8-3 13-1V6c-3-1-9-1-13 2v19"/><path d="M7 11h5m-5 5h5m8-5h5m-5 5h5"/>',
  terminal: '<rect x="3" y="5" width="26" height="22" rx="1"/><path d="m8 12 5 4-5 4m9 0h7"/>',
  file: '<path d="M7 3h12l6 6v20H7zM19 3v7h6M11 15h10m-10 5h10m-10 5h6"/>',
  mail: '<rect x="3" y="7" width="26" height="19" rx="1"/><path d="m3 8 13 10L29 8M3 26l9-11m17 11-9-11"/>',
  settings: '<path d="m13 3-1 5-4 2-5-1v7l4 2 1 4-2 4 6 3 3-4h4l3 4 6-4-2-4 1-4 4-2-2-7-5 1-3-2-1-5z"/><circle cx="16" cy="16" r="5"/>'
};
export function icon(name) {
  return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[name] || shapes.file}</svg>`;
}
