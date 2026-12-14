import { zipSync, strToU8 } from "fflate";
export function projectArchive(files, spec) {
  const entries = {
    ...files,
    "app.spec.json": JSON.stringify(spec, null, 2) + "\n",
  };
  return zipSync(
    Object.fromEntries(
      Object.entries(entries).map(([name, value]) => [name, strToU8(value)]),
    ),
    { level: 6 },
  );
}
export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
