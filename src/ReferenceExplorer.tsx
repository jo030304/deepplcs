import { useCallback, useMemo, useState } from 'react'
import { MolstarViewer } from './components/MolstarViewer'

const source = { name: 'result_best_pose.pdb', url: '/demo/result_best_pose.pdb' }
const compounds = [
  { id: '2244', color: 'cyan', values: { A: -8.42, B: -7.68, C: -6.91 } },
  { id: '3672', color: 'orange', values: { A: -8.01, B: -7.22, C: -6.44 } },
]
const pockets = [
  { id: 'A', name: 'Pocket A', color: 'cyan', count: '2 compounds', value: '-8.42', description: 'Primary binding site' },
  { id: 'B', name: 'Pocket B', color: 'slate', count: '1 compound', value: '-7.68', description: 'Secondary site' },
  { id: 'C', name: 'Pocket C', color: 'violet', count: '1 compound', value: '-6.91', description: 'Allosteric site' },
]

function Icon({ name }: { name: 'close' | 'grid' | 'chevron' | 'check' | 'sliders' | 'layers' | 'external' | 'info' }) {
  const paths = {
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    sliders: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="11" cy="18" r="2" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  }
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Check({ checked, tone = 'blue' }: { checked: boolean; tone?: string }) {
  return <span className={`ref-check ${checked ? `is-checked ${tone}` : ''}`}><Icon name="check" /></span>
}

function Molecule({ color = '#18b6e6' }: { color?: string }) {
  return <svg className="ref-molecule" viewBox="0 0 170 88" aria-hidden="true"><g stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M26 48 45 22l34 3 17 29-19 25-35-4Z" /><path d="m79 25 30-14 25 19-13 30-25-6" /><path d="m45 22 4-15m30 18 13 18m-43 7 31 9m23-41 19 12m-8 24 18 14" /></g><g fill={color} stroke="#fff" strokeWidth="2"><circle cx="26" cy="48" r="6" /><circle cx="45" cy="22" r="6" /><circle cx="79" cy="25" r="6" /><circle cx="96" cy="54" r="6" /><circle cx="77" cy="79" r="6" /><circle cx="42" cy="75" r="6" /><circle cx="109" cy="11" r="6" /><circle cx="134" cy="30" r="6" /><circle cx="121" cy="60" r="6" /></g><g fill="#ff5364"><circle cx="49" cy="7" r="4" /><circle cx="143" cy="44" r="4" /></g></svg>
}

export function ReferenceExplorer() {
  const [activePocket, setActivePocket] = useState('A')
  const [activeCompound, setActiveCompound] = useState('2244')
  const [showPockets, setShowPockets] = useState(true)
  const [tab, setTab] = useState('EGFR')
  const selected = useMemo(() => compounds.find(item => item.id === activeCompound) ?? compounds[0], [activeCompound])
  const onLoaded = useCallback(() => undefined, [])
  const onError = useCallback(() => undefined, [])

  return <div className="reference-explorer-backdrop"><section className="reference-explorer" aria-label="Docking Structure Explorer"><header className="reference-header"><div><span className="reference-eyebrow">STRUCTURE EXPLORER</span><h1>Docking Structure Explorer</h1></div><div className="reference-header-actions"><div className="reference-tabs">{['EGFR', 'ALK'].map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div><button className="reference-compare"><Icon name="grid" />Compare all structures</button><button className="reference-close" aria-label="Close"><Icon name="close" /></button></div></header>
    <div className="reference-chips"><span className="reference-chip cyan"><Check checked tone="cyan" />CID 2244 <button aria-label="Remove CID 2244"><Icon name="close" /></button></span><span className="reference-chip orange"><Check checked tone="orange" />CID 3672 <button aria-label="Remove CID 3672"><Icon name="close" /></button></span></div>
    <div className="reference-main"><div className="reference-visual-column"><div className="reference-visual-toolbar"><span><i />2 structures overlaid</span><div><button><Icon name="layers" />Surface</button><button><Icon name="sliders" />View</button></div></div><div className="reference-scene"><MolstarViewer source={source} onLoaded={onLoaded} onError={onError} surfaceInitiallyVisible /><div className="reference-pocket-overlay" aria-hidden="true"><span className={`ref-glow ref-glow-a ${activePocket === 'A' ? 'active' : ''}`} /><span className={`ref-glow ref-glow-c ${activePocket === 'C' ? 'active' : ''}`} /><span className={`ref-label ref-label-a ${activePocket === 'A' ? 'active' : ''}`}>Pocket A</span><span className="ref-label ref-label-b">Pocket B</span><span className={`ref-label ref-label-c ${activePocket === 'C' ? 'active' : ''}`}>Pocket C</span><div className="ref-overlay-ligand ref-overlay-ligand-a"><Molecule color="#18c6ed" /></div><div className="ref-overlay-ligand ref-overlay-ligand-c"><Molecule color="#ff7b22" /></div></div><span className="reference-caption">Independent docking results overlaid for comparison</span></div></div>
      <aside className="reference-matrix"><div className="reference-section-heading"><div><span className="reference-eyebrow">BINDING AFFINITY</span><h2>Compound × Pocket</h2><p>Docking score matrix</p></div><span className="matrix-legend"><i />stronger</span></div><div className="matrix-wrap"><table><thead><tr><th>COMPOUND</th>{pockets.map(item => <th key={item.id}>{item.name}<small>{item.id}</small></th>)}</tr></thead><tbody>{compounds.map(compound => <tr key={compound.id}><th><button onClick={() => setActiveCompound(compound.id)} className={activeCompound === compound.id ? 'selected' : ''}><span className={`matrix-dot ${compound.color}`} />CID {compound.id}</button></th>{pockets.map(item => <td key={item.id}><button className={`matrix-cell ${activeCompound === compound.id && activePocket === item.id ? 'selected' : ''}`} onClick={() => { setActiveCompound(compound.id); setActivePocket(item.id) }} style={{ '--cell-strength': Math.min(1, Math.max(0, (Math.abs(compound.values[item.id as keyof typeof compound.values]) - 6) / 3)) } as React.CSSProperties}>{compound.values[item.id as keyof typeof compound.values].toFixed(2)}</button></td>)}</tr>)}</tbody></table></div><div className="matrix-scale"><span>WEAKER</span><i /><span>STRONGER</span></div><div className="matrix-note"><Icon name="info" />Click a cell to focus the corresponding pocket and pose.</div></aside></div>
    <div className="reference-bottom"><section className="reference-results"><div className="reference-section-heading inline"><div><span className="reference-eyebrow">DOCKING RESULTS</span><h2>Compound–Pocket Results</h2></div><span>3 poses</span></div><div className="reference-result-cards">{[{ compound: '2244', pocket: 'A', score: '-8.42', color: 'cyan' }, { compound: '3672', pocket: 'A', score: '-8.01', color: 'orange' }, { compound: '2244', pocket: 'C', score: '-6.91', color: 'violet' }].map((item, index) => <button key={`${item.compound}-${item.pocket}`} className={`reference-result-card ${item.color} ${activeCompound === item.compound && activePocket === item.pocket ? 'selected' : ''}`} onClick={() => { setActiveCompound(item.compound); setActivePocket(item.pocket) }}><span className="result-card-top"><Check checked={index < 2} tone={item.color} /><span className={`result-pocket-tag ${item.color}`}>Pocket {item.pocket}</span></span><Molecule color={item.color === 'orange' ? '#ff7b22' : item.color === 'violet' ? '#8b35e8' : '#16b7e8'} /><span className="result-card-meta"><strong>CID {item.compound}</strong><b>{item.score} <small>kcal/mol</small></b></span><span className="result-pose">Pose {index + 1} · {item.score}<Icon name="chevron" /></span></button>)}</div></section>
      <section className="reference-pockets"><div className="reference-section-heading inline"><div><span className="reference-eyebrow">POCKET LIBRARY</span><h2>Binding Pockets</h2></div><button className={`reference-toggle ${showPockets ? 'on' : ''}`} onClick={() => setShowPockets(value => !value)}><i /></button></div><div className="reference-pocket-list">{pockets.map(item => <button key={item.id} className={`reference-pocket-card ${item.color} ${activePocket === item.id ? 'selected' : ''}`} onClick={() => setActivePocket(item.id)}><Check checked={showPockets && activePocket === item.id} tone={item.color} /><span className={`reference-pocket-thumb ${item.color}`} /><span className="reference-pocket-copy"><strong>{item.name}</strong><small>{item.count} · {item.description}</small><b>Best&nbsp; {item.value} <em>kcal/mol</em></b></span><Icon name="chevron" /></button>)}</div></section>
      <section className="reference-selected"><div className="reference-section-heading inline"><div><span className="reference-eyebrow">CURRENT SELECTION</span><h2>Selected Compound</h2></div><span className="selected-status">LIVE</span></div><div className="reference-selected-body"><div className="reference-selected-molecule"><Molecule color={selected.color === 'orange' ? '#ff7b22' : '#13b6e8'} /></div><div className="reference-selected-copy"><strong>CID {selected.id}</strong><span>{tab}</span><dl><dt>Affinity</dt><dd>{selected.values[activePocket as keyof typeof selected.values].toFixed(2)} kcal/mol</dd><dt>Pocket</dt><dd>{activePocket}</dd><dt>RMSD</dt><dd>1.00 Å</dd><dt>H-bonds</dt><dd>3</dd></dl></div></div><button className="reference-analysis-button">Open full analysis <Icon name="external" /></button></section></div>
    <footer className="reference-footer"><span><Icon name="info" />Lower values indicate stronger binding affinity.</span><span>Docking pose: result_best_pose.pdb</span></footer></section></div>
}
