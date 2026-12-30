// One bounded pointer, independent of the exported project format.
const position = "modular-ateliers-position-v1";

// On Android the native menu can be the only visible list of screens.
// Number ambiguous titles, including collisions with an unnamed screen.
export function screenLabels(pages) {
  const names = pages.map((item, index) => item.name.trim() || "Écran " + (index + 1));
  return new Set(names).size === names.length
    ? names
    : names.map((name, index) => (index + 1) + " · " + name);
}

export function resumePage(project, read = () => localStorage.getItem(position)) {
  try {
    const saved = JSON.parse(read());
    if (saved?.project === project.id && project.pages.some(page => page.id === saved.page))
      return saved.page;
  } catch {
    // Private mode, old data or a damaged preference cannot block the editor.
  }
  return project.pages[0].id;
}

export function rememberPage(project, page, write = value => localStorage.setItem(position, value)) {
  try {
    write(JSON.stringify({ project, page }));
  } catch {
    // Project persistence has its own recovery path and takes precedence.
  }
}
