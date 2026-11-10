import { useEffect, useState } from 'react'
import type { RunConfig } from './InputPage'

const steps = ['Preparing input', 'Preparing structures', 'Running AI prediction', 'Building affinity map']

export function ProgressPage({ config, onComplete }: { config: RunConfig; onComplete: () => void }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let cancelled = false
    let timer = 0
    const tick = () => {
      if (cancelled) return
      setProgress(current => {
        const next = Math.min(100, current + (current < 70 ? 4 : 2))
        if (next >= 100) window.setTimeout(() => { if (!cancelled) onComplete() }, 280)
        return next
      })
      if (!cancelled && progress < 100) timer = window.setTimeout(tick, 180)
    }
    timer = window.setTimeout(tick, 180)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [onComplete, progress])

  const stepIndex = Math.min(steps.length - 1, Math.floor(progress / 25))
  return <div className="flow-shell">
    <header className="flow-header"><div className="flow-brand"><img src="/favicon.svg" alt="DeepPLCS"/><strong>DeepPLCS</strong><small>Screening Console</small></div><span className="flow-step">STEP 2 / 3</span></header>
    <main className="flow-main flow-progress-main">
      <section className="flow-progress-card">
        <span className="flow-eyebrow">PREDICTION IN PROGRESS</span><h1>Building your affinity map</h1><p>{config.cids.length} compounds × {config.pdbIds.length} structures · {config.cids.length * config.pdbIds.length} prediction pairs</p>
        <div className="flow-progress-value"><strong>{progress}%</strong><span>{steps[stepIndex]}</span></div>
        <div className="flow-progress-track"><i style={{ width: `${progress}%` }}/></div>
        <div className="flow-step-list">{steps.map((step, index) => <div key={step} className={index < stepIndex ? 'done' : index === stepIndex ? 'active' : ''}><span>{index < stepIndex ? '✓' : index + 1}</span>{step}</div>)}</div>
        <div className="flow-input-summary"><span>CID <b>{config.cids.join(', ')}</b></span><span>PDB <b>{config.pdbIds.join(', ')}</b></span></div>
        <small className="flow-demo-note">Progress preview · AI service connection will be added next.</small>
      </section>
    </main>
  </div>
}
