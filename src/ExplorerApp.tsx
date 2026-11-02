import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { MolstarViewer, type PocketSpec } from './components/MolstarViewer'

type IconName = 'grid' | 'flask' | 'chart' | 'settings' | 'search' | 'bell' | 'chevron' | 'close' | 'check' | 'sliders' | 'layers' | 'download' | 'external' | 'plus' | 'info'

const demoSource = { name: 'result_best_pose.pdb', url: '/demo/result_best_pose.pdb' }

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    flask: <><path d="M9 3h6M10 3v6l-5.1 8.4A2.4 2.4 0 0 0 6.9 21h10.2a2.4 2.4 0 0 0 2-3.6L14 9V3"/><path d="M7.5 15h9"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.1h-2.5V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.6-1H6v-2.5h.4A1.7 1.7 0 0 0 8 10a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.1h2.5V5a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1V14h-.1a1.7 1.7 0 0 0-1.5 1Z"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.5 4.5"/></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    sliders: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="18" r="2"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16"/></>,
    external: <><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  }
  return <svg {...common} aria-hidden="true">{paths[name]}</svg>
}

const kinases = [
  ['EGFR', 'P00533'], ['ALK', 'P04424'], ['VEGFR2', 'P35968'], ['PDGFRB', 'P09619'], ['Src', 'P12931'],
  ['Abl1', 'P00519'], ['MET', 'P08581'], ['RET', 'P07949'], ['FGFR1', 'P11362'], ['KIT', 'P10721'],
]
const compounds = [
  { id: '2241', values: [-6.1, -6.4, -5.4, -6.8, -5.2, -5.8, -5.1, -5.6, -6.0, -4.9] }, { id: '2242', values: [-7.2, -7.0, -6.5, -7.1, -6.3, -6.7, -6.2, -6.5, -6.8, -5.8] }, { id: '2243', values: [-6.8, -7.7, -6.2, -6.6, -6.0, -6.2, -5.9, -6.3, -6.7, -5.6] }, { id: '2244', values: [-8.42, -7.0, -6.1, -7.4, -6.2, -6.8, -6.0, -6.5, -7.1, -6.0] }, { id: '2245', values: [-7.0, -6.8, -7.4, -7.0, -6.6, -7.0, -6.2, -6.5, -6.3, -6.1] }, { id: '2246', values: [-5.8, -6.0, -5.9, -6.1, -7.2, -6.0, -5.8, -6.6, -5.9, -5.6] }, { id: '2247', values: [-6.4, -6.1, -6.3, -6.0, -6.2, -7.3, -6.5, -6.0, -6.1, -5.5] }, { id: '2248', values: [-6.1, -6.5, -6.9, -6.5, -5.8, -6.2, -7.0, -6.1, -6.7, -5.9] }, { id: '2249', values: [-5.9, -6.2, -6.1, -6.4, -6.0, -6.3, -6.2, -7.1, -6.2, -5.7] }, { id: '2250', values: [-6.3, -6.0, -6.4, -6.2, -6.1, -6.4, -6.3, -6.0, -7.0, -6.2] }, { id: '2251', values: [-5.7, -5.8, -6.0, -5.9, -6.3, -5.6, -6.1, -5.9, -6.4, -7.2] },
]
const pocketData = [{ name: 'Pocket A', tone: 'cyan', compounds: '2 compounds', value: '-8.42', desc: 'Primary binding site' }, { name: 'Pocket B', tone: 'blue', compounds: '1 compound', value: '-7.68', desc: 'Secondary site' }, { name: 'Pocket C', tone: 'violet', compounds: '1 compound', value: '-6.91', desc: 'Allosteric site' }]
const pocketScores: Record<string, Record<string, number>> = {
  '2244': { A: -8.42, B: -7.68, C: -6.91 },
  '3672': { A: -8.01, B: -7.22, C: -6.44 },
  '2245': { A: -7.62, B: -6.95, C: -6.18 },
}
type SortKey = 'cid' | 'best' | 'target'
const columnBest = kinases.map((_, index) => Math.min(...compounds.map(compound => compound.values[index])))
const bestPair = compounds.flatMap(compound => compound.values.map((value, index) => ({ id: compound.id, target: kinases[index][0], value }))).reduce((best, item) => item.value < best.value ? item : best)
function cx(...names: (string | false | undefined)[]) { return names.filter(Boolean).join(' ') }
// Sequential scale over -4.5 … -8.5 kcal/mol; text flips to white once the fill gets dark.
function heatStyle(value: number) { const strength = Math.max(0, Math.min(1, (Math.abs(value) - 4.5) / 4)) ** 1.5; return { backgroundColor: `hsl(${222 + strength * 6} ${45 + strength * 40}% ${97 - strength * 55}%)`, color: strength > .55 ? '#fff' : '#2a3a5c' } }

