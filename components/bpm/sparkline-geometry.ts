/** Preserve endpoints and ordered extrema per pixel. Never sample the judgment. */
export function sparklineGeometry(values: readonly number[], width: number, height: number,
  reference?: number, times?: readonly number[]) {
  const n = values.length;
  if (!n || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  let low = reference ?? values[0], high = low;
  for (const v of values) {
    if (!Number.isFinite(v)) return null;
    low = Math.min(low, v);
    high = Math.max(high, v);
  }
  const pad = Math.min(2, width / 2, height / 2);
  const w = width - 2 * pad, h = height - 2 * pad;
  const scale = Number.isFinite(high - low) ? 1 : 2;
  const span = high / scale - low / scale;
  const y = (v: number) => span === 0 ? height / 2 :
    pad + h - ((v / scale - low / scale) / span) * h;
  const x = (i: number) => pad + w * (times && n > 1
    ? (times[i] - times[0]) / (times[n-1] - times[0])
    : i / Math.max(1, n - 1));
  const points: string[] = [];
  const emit = (i: number) => points.push(x(i) + "," + y(values[i]));
  emit(0);
  for (let i = 1; i < n - 1;) {
    const pixel = Math.floor(x(i));
    let min = i, max = i;
    i++;
    while (n > 2 * width && i < n - 1 && Math.floor(x(i)) === pixel) {
      if (values[i] < values[min]) min = i;
      if (values[i] > values[max]) max = i;
      i++;
    }
    emit(Math.min(min,max));
    if (max !== min) emit(Math.max(min,max));
  }
  emit(n - 1);
  return { line: points.join(" "), refY: reference == null ? null : y(reference) };
}
