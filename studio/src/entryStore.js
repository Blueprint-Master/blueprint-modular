// The editor uses a Map (undefined for absence), exports use Storage (null).
// Never treat malformed bytes as a new list that a later save can overwrite.
function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function valid(type, value) {
  if (type === "prefs") {
    return record(value) && ["zoom", "contrast"].every(
      key => !Object.hasOwn(value, key) || typeof value[key] === "boolean",
    );
  }
  if (!Array.isArray(value)) return false;
  let total = 0;
  for (const row of value) {
    if (!record(row) || typeof row.label !== "string" || !row.label.trim()) return false;
    if (Object.hasOwn(row, "done") && typeof row.done !== "boolean") return false;
    if ((type === "ledger" || Object.hasOwn(row, "n")) && !Number.isFinite(row.n)) return false;
    if (type === "ledger") {
      total += row.n;
      if (!Number.isFinite(total)) return false;
    }
  }
  return true;
}

export function readEntries(store, key, type, initial) {
  if (key === "prefs" && type !== "prefs") return { issue: "invalid" };
  let raw;
  try {
    raw = store.get(key) ?? null;
  } catch {
    return { issue: "read" };
  }
  if (raw === null) return { raw, value: initial };
  try {
    const value = JSON.parse(raw);
    if (valid(type, value)) return { raw, value };
  } catch {
    // Invalid JSON and an incompatible shape both require manual recovery.
  }
  return { issue: "invalid" };
}

export function saveEntries(store, key, type, current, value) {
  const retry = type !== "prefs" && current.issue === "write";
  if (current.issue && current.issue !== "input" && !retry) return current;
  if (!valid(type, value)) return { ...current, issue: retry ? "write" : "input" };
  let pending = current.pending;
  // Best effort, not an atomic transaction across browser tabs.
  try {
    const raw = JSON.stringify(value);
    const observed = store.get(key) ?? null;
    // A previous write may have succeeded before its verification failed.
    if (retry && raw === pending && observed === pending) return { raw, value };
    if (observed !== current.raw) return { ...current, issue: "conflict" };
    pending = raw;
    store.put(key, raw);
    if (store.get(key) !== raw) return { ...current, issue: "conflict" };
    return { raw, value };
  } catch {
    return { ...current, pending, issue: "write" };
  }
}
