/** y null : mesure manquante. */
export interface Point { x: number | string; y: number | null }
export interface Label { at: number; text: string }

/** Core draws inside this margin: labels must use the same one to face the curve. */
const PAD = 10
const LINE = 16

const axis = (x: Point['x']) => (typeof x === 'number' ? x : Date.parse(x))
const share = (v: number, min: number, max: number) => (max === min ? 0 : (v - min) / (max - min))

function numbers(span: number, tag: string) {
  const digits = span > 0 ? Math.min(10, Math.max(0, 2 - Math.floor(Math.log10(span)))) : 6
  return (v: number) => v.toLocaleString(tag, { maximumFractionDigits: digits })
}

function dates(values: string[], tag: string) {
  const months = values.length > 1 && values.every(v => v.endsWith('-01'))
  const format = new Intl.DateTimeFormat(tag, months
    ? { month: 'short', year: 'numeric', timeZone: 'UTC' }
    : { day: '2-digit', month: tag === 'fr-FR' ? '2-digit' : 'short', year: 'numeric', timeZone: 'UTC' })
  return (v: string) => format.format(new Date(v))
}

/** Highest and lowest drawn values. The reference wins when it sits on one of them. */
export function valueLabels(data: Point[], height: number, reference?: number, tag = 'fr-FR'): Label[] {
  let min = reference ?? Infinity
  let max = reference ?? -Infinity
  for (const { y } of data) if (y !== null) { min = Math.min(min, y); max = Math.max(max, y) }
  const text = numbers(max - min, tag)
  const at = (v: number) => height - PAD - share(v, min, max) * (height - 2 * PAD)
  if (reference === undefined && data.length === 1) return [{ at: height / 2, text: text(min) }]
  const kept = reference === undefined ? [] : [{ at: at(reference), text: text(reference) }]
  for (const v of new Set([max, min])) {
    if (kept.every(k => Math.abs(k.at - at(v)) >= LINE)) kept.push({ at: at(v), text: text(v) })
  }
  return kept
}

/** First and last x, and as many points between them as the width can name. */
export function pointLabels(data: Point[], width: number, tag = 'fr-FR', room = 90): Label[] {
  const points = data.map(({ x }) => ({ x, v: axis(x) })).sort((a, b) => a.v - b.v)
  const first = points[0].v
  const last = points[points.length - 1].v
  const isDate = typeof points[0].x === 'string'
  const date = isDate ? dates(points.map(p => String(p.x)), tag) : null
  const number = numbers(last - first, tag)
  const label = (p: { x: Point['x']; v: number }) => ({
    at: points.length === 1 ? width / 2 : PAD + share(p.v, first, last) * (width - 2 * PAD),
    text: date ? date(String(p.x)) : number(p.v),
  })
  if (points.length === 1) return [label(points[0])]
  const end = label(points[points.length - 1])
  if (end.at - PAD < room || first === last) return [end]
  const out = [label(points[0])]
  const count = Math.min(points.length, Math.max(2, Math.floor(width / room)))
  for (let i = 1; i < count - 1; i++) {
    const next = label(points[Math.round((i * (points.length - 1)) / (count - 1))])
    if (next.at - out[out.length - 1].at >= room && end.at - next.at >= room) out.push(next)
  }
  return [...out, end]
}
