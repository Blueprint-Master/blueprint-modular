import React, { useEffect, useState, useCallback } from 'react'
import { BpmI18nProvider } from '@blueprint-modular/core'
import { NodeRenderer } from './NodeRenderer'
import { TextsProvider, textsFor, type Locale } from './locale'

interface Node {
  type: string
  props: Record<string, unknown>
}

export default function App() {
  const [nodes, setNodes] = useState<Node[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [appTitle, setAppTitle] = useState('BPM App')
  const [locale, setLocale] = useState<Locale>('fr')
  const t = textsFor(locale)

  const fetchNodes = useCallback(async () => {
    try {
      const res = await fetch('/api/nodes')
      const data = await res.json().catch(() => ({}))
      if (data.locale) setLocale(data.locale)
      // The server says what the script did wrong: show that, not a status code.
      if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`)
      setNodes(data.nodes || [])
      if (data.title) setAppTitle(data.title)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNodes()
    // Poll toutes les 500ms pour la réactivité
    const interval = setInterval(fetchNodes, 500)
    return () => clearInterval(interval)
  }, [fetchNodes])

  useEffect(() => {
    document.title = appTitle
    document.documentElement.lang = locale
  }, [appTitle, locale])

  const handleAction = useCallback(async (action: string, payload: unknown) => {
    await fetch('/api/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    })
    fetchNodes()
  }, [fetchNodes])

  // Grouper les métriques consécutives en une seule ligne
  const displayNodes = React.useMemo(() => {
    const out: Node[] = []
    let i = 0
    while (i < nodes.length) {
      if (nodes[i].type === 'metric') {
        const metrics: Node[] = []
        while (i < nodes.length && nodes[i].type === 'metric') {
          metrics.push(nodes[i])
          i++
        }
        out.push({ type: 'metrics_row', props: { metrics } })
      } else {
        out.push(nodes[i])
        i++
      }
    }
    return out
  }, [nodes])

  if (loading) return (
    <div className="bpm-loading">
      <div className="bpm-spinner" />
    </div>
  )

  if (error) return (
    <div className="bpm-error">
      <h2>{t.error}</h2>
      <pre>{error}</pre>
    </div>
  )

  return (
    <BpmI18nProvider locale={locale}><TextsProvider value={t}>
    <div className="bpm-runtime">
      <header className="bpm-runtime-header">
        <span className="bpm-runtime-logo">⚡ BPM</span>
        <span className="bpm-runtime-title">{appTitle}</span>
        <button
          className="bpm-runtime-theme-toggle"
          aria-label={t.theme}
          title={t.theme}
          onClick={() => {
            const html = document.documentElement
            html.setAttribute('data-theme',
              html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
            )
          }}
        >
          🌓
        </button>
      </header>
      <main className="bpm-runtime-main">
        {displayNodes.map((node, i) => (
          <NodeRenderer key={i} node={node} onAction={handleAction} />
        ))}
      </main>
    </div>
    </TextsProvider></BpmI18nProvider>
  )
}
