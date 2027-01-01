import React from 'react'
import { bpm, interpret, type InterpretContext } from '@blueprint-modular/core'
import { useTexts } from './locale'
import { pointLabels, valueLabels, type Point } from './chartLabels'

const HEIGHT = 240

/** Core's curve at its real size on screen, with the values and dates a reader needs. */
export function LabelledLineChart({ data, context }: { data: Point[]; context?: InterpretContext }) {
  const { tag } = useTexts()
  const plot = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const box = plot.current
    if (!box) return
    const measure = () => setWidth(Math.floor(box.clientWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  if (data.every(({ y }) => y === null)) return <div>{bpm.lineChart({ data, context })}</div>

  // Core leaves the reference out of the drawing when it cannot judge the series.
  const judged = context && interpret(
    data.map(({ x, y }) => ({ t: typeof x === 'number' ? x : Date.parse(x), v: y ?? NaN })), context,
  ).level.status !== 'abstain'
  const values = valueLabels(data, HEIGHT, judged ? context.reference : undefined, tag)
  const points = width ? pointLabels(data, width, tag) : []

  return (
    <div className="bpm-runtime-chart">
      <div className="bpm-runtime-chart-values" style={{ height: HEIGHT }} aria-hidden="true">
        {values.map(({ at, text }) => <span key={at} style={{ top: at - HEIGHT / 2 }}>{text}</span>)}
      </div>
      <div ref={plot} className="bpm-runtime-chart-plot">
        {width > 0 && bpm.lineChart({ data, context, width, height: HEIGHT })}
        <div className="bpm-runtime-chart-points" aria-hidden="true">
          {points.map(({ at, text }, i) => (
            <span key={at} style={points.length > 1 && i === points.length - 1 ? { right: 0 }
              : points.length > 1 && i === 0 ? { left: 0 }
              : { left: at, transform: 'translateX(-50%)' }}>{text}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