function Molecule({ color = '#20a9ed', small = false }: { color?: string; small?: boolean }) {
  return <svg className={small ? 'molecule molecule-small' : 'molecule'} viewBox="0 0 170 88" aria-label="compound structure"><g stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M26 48 45 22l34 3 17 29-19 25-35-4Z"/><path d="m79 25 30-14 25 19-13 30-25-6"/><path d="m45 22 4-15m30 18 13 18m-43 7 31 9m23-41 19 12m-8 24 18 14"/></g><g fill={color} stroke="#fff" strokeWidth="2"><circle cx="26" cy="48" r="6"/><circle cx="45" cy="22" r="6"/><circle cx="79" cy="25" r="6"/><circle cx="96" cy="54" r="6"/><circle cx="77" cy="79" r="6"/><circle cx="42" cy="75" r="6"/><circle cx="109" cy="11" r="6"/><circle cx="134" cy="30" r="6"/><circle cx="121" cy="60" r="6"/></g><g fill="#ff5364"><circle cx="49" cy="7" r="4"/><circle cx="143" cy="44" r="4"/></g></svg>
}

// Pocket A is the docked-ligand site; B and C are demo surface patches picked by residue number.
const scenePockets: PocketSpec[] = [
  { key: 'A', label: 'Pocket A', tone: 'cyan', color: 0x0aa6e2 },
  { key: 'B', label: 'Pocket B', tone: 'gray', residues: [39, 40, 41] },
  { key: 'C', label: 'Pocket C', tone: 'violet', color: 0x8a2cf2, residues: [153] },
]

function ProteinScene({ pocket }: { pocket: string }) {
  const [error, setError] = useState('')
  const onLoaded = useCallback(() => setError(''), [])
  const onError = useCallback((message: string) => setError(message), [])
  return <div className="molstar-stage"><MolstarViewer source={demoSource} onLoaded={onLoaded} onError={onError} pockets={scenePockets} activePocket={pocket} />{error && <div className="molstar-error">Mol*를 초기화하지 못했습니다: {error}</div>}</div>
}

function CheckBox({ checked, color = 'blue', onClick }: { checked: boolean; color?: string; onClick?: () => void }) { return <button type="button" aria-label={checked ? 'Selected' : 'Not selected'} onClick={onClick} className={`check-box ${checked ? `checked ${color}` : ''}`}><Icon name="check" size={16}/></button> }

