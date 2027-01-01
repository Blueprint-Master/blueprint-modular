import { StudioScreen } from './StudioScreen'
import { LabelledLineChart } from './LabelledLineChart'
import React from 'react'
import { formatNumber, tableColumns, useTexts } from './locale'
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

/** Python keeps these names in lower case; the component is the same. */
const FIELDS: Record<string, string> = {
  textarea: 'textarea', checkbox: 'checkbox', radiogroup: 'radioGroup',
  slider: 'slider', dateinput: 'dateInput', colorpicker: 'colorPicker',
}

/** Calendar day as the user sees it. toISOString would shift it by the time zone. */
function civilDate(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

/** Shows the choice at once, then hands it to the Python script. */
function Field({ type, props, onAction }: { type: string; props: Record<string, unknown>; onAction: Props['onAction'] }) {
  const [value, setValue] = React.useState(props.value)
  const Component = componentFor(FIELDS[type])
  if (!Component) return null
  const { key, value: _initial, ...rest } = props
  const options = Array.isArray(rest.options)
    ? { options: rest.options.map(o => (o !== null && typeof o === 'object' ? o : { value: String(o), label: String(o) })) }
    : {}
  return <>{Component({
    ...rest,
    ...options,
    [type === 'checkbox' ? 'checked' : 'value']: value,
    onChange: (next: unknown) => {
      const sent = next instanceof Date ? civilDate(next) : next
      setValue(sent)
      onAction('field_change', { type, key, value: sent })
    },
  })}</>
}

export function NodeRenderer({ node, onAction }: Props) {
  const { type, props } = node
  const t = useTexts()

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
            {Metric({ ...props, valueLocale: t.tag, ...(props.context != null ? {} : { currency: '' }) })}
            {props.unavailable === 'delta' && <small role="status">{t.deltaUnavailable}</small>}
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
          <div className="bpm-metric-value">{typeof props.value === 'number' ? formatNumber(props.value, t.tag) : String(props.value)}</div>
          {unavailable && <small role="status">{t.valueUnavailable}</small>}
          {props.unavailable === 'delta' && <small role="status">{t.deltaUnavailable}</small>}
          {(numeric || typeof delta === 'string') && (
            <div className={`bpm-metric-delta ${tone}`}>
              {numeric ? (delta === 0 ? '0' : (delta > 0 ? '▲ ' : '▼ ') + formatNumber(Math.abs(delta), t.tag)) : delta}
            </div>
          )}
        </div>
      )
    }

    case 'table': {
      const rows = (props.rows as Record<string, unknown>[]) || []
      if (!rows.length) return <div className="bpm-empty">{t.empty}</div>
      const cols = tableColumns(rows, t.tag)
      return (
        <div className="bpm-table-wrapper">
          <div className="bpm-table-container">
            <table className="bpm-table bpm-table-striped bpm-table-hover">
              <thead>
                <tr>
                  {cols.map(c => <th key={c.key} className={`bpm-table-th${c.numeric ? ' bpm-table-number' : ''}`}>{c.key}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {cols.map(c => <td key={c.key} className={c.numeric ? 'bpm-table-number' : undefined}>{c.cell(row[c.key])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    }

    case 'lineChart':
      return <LabelledLineChart {...(props as unknown as React.ComponentProps<typeof LabelledLineChart>)} />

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
        <div key={String(props.key)} className="bpm-input-wrap">
          {Boolean(props.label) && <label className="bpm-input-label">{String(props.label)}</label>}
          <input
            className="bpm-input"
            type={String(props.type || 'text')}
            placeholder={String(props.placeholder || '')}
            defaultValue={String(props.value ?? '')}
            disabled={Boolean(props.disabled)}
            onChange={e => onAction('input_change', { key: props.key, value: e.target.value })}
          />
        </div>
      )

    case 'toggle':
      return (
        <label key={String(props.key)} className="bpm-toggle-wrap">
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
          <div className="bpm-ai-response-label">⚡ {t.aiResponse}</div>
          <div className="bpm-ai-response-content">{String(props.content)}</div>
        </div>
      )

    case 'textarea':
    case 'checkbox':
    case 'radiogroup':
    case 'slider':
    case 'dateinput':
    case 'colorpicker':
      return <Field key={String(props.key)} type={type} props={props} onAction={onAction} />

    case 'code':
      return bpm.codeBlock({ code: String(props.code), language: String(props.language ?? 'python') })

    case 'emptystate':
      return bpm.emptyState({
        title: String(props.title ?? ''),
        description: props.description ? String(props.description) : undefined,
        action: props.action_label ? String(props.action_label) : undefined,
      })

    case 'stepper':
      return <>{componentFor('stepper')?.({
        steps: (props.steps as unknown[]).map(s => (s !== null && typeof s === 'object' ? s : { label: String(s) })),
        currentStep: props.current_step,
      })}</>

    case 'page_config':
      return null

    default: {
      // Délégation au catalogue @blueprint-modular/core : monte le vrai composant
      // (liveGauge, statusTracker, progress, badge, approvalFlow, activityFeed,
      // anomalyAlert, charts…) avec les props du nœud. C'est ce qui rend la promesse
      // « le code Python que vous lisez est le code qui tourne » vraie jusque dans bpm run.
      const Component = componentFor(type)
      if (Component) {
        // A block around it: a badge or a chip keeps its own width in the column.
        return <div>{Component(props)}</div>
      }
      return <div style={{ color: 'var(--bpm-text-secondary)', fontSize: '0.8rem' }}>[{type}]</div>
    }
  }
}
