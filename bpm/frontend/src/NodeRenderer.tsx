import { StudioScreen } from './StudioScreen'
import React from 'react'
import { bpm, SkeletonLayout, type SkeletonAssembly } from '@blueprint-modular/core'

/**
 * Table de rendu du core : chaque clé est un type de nœud (camelCase, ex. liveGauge,
 * statusTracker, approvalFlow…) et chaque valeur monte le vrai composant React du
 * paquet @blueprint-modular/core. Permet au runtime `bpm run` d'afficher l'intégralité
 * du catalogue sans recoder chaque composant ici.
 */
function componentFor(type: string) {
  if (!Object.prototype.hasOwnProperty.call(bpm, type)) return null
  const candidate = Reflect.get(bpm, type)
  return typeof candidate === 'function' ? candidate : null
}

interface Node {
  type: string
  props: Record<string, unknown>
}

interface Props {
  node: Node
  onAction: (action: string, payload: unknown) => void
}

export function NodeRenderer({ node, onAction }: Props) {
  const { type, props } = node

  switch (type) {
    case 'studio_screen':
      return <StudioScreen raw={String(props.plan)} />

    case 'skeleton_dashboard':
    case 'skeleton_list':
    case 'skeleton_article':
    case 'skeleton_form':
    case 'skeleton_detail':
    case 'skeleton_chart':
      return <SkeletonLayout assembly={type.slice('skeleton_'.length) as SkeletonAssembly} {...props} />

    case 'title':
      return React.createElement(
        `h${props.level || 1}`,
        { className: `bpm-title-level-${props.level || 1}` },
        String(props.text)
      )

    case 'write':
      return <div style={{ whiteSpace: 'pre-wrap' }}>{String(props.text)}</div>

    case 'markdown':
      return bpm.markdown({ text: String(props.text) })

    case 'header':
      return <h2 className="bpm-title-level-2">{String(props.text)}</h2>

    case 'subheader':
      return <h3 className="bpm-title-level-3">{String(props.text)}</h3>

    case 'caption':
      return <p style={{ color: 'var(--bpm-text-secondary)', fontSize: '0.875rem' }}>{String(props.text)}</p>

    case 'metrics_row': {
      const metrics = (props.metrics as Node[]) || []
      return (
        <div className="bpm-metrics-row">
          {metrics.map((m, i) => (
            <NodeRenderer key={i} node={m} onAction={onAction} />
          ))}
        </div>
      )
    }

    case 'metric': {
      if (props.context != null || Array.isArray(props.value)) {
        const Metric = componentFor('metric')!
        return (
          <>
            {Metric(props.context != null ? props : { ...props, currency: '' })}
            {props.unavailable === 'delta' && <small role="status">Variation indisponible</small>}
          </>
        )
      }
      const unavailable = props.unavailable === 'value'
      const delta = unavailable ? null : props.delta
      const numeric = typeof delta === 'number' && Number.isFinite(delta)
      const tone = numeric && delta !== 0 ? (delta > 0 ? 'positive' : 'negative') : ''
      return (
        <div className="bpm-metric-card" data-judgment={unavailable ? "abstain" : undefined}>
          <div className="bpm-metric-label">{String(props.label)}</div>
          <div className="bpm-metric-value">{String(props.value)}</div>
          {unavailable && <small role="status">Valeur indisponible</small>}
          {props.unavailable === 'delta' && <small role="status">Variation indisponible</small>}
          {(numeric || typeof delta === 'string') && (
            <div className={`bpm-metric-delta ${tone}`}>
              {numeric ? (delta === 0 ? '0' : (delta > 0 ? '▲ ' : '▼ ') + Math.abs(delta).toLocaleString()) : delta}
            </div>
          )}
        </div>
      )
    }

    case 'table': {
      const rows = (props.rows as Record<string, unknown>[]) || []
      if (!rows.length) return <div className="bpm-empty">Aucune donnée</div>
      const cols = Object.keys(rows[0])
      return (
        <div className="bpm-table-wrapper">
          <div className="bpm-table-container">
            <table className="bpm-table bpm-table-striped bpm-table-hover">
              <thead>
                <tr>
                  {cols.map(c => <th key={c} className="bpm-table-th">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {cols.map(c => <td key={c}>{String(row[c] ?? '')}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    }

    case 'button':
      return (
        <button
          className="btn-primary"
          onClick={() => onAction('button_click', { key: props.key })}
        >
          {String(props.label)}
        </button>
      )

    case 'panel':
      return (
        <div className={`bpm-panel bpm-panel-${props.variant || 'info'}`}>
          <div className="font-semibold">{String(props.title)}</div>
          {Boolean(props.body) && <div>{String(props.body)}</div>}
        </div>
      )

    case 'divider':
      return (
        <div className="bpm-divider-wrap">
          <span className="bpm-divider-line" />
          {Boolean(props.label) && <span className="bpm-divider-label">{String(props.label)}</span>}
          <span className="bpm-divider-line" />
        </div>
      )

    case 'input':
      return (
        <div className="bpm-input-wrap">
          {Boolean(props.label) && <label className="bpm-input-label">{String(props.label)}</label>}
          <input
            className="bpm-input"
            type={String(props.type || 'text')}
            placeholder={String(props.placeholder || '')}
            defaultValue={String(props.value || '')}
            onChange={e => onAction('input_change', { key: props.key, value: e.target.value })}
          />
        </div>
      )

    case 'toggle':
      return (
        <label className="bpm-toggle-wrap">
          <span>{String(props.label)}</span>
          <input
            type="checkbox"
            defaultChecked={Boolean(props.value)}
            onChange={e => onAction('toggle_change', { key: props.key, value: e.target.checked })}
          />
        </label>
      )

    case 'ai_response':
      return (
        <div className="bpm-ai-response">
          <div className="bpm-ai-response-label">⚡ Réponse IA</div>
          <div className="bpm-ai-response-content">{String(props.content)}</div>
        </div>
      )

    default: {
      // Délégation au catalogue @blueprint-modular/core : monte le vrai composant
      // (liveGauge, statusTracker, progress, badge, approvalFlow, activityFeed,
      // anomalyAlert, charts…) avec les props du nœud. C'est ce qui rend la promesse
      // « le code Python que vous lisez est le code qui tourne » vraie jusque dans bpm run.
      const Component = componentFor(type)
      if (Component) {
        return <>{Component(props)}</>
      }
      return <div style={{ color: 'var(--bpm-text-secondary)', fontSize: '0.8rem' }}>[{type}]</div>
    }
  }
}