function App() {
  const [activeKinase, setActiveKinase] = useState('EGFR'); const [activePocket, setActivePocket] = useState('A'); const [selected, setSelected] = useState(['2244', '3672']); const [showExplorer, setShowExplorer] = useState(false); const [showPockets, setShowPockets] = useState(true)
  const [detailTarget, setDetailTarget] = useState<{ kind: 'compound' | 'pocket'; id: string; pocket: string } | null>(null)
  const [query, setQuery] = useState(''); const [sortBy, setSortBy] = useState<SortKey>('cid'); const [threshold, setThreshold] = useState(-7); const [dimWeak, setDimWeak] = useState(false); const [hover, setHover] = useState<{ row: string; col: number } | null>(null)
  const currentColumn = kinases.findIndex(([name]) => name === activeKinase); const selectedCount = selected.length
  const detailScore = detailTarget ? detailTarget.kind === 'compound' ? pocketScores[detailTarget.id]?.[detailTarget.pocket] ?? -7 : Number(pocketData.find(item => item.name.endsWith(detailTarget.pocket))?.value ?? -7) : null
  const rows = useMemo(() => { const term = query.trim().replace(/^cid\s*/i, ''); return compounds.filter(compound => compound.id.includes(term)).sort((a, b) => sortBy === 'cid' ? a.id.localeCompare(b.id) : sortBy === 'best' ? Math.min(...a.values) - Math.min(...b.values) : a.values[currentColumn] - b.values[currentColumn]) }, [query, sortBy, currentColumn])
  const hits = compounds.reduce((count, compound) => count + compound.values.filter(value => value <= threshold).length, 0)
  function exportCsv() {
    const lines = [['CID', ...kinases.map(([name, code]) => `${name} (${code})`)], ...rows.map(compound => [compound.id, ...compound.values.map(value => value.toFixed(2))])].map(line => line.join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([lines], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'binding-affinity-map.csv'; link.click(); URL.revokeObjectURL(url)
  }
  function toggleCompound(id: string) { setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id].slice(-3)) }
  return <div className="console">
    <header className="console-bar"><div className="console-brand"><span className="brand-glyph">DP</span><strong>DeepPLCS</strong><span className="brand-sub">Docking Console</span></div><div className="console-context"><span className="context-label">Campaign</span><strong>EGFR Series 04</strong><span className="run-status"><i/>Running</span></div></header>
    <main className="console-main">
      <div className="page-bar"><div><span className="page-eyebrow">Screening overview<i/>EGFR Series 04</span><h1>Binding Affinity Map</h1><p>{compounds.length} compounds × {kinases.length} kinase targets · predicted docking score (kcal/mol) · lower is stronger</p></div><div className="page-actions"><button className="btn-outline" onClick={exportCsv}><Icon name="download" size={15}/>Export CSV</button><button className="btn-primary" disabled={!selected.length} onClick={() => setShowExplorer(true)}><Icon name="external" size={15}/>Open explorer<span className="btn-count">{selected.length}</span></button></div></div>
      <section className="stat-grid"><div className="stat-card"><span className="stat-icon blue"><Icon name="flask" size={18}/></span><div><span>Compounds</span><strong>{compounds.length}</strong><small>screened in this campaign</small></div></div><div className="stat-card"><span className="stat-icon violet"><Icon name="layers" size={18}/></span><div><span>Targets</span><strong>{kinases.length}</strong><small>kinase panel</small></div></div><div className="stat-card"><span className="stat-icon teal"><Icon name="check" size={18}/></span><div><span>Hits</span><strong>{hits}<em>/ {compounds.length * kinases.length}</em></strong><small>pairs at ≤ {threshold.toFixed(1)} kcal/mol</small></div></div><div className="stat-card is-hero"><span className="stat-icon"><Icon name="chart" size={18}/></span><div><span>Best pair</span><strong>{bestPair.value.toFixed(2)}<em>kcal/mol</em></strong><small>CID {bestPair.id} · {bestPair.target}</small></div></div></section>
      <section className="matrix-panel">
        <div className="matrix-head"><div><h2>Compound × Target matrix</h2><p>Click a target to set it for the explorer · click a cell to add that compound</p></div><div className="scale" aria-label="Color scale"><span>Weaker</span><i/><span>Stronger</span></div></div>
        <div className="matrix-toolbar"><label className="search-field"><Icon name="search" size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search CID" aria-label="Search compound CID"/></label><div className="seg" role="group" aria-label="Sort rows"><span>Sort</span>{([['cid', 'CID'], ['best', 'Best score'], ['target', activeKinase]] as [SortKey, string][]).map(([key, label]) => <button key={key} className={sortBy === key ? 'active' : ''} onClick={() => setSortBy(key)}>{label}</button>)}</div><label className="field">Hit threshold<select value={threshold} onChange={event => setThreshold(Number(event.target.value))}>{[-6.5, -7, -7.5, -8].map(value => <option key={value} value={value}>≤ {value.toFixed(1)}</option>)}</select></label><label className="toggle-field"><input type="checkbox" checked={dimWeak} onChange={event => setDimWeak(event.target.checked)}/>Dim non-hits</label></div>
        <div className="matrix-scroll"><table className="matrix"><thead><tr><th className="col-compound">Compound</th>{kinases.map(([name, code], index) => <th key={name} className={cx(index === currentColumn && 'is-target', hover?.col === index && 'is-hover')} onClick={() => setActiveKinase(name)} title={`Set ${name} as explorer target`}><span>{name}</span><small>{code}</small></th>)}<th className="col-best">Row best</th></tr></thead>
          <tbody onMouseLeave={() => setHover(null)}>{rows.map(compound => { const isSelected = selected.includes(compound.id); const rowBest = Math.min(...compound.values); return <tr key={compound.id} className={cx(isSelected && 'is-selected', hover?.row === compound.id && 'is-hover')}><th><label className="row-label"><input type="checkbox" checked={isSelected} onChange={() => toggleCompound(compound.id)}/><span>CID {compound.id}</span></label></th>{compound.values.map((value, index) => <td key={index}><button className={cx('cell', value === columnBest[index] && 'is-col-best', dimWeak && value > threshold && 'is-dim', isSelected && index === currentColumn && 'is-focus')} style={heatStyle(value)} onMouseEnter={() => setHover({ row: compound.id, col: index })} onClick={() => { setActiveKinase(kinases[index][0]); if (!isSelected) toggleCompound(compound.id) }} title={`CID ${compound.id} · ${kinases[index][0]} · ${value.toFixed(2)} kcal/mol`}>{value.toFixed(2)}</button></td>)}<td className="col-best"><b>{rowBest.toFixed(2)}</b><small>{kinases[compound.values.indexOf(rowBest)][0]}</small></td></tr> })}{!rows.length && <tr><td colSpan={kinases.length + 2} className="matrix-empty">No compounds match “{query}”.</td></tr>}</tbody>
          <tfoot><tr><th>Target best</th>{columnBest.map((value, index) => <td key={index} className={index === currentColumn ? 'is-target' : ''}>{value.toFixed(2)}</td>)}<td/></tr></tfoot></table></div>
        <div className="selection-bar"><span className="sel-label">Selected <b>{selected.length}</b>/3</span><div className="sel-chips">{selected.map(id => <span key={id} className="sel-chip">CID {id}<button aria-label={`Remove CID ${id}`} onClick={() => toggleCompound(id)}><Icon name="close" size={12}/></button></span>)}{!selected.length && <em>Select up to 3 compounds to compare in the explorer.</em>}</div>{selected.length > 0 && <button className="link-btn" onClick={() => setSelected([])}>Clear</button>}<span className="sel-target">Explorer target <b>{activeKinase}</b></span></div>
      </section>
    </main>
    {showExplorer && <div className="explorer-backdrop" onClick={event => { if (event.target === event.currentTarget) setShowExplorer(false) }}>
      <section className="explorer-modal" role="dialog" aria-label="Docking structure explorer">
        <div className="explorer-top">
          <div><span className="eyebrow blue-text">STRUCTURE EXPLORER</span><h2>Docking Structure Explorer</h2></div>
          <div className="explorer-actions">
            <div className="segmented">{['EGFR', 'ALK'].map(name => <button key={name} className={activeKinase === name ? 'active' : ''} onClick={() => setActiveKinase(name)}>{name}</button>)}</div>
            <button className="compare-button" onClick={() => setSelected(compounds.map(c => c.id).slice(0, selectedCount === 3 ? 2 : 3))}><Icon name="grid" size={17}/>Compare all structures</button>
            <button className="close-button" onClick={() => setShowExplorer(false)}><Icon name="close" size={25}/></button>
          </div>
        </div>
        <div className="selected-chips">
          {selected.map((id, index) => <div className={cx('compound-chip', index === 1 && 'orange')} key={id}><CheckBox checked color={index === 1 ? 'orange' : 'cyan'} onClick={() => toggleCompound(id)}/><span>CID {id}</span><button onClick={() => toggleCompound(id)}><Icon name="close" size={15}/></button></div>)}
          <button className="chip-add" onClick={() => setSelected(current => current.length >= 3 ? current : [...current, compounds.find(c => !current.includes(c.id))?.id ?? '2245'])}><Icon name="plus" size={15}/> Add compound</button>
        </div>

        <div className="explorer-grid explorer-grid-layout">
          <div className="scene-column">
            <div className="scene-toolbar"><span className="scene-status"><i/>2 structures overlaid</span><div><button><Icon name="layers" size={16}/>Surface</button><button><Icon name="sliders" size={16}/>View</button></div></div>
            <div className="scene-frame"><ProteinScene pocket={activePocket}/><div className="scene-caption">Independent docking results overlaid for comparison</div></div>
          </div>

          <aside className="explorer-matrix">
            <div className="explorer-matrix-title"><h3>Compound × Pocket <span>(kcal/mol)</span></h3></div>
            <div className="explorer-matrix-table">
              <div className="explorer-matrix-head"><span>COMPOUND</span>{pocketData.map(item => <span key={item.name} className={item.tone}>{item.name}</span>)}</div>
              {selected.map((id, index) => <div className="explorer-matrix-row" key={id}>
                <div className="explorer-matrix-label"><CheckBox checked color={index === 1 ? 'orange' : 'cyan'} onClick={() => toggleCompound(id)}/><span>CID {id}</span></div>
                {pocketData.map(item => {
                  const pocketId = item.name.slice(-1)
                  const score = pocketScores[id]?.[pocketId] ?? -7
                  return <button type="button" key={item.name} className={cx('explorer-matrix-cell', item.tone, activePocket === pocketId && selected[0] === id && 'is-selected')} onClick={() => { setActivePocket(pocketId); if (!selected.includes(id)) toggleCompound(id) }}>{score.toFixed(2)}</button>
                })}
              </div>)}
            </div>
          </aside>
        </div>

        <div className="explorer-bottom-layout">
          <section className="results-panel">
            <div className="results-modern-heading"><div><span className="eyebrow blue-text">DOCKING RESULTS</span><h3>Compound–Pocket results</h3></div><span>{selected.length} selected</span></div>
            <div className="result-modern-grid">
              {selected.map((id, index) => {
                const score = pocketScores[id]?.A ?? compounds.find(c => c.id === id)?.values[currentColumn] ?? -8.42
                return <article className={cx('result-modern-card', index === 1 && 'orange')} key={id}>
                  <div className="result-modern-head">
                    <CheckBox checked color={index === 1 ? 'orange' : 'cyan'} onClick={() => toggleCompound(id)}/>
                    <div className="result-modern-identity"><strong>CID {id}</strong><span className={cx('result-pocket-pill', index === 1 && 'orange')}><i/>Pocket A</span></div>
                    <button type="button" className="details-button" onClick={() => setDetailTarget({ kind: 'compound', id, pocket: 'A' })}><Icon name="info" size={15}/>Details</button>
                  </div>
                  <div className="result-modern-main">
                    <div className={cx('result-molecule-tile', index === 1 && 'orange-tint')}><Molecule color={index === 1 ? '#ff772a' : '#0ea9e7'} small/></div>
                    <div className="result-affinity"><span>BINDING AFFINITY</span><strong>{score.toFixed(2)} <small>kcal/mol</small></strong><i><b style={{ width: Math.min(92, Math.max(36, Math.abs(score) * 9)) + '%' }}/></i></div>
                  </div>
                  <button type="button" className={cx('result-pose-row', index === 1 && 'orange-tint')} onClick={() => setActivePocket('A')}><b>1</b><span><strong>Pose 1</strong><small>Pocket A</small></span><em>{score.toFixed(2)}</em><Icon name="chevron" size={15}/></button>
                </article>
              })}
            </div>
          </section>

          <section className="pockets-panel">
            <div className="pockets-modern-heading"><div><span className="eyebrow blue-text">POCKET LIBRARY</span><h3>Binding Pockets</h3></div><button type="button" className={cx('pockets-visibility', showPockets && 'on')} onClick={() => setShowPockets(value => !value)}>{showPockets ? '3 visible' : 'Hidden'}</button></div>
            <div className="pocket-modern-grid">
              {pocketData.map(item => {
                const pocketId = item.name.slice(-1)
                return <article key={item.name} className={cx('pocket-modern-card', item.tone, activePocket === pocketId && 'is-selected')} onClick={() => setActivePocket(pocketId)} tabIndex={0} role="button">
                  <span className="pocket-modern-top"><CheckBox checked={showPockets && activePocket === pocketId} color={item.tone === 'violet' ? 'violet' : item.tone === 'blue' ? 'blue' : 'cyan'}/><span className={cx('pocket-modern-thumb', item.tone)}><i/><i/><i/></span></span>
                  <strong>{item.name}</strong><small>{item.compounds}</small><b>Best&nbsp; {item.value} <em>kcal/mol</em></b><button type="button" className="pocket-details-button" onClick={event => { event.stopPropagation(); setDetailTarget({ kind: 'pocket', id: pocketId, pocket: pocketId }) }}><Icon name="info" size={14}/>Details</button>
                </article>
              })}
            </div>
          </section>
        </div>

        {detailTarget && <section className="detail-drawer" aria-live="polite">
          <span className="detail-drawer-handle" />
          <div className="detail-drawer-heading">
            <div><span className="eyebrow blue-text">{detailTarget.kind === 'compound' ? 'DOCKING DETAIL' : 'POCKET DETAIL'}</span><h3>{detailTarget.kind === 'compound' ? `CID ${detailTarget.id} · Pocket ${detailTarget.pocket}` : `Pocket ${detailTarget.pocket}`}</h3></div>
            <button type="button" className="detail-drawer-close" onClick={() => setDetailTarget(null)}><Icon name="close" size={18}/></button>
          </div>
          <div className="detail-drawer-content">
            {detailTarget.kind === 'compound'
              ? <div className={cx('detail-drawer-ligand', detailTarget.id === '3672' && 'orange-tint')}><Molecule color={detailTarget.id === '3672' ? '#ff772a' : '#0ea9e7'} small/></div>
              : <span className={cx('detail-drawer-pocket-thumb', detailTarget.pocket === 'B' && 'blue', detailTarget.pocket === 'C' && 'violet')}><i/><i/><i/></span>}
            <div className="detail-drawer-metrics">
              {detailTarget.kind === 'compound'
                ? <><span><small>Protein</small><b>{activeKinase}</b></span><span><small>Affinity</small><b>{(detailScore ?? -7).toFixed(2)} kcal/mol</b></span><span><small>Pose</small><b>1</b></span><span><small>RMSD</small><b>1.00 Å</b></span><span><small>H-bonds</small><b>3</b></span><span><small>Hydrophobic</small><b>7</b></span></>
                : <><span><small>Contents</small><b>{pocketData.find(item => item.name.endsWith(detailTarget.pocket))?.compounds ?? '1 compound'}</b></span><span><small>Best affinity</small><b>{(detailScore ?? -7).toFixed(2)} kcal/mol</b></span><span><small>Site type</small><b>{detailTarget.pocket === 'A' ? 'Primary binding site' : detailTarget.pocket === 'C' ? 'Allosteric site' : 'Secondary site'}</b></span></>}
            </div>
            <button type="button" className="detail-focus-button" onClick={() => setActivePocket(detailTarget.pocket)}><Icon name="layers" size={15}/>{detailTarget.kind === 'compound' ? 'Focus pose' : 'Focus pocket'}</button>
            <button type="button" className="detail-close-button" onClick={() => setDetailTarget(null)}>Close</button>
          </div>
        </section>}

        <footer className="explorer-footer"><span><Icon name="info" size={15}/> Scores are predicted docking affinities. Lower values indicate stronger binding.</span><span>Last updated 4 minutes ago</span></footer>
      </section>
    </div>}
  </div>
}

export default App
