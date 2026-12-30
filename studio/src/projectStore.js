// The snapshot is the exact value read from the backing store. Keep invalid
// data untouched; a failed read is different from an empty collection.
export function restoreProjects(read, validate, fallback) {
  let snapshot;
  try {
    snapshot = read();
  } catch {
    return { projects: [fallback()], snapshot, issue: "unavailable" };
  }
  if (snapshot === null) return { projects: [fallback()], snapshot, issue: null };
  let projects = [];
  let issue = null;
  try {
    const parsed = JSON.parse(snapshot);
    if (!Array.isArray(parsed) || !parsed.length) throw Error("Invalid collection");
    const ids = new Set();
    for (const project of parsed) {
      try {
        const valid = validate(project);
        if (ids.has(valid.id)) throw Error("Duplicate project");
        ids.add(valid.id);
        projects.push(valid);
      } catch {
        issue = "invalid";
      }
    }
  } catch {
    issue = "invalid";
  }
  return {
    projects: projects.length ? projects : [fallback()],
    snapshot,
    issue,
  };
}

// A sequential stale-tab check, not an atomic cross-tab transaction. A
// changed snapshot or a failed read must not be followed by a write.
export function persistProjects(read, write, snapshot, projects, encode, issue = null) {
  if (issue) return { status: issue, snapshot };
  try {
    if (read() !== snapshot) return { status: "conflict", snapshot };
    const next = encode(projects);
    if (next !== snapshot) {
      write(next);
      // A discarded or superseded write must never produce a saved badge.
      const observed = read();
      if (observed !== next)
        return { status: observed === snapshot ? "unavailable" : "conflict", snapshot };
    }
    return { status: "saved", snapshot: next };
  } catch {
    return { status: "unavailable", snapshot };
  }
}

// Validate the whole backup before changing the current collection. Imported
// ID collisions create copies rather than replacing an existing project.
export function mergeProjectBackup(existing, backup, validate, newId) {
  if (!Array.isArray(backup) || !backup.length) throw Error("Sauvegarde vide.");
  const validated = backup.map(validate);
  const used = new Set(existing.map((p) => p.id));
  const copies = validated.map((p) => {
    let candidate = p.id;
    while (used.has(candidate)) candidate = newId();
    used.add(candidate);
    return { ...p, id: candidate };
  });
  return { copies, projects: [...copies, ...existing] };
}

// Explicit recovery only: save and verify the original in a separate key
// before replacing it. The caller must provide a non-overwriting backup.
export function recoverProjects(read, write, backup, snapshot, projects, encode) {
  try {
    if (typeof snapshot !== "string" || read() !== snapshot)
      return { status: "conflict", snapshot };
    backup(snapshot);
    return persistProjects(read, write, snapshot, projects, encode);
  } catch {
    return { status: "unavailable", snapshot };
  }
}
