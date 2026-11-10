import { useMemo, useState } from 'react'

export type RunConfig = { cids: string[]; pdbIds: string[] }

function parseItems(value: string) {
  return Array.from(new Set(value.split(/[\s,;]+/).map(item => item.trim()).filter(Boolean)))
}

export function InputPage({ onSubmit }: { onSubmit: (config: RunConfig) => void }) {
  const [cidText, setCidText] = useState('')
  const [pdbText, setPdbText] = useState('')
  const [error, setError] = useState('')
  const cids = useMemo(() => parseItems(cidText), [cidText])
  const pdbIds = useMemo(() => parseItems(pdbText), [pdbText])

  function submit() {
    if (!cids.length || !pdbIds.length) {
      setError('CID와 PDB ID를 각각 하나 이상 입력해 주세요.')
      return
    }
    setError('')
    onSubmit({ cids, pdbIds })
  }

  return <div className="flow-shell">
    <header className="flow-header"><div className="flow-brand"><img src="/favicon.svg" alt="DeepPLCS"/><strong>DeepPLCS</strong><small>Screening Console</small></div><span className="flow-step">STEP 1 / 3</span></header>
    <main className="flow-main flow-input-main">
      <div className="flow-intro"><span className="flow-eyebrow">NEW PREDICTION RUN</span><h1>Start a prediction</h1><p>Enter compounds and protein structures to build a binding affinity map.</p></div>
      <section className="flow-form-card">
        <label className="flow-field"><span>CID</span><small>Separate multiple values with commas or spaces.</small><textarea value={cidText} onChange={event => setCidText(event.target.value)} placeholder="2244, 3672, 2245" rows={4}/>{cids.length > 0 && <em>{cids.length} compounds ready</em>}</label>
        <label className="flow-field"><span>PDB ID</span><small>Enter one or more protein structure IDs.</small><textarea value={pdbText} onChange={event => setPdbText(event.target.value)} placeholder="1M17, 2ITZ, 3W2Q" rows={4}/>{pdbIds.length > 0 && <em>{pdbIds.length} structures ready</em>}</label>
        <div className="flow-run-summary"><span>Prediction pairs</span><strong>{cids.length * pdbIds.length || 0}</strong><small>{cids.length || 0} CID × {pdbIds.length || 0} PDB</small></div>
        {error && <p className="flow-error" role="alert">{error}</p>}
        <button type="button" className="flow-primary-button" onClick={submit}>Run prediction <span>→</span></button>
      </section>
    </main>
  </div>
}
