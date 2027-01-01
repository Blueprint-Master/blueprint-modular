import { createContext, useContext } from 'react'

export type Locale = 'fr' | 'en'

const TEXTS = {
  fr: {
    tag: 'fr-FR',
    error: 'Erreur',
    empty: 'Aucune donnée',
    valueUnavailable: 'Valeur indisponible',
    deltaUnavailable: 'Variation indisponible',
    aiResponse: 'Réponse IA',
    theme: 'Changer de thème',
    planRefused: 'Plan Studio refusé.',
    planLoading: 'Préparation de l’écran…',
    planDefaults: 'Les champs omis utilisent les exemples de Studio.',
    planSamples: 'Démonstration locale sans service connecté',
  },
  en: {
    tag: 'en-US',
    error: 'Error',
    empty: 'No data',
    valueUnavailable: 'Value unavailable',
    deltaUnavailable: 'Change unavailable',
    aiResponse: 'AI response',
    theme: 'Switch theme',
    planRefused: 'Studio plan rejected.',
    planLoading: 'Preparing the screen…',
    planDefaults: 'Omitted fields use the Studio examples.',
    planSamples: 'Local demo, no service connected',
  },
}

export type Texts = (typeof TEXTS)['fr']
export const textsFor = (locale: Locale): Texts => TEXTS[locale]

const Context = createContext<Texts>(TEXTS.fr)
export const TextsProvider = Context.Provider
export const useTexts = () => useContext(Context)

/** A year keeps its four digits; 48200 reads 48 200. */
const isLong = (value: unknown) => typeof value === 'number' && Math.abs(value) >= 10000

/** Every digit the script sent, in the separators of the page. */
export function formatNumber(value: number, tag: string, group = isLong(value)): string {
  const plain = String(value)
  if (!/^-?\d+(\.\d+)?$/.test(plain)) return value.toLocaleString(tag, { maximumFractionDigits: 20, useGrouping: group })
  const [whole, fraction] = plain.split('.')
  const sign = whole.startsWith('-') ? '-' : ''
  const head = sign + BigInt(whole.replace('-', '')).toLocaleString(tag, { useGrouping: group })
  const comma = (0.5).toLocaleString(tag).charAt(1)
  return fraction ? head + comma + fraction : head
}

/** order_id, zipCode, ref: these digits name something, they do not count. */
const NAMES = /(^|[^a-z])(id|code|zip|ref|siren|siret|phone|tel)([^a-z]|$)/
const isName = (column: string) => NAMES.test(column.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase())

export interface Column { key: string; numeric: boolean; cell: (value: unknown) => string }

/** One way of writing per column, so that its numbers stay comparable. */
export function tableColumns(rows: Record<string, unknown>[], tag: string): Column[] {
  return Object.keys(rows[0] ?? {}).map(key => {
    const values = rows.map(row => row[key]).filter(value => value != null)
    const numeric = !isName(key) && values.length > 0 && values.every(value => typeof value === 'number')
    const group = values.some(isLong)
    return {
      key,
      numeric,
      cell: value => (typeof value === 'number' && !isName(key) ? formatNumber(value, tag, group) : String(value ?? '')),
    }
  })
}
