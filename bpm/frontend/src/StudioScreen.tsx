import { useEffect, useState } from 'react'

type Frame = { title: string; html: string; samples: string[]; defaults: boolean }
type Item = { name: string; sampleOnly: boolean; defaults: string[] }

// App polls /api/nodes. Keep the iframe and its user state until the plan changes.
export function StudioScreen({ raw }: { raw: string }) {
  const [frame, setFrame] = useState<Frame | string | null>(null)
  useEffect(() => {
    let current = true
    setFrame(null)
    async function render() {
      const url = '/assets/studio.mjs'
      const { compile } = await import(/* @vite-ignore */ url)
      if (!current) return
      const plan = JSON.parse(raw)
      const items: Item[] = compile(plan, 'check').items
      setFrame({
        title: plan.title,
        html: compile(plan, 'html'),
        samples: items.filter(item => item.sampleOnly).map(item => item.name),
        defaults: items.some(item => item.defaults.length > 0),
      })
    }
    render().catch(error => {
      if (current) setFrame(String(error instanceof Error ? error.message : error))
    })
    return () => { current = false }
  }, [raw])
  if (typeof frame === 'string') return <p className="bpm-studio-note bpm-studio-alert" role="alert">Plan Studio refusé. {frame}</p>
  if (!frame) return <p role="status">Préparation de l’écran…</p>
  return <section style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
    {(frame.defaults || frame.samples.length > 0) && <div className="bpm-studio-note">
      {frame.defaults && <p>Les champs omis utilisent les exemples de Studio.</p>}
      {frame.samples.length > 0 && <p>Démonstration locale sans service connecté · {frame.samples.join(', ')}</p>}
    </div>}
    <iframe title={frame.title} srcDoc={frame.html} sandbox="allow-scripts"
      style={{ width: '100%', height: '75vh', border: 0, display: 'block' }} />
  </section>
}
