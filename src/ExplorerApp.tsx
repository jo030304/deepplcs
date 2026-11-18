import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { DockingVisualizer } from './visualizers/docking/DockingVisualizer'
import type { ShowcaseStyle } from './components/MolstarViewer'
import { getPocketPalette } from './data/pocketPalette'

type IconName = 'grid' | 'flask' | 'chart' | 'settings' | 'search' | 'bell' | 'chevron' | 'close' | 'check' | 'sliders' | 'layers' | 'download' | 'external' | 'plus' | 'info'

const structureSources: Record<string, { name: string; url: string }> = {
  EGFR: { name: 'egfr_1m17.pdbqt', url: '/structures/egfr_1m17.pdbqt' },
  ALK: { name: 'alk_2xp2.pdbqt', url: '/structures/alk_2xp2.pdbqt' },
  VEGFR2: { name: 'vegfr2_3vhe.pdbqt', url: '/structures/vegfr2_3vhe.pdbqt' },
  PDGFRB: { name: 'pdgfrb_3mjg.pdbqt', url: '/structures/pdgfrb_3mjg.pdbqt' },
  Src: { name: 'src_2src.pdbqt', url: '/structures/src_2src.pdbqt' },
  Abl1: { name: 'abl1_2hyy.pdbqt', url: '/structures/abl1_2hyy.pdbqt' },
  MET: { name: 'met_3vw8.pdbqt', url: '/structures/met_3vw8.pdbqt' },
  RET: { name: 'ret_6nja.pdbqt', url: '/structures/ret_6nja.pdbqt' },
  FGFR1: { name: 'fgfr1_3ky2.pdbqt', url: '/structures/fgfr1_3ky2.pdbqt' },
  KIT: { name: 'kit_8s14.pdbqt', url: '/structures/kit_8s14.pdbqt' },
}
const fallbackStructureSource = structureSources.EGFR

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
const pocketData = [
  { name: 'Pocket A', tone: 'cyan', compounds: '2 compounds', value: '-8.42', desc: 'Primary binding site' },
  { name: 'Pocket B', tone: 'blue', compounds: '2 compounds', value: '-7.68', desc: 'Secondary binding site' },
  { name: 'Pocket C', tone: 'violet', compounds: '3 compounds', value: '-6.91', desc: 'Allosteric site' },
  { name: 'Pocket D', tone: 'cyan', compounds: '2 compounds', value: '-6.74', desc: 'Secondary binding site' },
  { name: 'Pocket E', tone: 'blue', compounds: '2 compounds', value: '-6.58', desc: 'Surface groove' },
  { name: 'Pocket F', tone: 'violet', compounds: '1 compound', value: '-6.34', desc: 'Cryptic site' },
  { name: 'Pocket G', tone: 'cyan', compounds: '1 compound', value: '-6.12', desc: 'Secondary binding site' },
  { name: 'Pocket H', tone: 'blue', compounds: '1 compound', value: '-5.96', desc: 'Shallow site' },
  { name: 'Pocket I', tone: 'violet', compounds: '1 compound', value: '-5.81', desc: 'Allosteric site' },
  { name: 'Pocket J', tone: 'cyan', compounds: '1 compound', value: '-5.67', desc: 'Terminal site' },
]
const pocketOrder = pocketData.map(item => item.name.slice(-1))
const pocketMeta: Record<string, { volume: number; residues: number[] }> = {
  A: { volume: 412.8, residues: [43, 64, 68, 29, 72] },
  B: { volume: 286.4, residues: [39, 40, 41, 88] },
  C: { volume: 198.7, residues: [153, 156, 160] },
  D: { volume: 174.2, residues: [102, 105, 109] },
  E: { volume: 161.9, residues: [118, 121, 124] },
  F: { volume: 149.6, residues: [177, 181, 184] },
  G: { volume: 137.4, residues: [204, 208, 211] },
  H: { volume: 126.8, residues: [232, 235, 239] },
  I: { volume: 114.5, residues: [262, 266, 269] },
  J: { volume: 103.7, residues: [291, 294, 298] },
}
const ligandMeta: Record<string, { name: string; volume: number; surfaceArea: number; polarSurfaceArea: number }> = {
  '2244': { name: 'CID 2244', volume: 328.4, surfaceArea: 462.1, polarSurfaceArea: 84.2 },
  '3672': { name: 'CID 3672', volume: 301.7, surfaceArea: 438.6, polarSurfaceArea: 71.5 },
  '2245': { name: 'CID 2245', volume: 276.3, surfaceArea: 401.8, polarSurfaceArea: 65.9 },
}
const matchedResidues: Record<string, Record<string, number[]>> = {
  '2244': { A: [43, 64, 68, 29], B: [39], C: [153, 156] },
  '3672': { A: [43, 68, 72], B: [40, 41, 88], C: [160] },
  '2245': { A: [64, 68], B: [39, 88], C: [153] },
}
const predictionCandidates = compounds.map(compound => compound.id)
const predictionValueOrder = [6, 22, 4, 19, 0, 1, 2, 18, 30, 9, 12, 29, 20, 5, 11, 31, 16, 28, 14, 26, 13, 3, 24, 15, 10, 25, 21, 27, 23, 17, 8, 32, 7]
function dpspStyle(value: number) {
  if (value === 0) return { backgroundColor: '#fff', color: '#65708a' }
  const strength = Math.min(1, Math.abs(value))
  return { backgroundColor: value >= 0 ? `hsl(4 78% ${96 - strength * 47}%)` : `hsl(214 78% ${96 - strength * 34}%)`, color: strength > .55 ? '#fff' : value >= 0 ? '#a23a32' : '#2256a7' }
}
type PocketCandidate = { rank: number; pocket: string; confidence: number }
const pocketCandidates: Record<string, PocketCandidate[]> = {
  '2244': [{ rank: 1, pocket: 'A', confidence: .92 }, { rank: 2, pocket: 'C', confidence: .71 }, { rank: 3, pocket: 'B', confidence: .54 }, { rank: 4, pocket: 'A', confidence: .46 }, { rank: 5, pocket: 'C', confidence: .31 }],
  '3672': [{ rank: 1, pocket: 'A', confidence: .87 }, { rank: 2, pocket: 'B', confidence: .68 }, { rank: 3, pocket: 'C', confidence: .57 }, { rank: 4, pocket: 'A', confidence: .44 }, { rank: 5, pocket: 'B', confidence: .29 }],
  '2245': [{ rank: 1, pocket: 'A', confidence: .79 }, { rank: 2, pocket: 'B', confidence: .63 }, { rank: 3, pocket: 'C', confidence: .49 }, { rank: 4, pocket: 'A', confidence: .38 }, { rank: 5, pocket: 'C', confidence: .24 }],
}
function generatedPocketCandidates(id: string): PocketCandidate[] {
  const seed = [...id].reduce((hash, char) => (hash * 33 + char.charCodeAt(0)) >>> 0, 11)
  const top = .66 + (seed % 23) / 100
  return pocketOrder.map((pocket, index) => ({
    rank: index + 1,
    pocket,
    confidence: Number(Math.max(.18, top - index * .055 + ((seed >> (index % 8)) % 5) / 100).toFixed(2)),
  }))
}
function candidatesFor(id: string) {
  const explicit = pocketCandidates[id] ?? []
  const generated = generatedPocketCandidates(id)
  const explicitPockets = new Set(explicit.map(candidate => candidate.pocket))
  const list = [...explicit, ...generated.filter(candidate => !explicitPockets.has(candidate.pocket))]
  return [...list]
    .sort((a, b) => pocketOrder.indexOf(a.pocket) - pocketOrder.indexOf(b.pocket) || a.rank - b.rank)
    .map((candidate, index) => ({ ...candidate, rank: index + 1 }))
}
function bestAiConfidenceForPocket(pocket: string) {
  const values = compounds.flatMap(compound => candidatesFor(compound.id).filter(candidate => candidate.pocket === pocket).map(candidate => candidate.confidence))
  return Math.max(...values, 0)
}
type MatrixSortTarget = { axis: 'target'; index: number } | { axis: 'compound'; id: string }
type MatrixSort = MatrixSortTarget
const columnBest = kinases.map((_, index) => Math.min(...compounds.map(compound => compound.values[index])))
const bestPair = compounds.flatMap(compound => compound.values.map((value, index) => ({ id: compound.id, target: kinases[index][0], value }))).reduce((best, item) => item.value < best.value ? item : best)
function cx(...names: (string | false | undefined)[]) { return names.filter(Boolean).join(' ') }
// Sequential scale over -4.5 … -8.5 kcal/mol; text flips to white once the fill gets dark.
function heatStyle(value: number) { const strength = Math.max(0, Math.min(1, (Math.abs(value) - 4.5) / 4)) ** 1.5; return { backgroundColor: `hsl(${222 + strength * 6} ${45 + strength * 40}% ${97 - strength * 55}%)`, color: strength > .55 ? '#fff' : '#2a3a5c' } }

function Molecule({ color = '#20a9ed', small = false }: { color?: string; small?: boolean }) {
  return <svg className={small ? 'molecule molecule-small' : 'molecule'} viewBox="0 0 170 88" aria-label="compound structure"><g stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M26 48 45 22l34 3 17 29-19 25-35-4Z"/><path d="m79 25 30-14 25 19-13 30-25-6"/><path d="m45 22 4-15m30 18 13 18m-43 7 31 9m23-41 19 12m-8 24 18 14"/></g><g fill={color} stroke="#fff" strokeWidth="2"><circle cx="26" cy="48" r="6"/><circle cx="45" cy="22" r="6"/><circle cx="79" cy="25" r="6"/><circle cx="96" cy="54" r="6"/><circle cx="77" cy="79" r="6"/><circle cx="42" cy="75" r="6"/><circle cx="109" cy="11" r="6"/><circle cx="134" cy="30" r="6"/><circle cx="121" cy="60" r="6"/></g><g fill="#ff5364"><circle cx="49" cy="7" r="4"/><circle cx="143" cy="44" r="4"/></g></svg>
}

const ProteinScene = memo(function ProteinScene({ protein = 'EGFR', pocket, surfaceResolution = .7, showcaseStyle = 'cartoon', onLoaded }: { protein?: string; pocket: string; surfaceResolution?: number; showcaseStyle?: ShowcaseStyle; onLoaded?: () => void }) {
  const [error, setError] = useState('')
  const handleLoaded = useCallback(() => { setError(''); onLoaded?.() }, [onLoaded])
  const onError = useCallback((message: string) => setError(message), [])
  const viewer = <DockingVisualizer source={structureSources[protein] ?? fallbackStructureSource} protein={protein} activePocket={pocket} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle} onLoaded={handleLoaded} onError={onError} />
  return <div className="molstar-stage">{viewer}<span className="scene-caption" style={{ '--tone': getPocketPalette(pocket).hex } as CSSProperties}>{protein} structure · Pocket {pocket}</span>{error && <div className="molstar-error">Mol*를 초기화하지 못했습니다: {error}</div>}</div>
})

type CompareTarget = { name: string; code: string; pocket: string }
const CompareStructure = memo(function CompareStructure({ target, surfaceResolution, showcaseStyle, onLoaded, isDragging, isDragOver, onDragStart, onDragOver, onDrop, onDragEnd }: { target: CompareTarget; surfaceResolution: number; showcaseStyle: ShowcaseStyle; onLoaded: (key: string) => void; isDragging: boolean; isDragOver: boolean; onDragStart: (key: string) => void; onDragOver: (event: React.DragEvent<HTMLElement>, key: string) => void; onDrop: (event: React.DragEvent<HTMLElement>, key: string) => void; onDragEnd: () => void }) {
  const key = `${target.name}-${target.code}`
  const handleLoaded = useCallback(() => onLoaded(key), [key, onLoaded])
  function handleDragStart(event: React.DragEvent<HTMLDivElement>) {
    const card = event.currentTarget.closest<HTMLElement>('.compare-card')
    if (card) {
      const bounds = card.getBoundingClientRect()
      event.dataTransfer.setDragImage(card, event.clientX - bounds.left, event.clientY - bounds.top)
    }
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', key)
    onDragStart(key)
  }
  return <article data-compare-key={key} className={cx('compare-card', isDragging && 'is-dragging', isDragOver && 'is-drag-over')} onDragOver={event => onDragOver(event, key)} onDrop={event => onDrop(event, key)}><div className="compare-card-header" draggable title="Drag to reposition" onDragStart={handleDragStart} onDragEnd={onDragEnd}><div><strong>{target.name}</strong><small>{target.code}</small></div><span>Pocket {target.pocket}</span></div><div className="compare-card-scene"><ProteinScene protein={target.name} pocket={target.pocket} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle} onLoaded={handleLoaded}/></div></article>
})

function CompareModal({ targets, surfaceResolution, showcaseStyle, onClose }: { targets: CompareTarget[]; surfaceResolution: number; showcaseStyle: ShowcaseStyle; onClose: () => void }) {
  const [orderedTargets, setOrderedTargets] = useState(targets)
  const [loadedKeys, setLoadedKeys] = useState<string[]>([])
  const [dragKey, setDragKey] = useState('')
  const [dragOverKey, setDragOverKey] = useState('')
  const viewportRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const reorderRects = useRef(new Map<string, DOMRect>())
  const autoScrollFrame = useRef<number | null>(null)
  const autoScrollDirection = useRef(0)
  const loadedCount = loadedKeys.length
  const isComplete = loadedCount === targets.length
  const visibleTargets = orderedTargets.slice(0, Math.min(orderedTargets.length, loadedCount + 1))
  const markLoaded = useCallback((key: string) => setLoadedKeys(current => current.includes(key) ? current : [...current, key]), [])
  useLayoutEffect(() => {
    const previous = reorderRects.current
    if (!previous.size) return
    const next = gridRef.current
    if (!next) return
    for (const card of next.querySelectorAll<HTMLElement>('[data-compare-key]')) {
      const key = card.dataset.compareKey
      const before = key ? previous.get(key) : undefined
      if (!before) continue
      const after = card.getBoundingClientRect()
      const scale = after.width / card.offsetWidth || 1
      const x = (before.left - after.left) / scale
      const y = (before.top - after.top) / scale
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue
      card.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0, 0)' }], { duration: 360, easing: 'cubic-bezier(.2,.75,.25,1)' })
    }
    reorderRects.current = new Map()
  }, [visibleTargets])
  const stopAutoScroll = useCallback(() => {
    autoScrollDirection.current = 0
    if (autoScrollFrame.current !== null) {
      cancelAnimationFrame(autoScrollFrame.current)
      autoScrollFrame.current = null
    }
  }, [])
  const handleViewportDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!dragKey) return
    const viewport = viewportRef.current
    if (!viewport) return
    const bounds = viewport.getBoundingClientRect()
    const edgeSize = Math.min(120, bounds.width * .2)
    const direction = event.clientX <= bounds.left + edgeSize ? -1 : event.clientX >= bounds.right - edgeSize ? 1 : 0
    if (!direction) {
      stopAutoScroll()
      return
    }
    autoScrollDirection.current = direction
    if (autoScrollFrame.current !== null) return
    const scroll = () => {
      const current = viewportRef.current
      const currentDirection = autoScrollDirection.current
      if (!current || !currentDirection) {
        autoScrollFrame.current = null
        return
      }
      current.scrollLeft += currentDirection * 14
      autoScrollFrame.current = requestAnimationFrame(scroll)
    }
    autoScrollFrame.current = requestAnimationFrame(scroll)
  }, [dragKey, stopAutoScroll])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { stopAutoScroll(); document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = previousOverflow }
  }, [onClose, stopAutoScroll])
  function moveTarget(targetKey: string) {
    if (!dragKey || dragKey === targetKey) return
    const grid = gridRef.current
    setOrderedTargets(current => {
      const from = current.findIndex(target => `${target.name}-${target.code}` === dragKey)
      const to = current.findIndex(target => `${target.name}-${target.code}` === targetKey)
      if (from < 0 || to < 0) return current
      if (grid) reorderRects.current = new Map([...grid.querySelectorAll<HTMLElement>('[data-compare-key]')].flatMap(card => { const key = card.dataset.compareKey; return key ? [[key, card.getBoundingClientRect()] as const] : [] }))
      const next = [...current]
      ;[next[from], next[to]] = [next[to], next[from]]
      return next
    })
  }
  function handleDragOver(event: React.DragEvent<HTMLElement>, key: string) {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dragKey !== key) setDragOverKey(key)
  }
  function handleDrop(event: React.DragEvent<HTMLElement>, key: string) {
    event.preventDefault()
    moveTarget(key)
    stopAutoScroll()
    setDragKey('')
    setDragOverKey('')
  }
  return <div className="compare-backdrop" role="dialog" aria-modal="true" aria-label="Compare structures">
    <section className="compare-modal">
      <header className="compare-modal-header"><div><span className="eyebrow blue-text">STRUCTURE COMPARISON</span><h2>Compare structures</h2><p>{targets.length} selected targets · Each target's selected pocket highlighted</p></div><button type="button" className="detail-drawer-close" onClick={onClose} aria-label="Close comparison"><Icon name="close" size={20}/></button></header>
      <div className="compare-viewport" ref={viewportRef} onDragOver={handleViewportDragOver}>
        <div className="compare-grid" ref={gridRef}>{visibleTargets.map(target => { const key = `${target.name}-${target.code}`; return <CompareStructure key={key} target={target} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle} onLoaded={markLoaded} isDragging={dragKey === key} isDragOver={dragOverKey === key} onDragStart={setDragKey} onDragOver={handleDragOver} onDrop={handleDrop} onDragEnd={() => { stopAutoScroll(); setDragKey(''); setDragOverKey('') }}/> })}</div>
      </div>
      {!isComplete && <div className="compare-loading-overlay"><div className="compare-loading-card"><span className="eyebrow blue-text">PREPARING STRUCTURES</span><strong>{loadedCount} / {targets.length}</strong><p>Visualizers are loading one at a time.</p><div className="compare-progress-track"><i style={{ width: `${targets.length ? loadedCount / targets.length * 100 : 0}%` }}/></div><small>{targets[loadedCount]?.name ?? 'Finalizing comparison'} loading</small></div></div>}
      <footer className="compare-modal-footer"><span>{isComplete ? 'Scroll horizontally to compare all selected structures' : `${loadedCount} / ${targets.length} structures loaded`}</span><button type="button" onClick={onClose}>Close</button></footer>
    </section>
  </div>
}

type ChoiceOption = { value: number; badge: string; title: string; meta: string }
function ResultSelect({ label, value, options, onChange }: { label: string; value: number; options: ChoiceOption[]; onChange: (value: number) => void }) {
  const [open, setOpen] = useState(false); const [dropUp, setDropUp] = useState(false); const [active, setActive] = useState(value); const root = useRef<HTMLDivElement>(null)
  const current = options.find(option => option.value === value) ?? options[0]
  useEffect(() => { if (!open) return; const close = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }; document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close) }, [open])
  function toggle() { if (!open && root.current) { const rect = root.current.getBoundingClientRect(); const bounds = root.current.closest('.results-panel')?.getBoundingClientRect(); setDropUp((bounds?.bottom ?? window.innerHeight) - rect.bottom < options.length * 40 + 16) } setActive(value); setOpen(!open) }
  function choose(next: number) { onChange(next); setOpen(false) }
  function onKeyDown(event: React.KeyboardEvent) {
    const index = options.findIndex(option => option.value === active)
    if (event.key === 'Escape') setOpen(false)
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (!open) { toggle(); return } const step = event.key === 'ArrowDown' ? 1 : -1; setActive(options[(index + step + options.length) % options.length].value) }
    else if ((event.key === 'Enter' || event.key === ' ') && open) { event.preventDefault(); choose(active) }
  }
  return <div className={cx('result-choice', open && 'is-open', dropUp && 'drop-up')} ref={root}>
    <span>{label}</span>
    <button type="button" className="result-choice-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={toggle} onKeyDown={onKeyDown}><b>{current.badge}</b><em>{current.title}</em><small>{current.meta}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    {open && <ul className="result-choice-menu" role="listbox">{options.map(option => <li key={option.value} role="option" aria-selected={option.value === value} className={cx(option.value === value && 'is-current', option.value === active && 'is-active')} onPointerEnter={() => setActive(option.value)} onClick={() => choose(option.value)}><b>{option.badge}</b><em>{option.title}</em><small>{option.meta}</small>{option.value === value && <Icon name="check" size={13}/>}</li>)}</ul>}
  </div>
}

function CheckBox({ checked, color = 'blue', onClick }: { checked: boolean; color?: string; onClick?: () => void }) { return <button type="button" aria-label={checked ? 'Selected' : 'Not selected'} onClick={onClick} className={`check-box ${checked ? `checked ${color}` : ''}`}><Icon name="check" size={16}/></button> }

function App() {
  const [activeKinase, setActiveKinase] = useState('EGFR'); const [pocketByProtein, setPocketByProtein] = useState<Record<string, string>>({ EGFR: 'A' }); const [selected, setSelected] = useState<string[]>([]); const [matrixSelection, setMatrixSelection] = useState<string[]>([]); const [matrixSelectedColumns, setMatrixSelectedColumns] = useState<number[]>([]); const [matrixSelectedRows, setMatrixSelectedRows] = useState<string[]>([]); const [showPockets, setShowPockets] = useState(true)
  const [detailTarget, setDetailTarget] = useState<{ kind: 'compound' | 'pocket'; id: string; pocket: string } | null>(null)
  const [detailOpen, setDetailOpen] = useState(false); const [compareOpen, setCompareOpen] = useState(false); const [showViewSettings, setShowViewSettings] = useState(false); const [surfaceResolution, setSurfaceResolution] = useState(.7); const [showcaseStyle, setShowcaseStyle] = useState<ShowcaseStyle>('cartoon')
  const [focusedCompoundByProtein, setFocusedCompoundByProtein] = useState<Record<string, string>>({ EGFR: compounds[0].id })
  const [aiSelections, setAiSelections] = useState<Record<string, number>>({ '2244': 1, '3672': 1, '2245': 1 })
  const [query, setQuery] = useState(''); const [matrixSort, setMatrixSort] = useState<MatrixSort | null>(null); const [threshold, setThreshold] = useState(-7); const [dimWeak, setDimWeak] = useState(false); const [hover, setHover] = useState<{ row: string; col: number } | null>(null)
  const activePocket = pocketByProtein[activeKinase] ?? 'A'
  const focusedCompound = focusedCompoundByProtein[activeKinase] ?? compounds[0].id
  const allMatrixKeys = compounds.flatMap(compound => compound.values.map((_, index) => `${compound.id}:${index}`))
  const allMatrixSelected = allMatrixKeys.length > 0 && allMatrixKeys.every(key => matrixSelection.includes(key))
  const detailConfidence = detailTarget ? detailTarget.kind === 'compound' ? selectedAiCandidate(detailTarget.id).confidence : bestAiConfidenceForPocket(detailTarget.pocket) : 0
  const detailMeta = detailTarget?.kind === 'compound' ? ligandMeta[detailTarget.id] : undefined
  const detailPocketMeta = detailTarget ? pocketMeta[detailTarget.pocket] : undefined
  const rows = useMemo(() => {
    const term = query.trim().replace(/^cid\s*/i, '')
    return compounds.filter(compound => compound.id.includes(term)).sort((a, b) => {
      if (matrixSort?.axis === 'target') {
        const difference = a.values[matrixSort.index] - b.values[matrixSort.index]
        return difference || a.id.localeCompare(b.id)
      }
      return a.id.localeCompare(b.id)
    })
  }, [query, matrixSort])
  const visibleKinases = useMemo(() => {
    const ordered = kinases.map((kinase, index) => ({ kinase, index }))
    if (matrixSort?.axis === 'compound') {
      const compound = compounds.find(item => item.id === matrixSort.id)
      if (compound) {
        ordered.sort((a, b) => {
          const difference = compound.values[a.index] - compound.values[b.index]
          return difference || a.index - b.index
        })
      }
    }
    return ordered
  }, [matrixSort])
  const hits = compounds.reduce((count, compound) => count + compound.values.filter(value => value <= threshold).length, 0)
  const hasExplorerSelection = selected.length > 0 || matrixSelection.length > 0
  const selectedTargetIndices = Array.from(new Set(matrixSelection.map(key => Number(key.split(':')[1])))).filter(index => Number.isInteger(index) && index >= 0 && index < kinases.length)
  const selectedTargetSet = new Set(selectedTargetIndices)
  const compareTargetIndices = selectedTargetIndices.length ? selectedTargetIndices : [Math.max(0, kinases.findIndex(([name]) => name === activeKinase))]
  const compareTargets = compareTargetIndices.map(index => { const name = kinases[index][0]; return { name, code: kinases[index][1], pocket: pocketByProtein[name] ?? 'A' } })
  const explorerKinases = !hasExplorerSelection ? [] : selectedTargetIndices.length
    ? kinases.filter((_, index) => selectedTargetSet.has(index)).map(([name]) => name)
    : [activeKinase]
  const explorerCompoundIds = hasExplorerSelection ? (selected.length ? selected : [focusedCompound]) : []
  const explorerCells = explorerCompoundIds.flatMap(id => pocketOrder.map(pocket => ({ id, pocket, score: predictionCellScore(id, pocket) })))
  const explorerPocketExtremes = explorerCells.length ? {
    maxScore: explorerCells.reduce((best, item) => Math.abs(item.score - 1) < Math.abs(best - 1) ? item.score : best, explorerCells[0].score),
    minScore: explorerCells.reduce((best, item) => Math.abs(item.score + 1) < Math.abs(best + 1) ? item.score : best, explorerCells[0].score),
  } : null
  const matrixSortLabel = matrixSort?.axis === 'target'
    ? kinases[matrixSort.index]?.[0]
    : matrixSort?.axis === 'compound'
      ? `CID ${matrixSort.id}`
      : null
  function exportCsv() {
    const lines = [['CID', ...kinases.map(([name, code]) => `${name} (${code})`)], ...rows.map(compound => [compound.id, ...compound.values.map(value => value.toFixed(2))])].map(line => line.join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([lines], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'binding-affinity-map.csv'; link.click(); URL.revokeObjectURL(url)
  }
  function compoundIdsFromMatrix(keys: string[]) { return Array.from(new Set(keys.map(key => key.split(':')[0]))) }
  function matrixSortMatches(target: MatrixSortTarget) {
    return Boolean(matrixSort
      && matrixSort.axis === target.axis
      && (matrixSort.axis === 'target' && target.axis === 'target' ? matrixSort.index === target.index : matrixSort.axis === 'compound' && target.axis === 'compound' ? matrixSort.id === target.id : false))
  }
  function activateMatrixSort(target: MatrixSortTarget) {
    setMatrixSort(target)
  }
  function clearMatrixSort(target: MatrixSortTarget) {
    if (!matrixSortMatches(target)) return
    setMatrixSort(null)
  }
  function toggleCompound(id: string) { setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]) }
  function openDetail(target: { kind: 'compound' | 'pocket'; id: string; pocket: string }) { setDetailTarget(target); setDetailOpen(true) }
  function selectPocket(pocket: string, protein = activeKinase) {
    setPocketByProtein(current => current[protein] === pocket ? current : { ...current, [protein]: pocket })
  }
  function focusCompound(protein: string, id: string) {
    setFocusedCompoundByProtein(current => current[protein] === id ? current : { ...current, [protein]: id })
  }
  function focusCell(id: string, pocket: string, protein = activeKinase) {
    focusCompound(protein, id)
    selectPocket(pocket, protein)
  }
  function selectedAiCandidate(id: string) {
    const list = candidatesFor(id)
    return list.find(candidate => candidate.rank === (aiSelections[id] ?? 1)) ?? list[0]
  }
  function predictionCellScore(id: string, pocket: string) {
    const row = predictionCandidates.indexOf(id)
    const column = pocketOrder.indexOf(pocket)
    if (row < 0 || column < 0) return 0
    const candidate = selectedAiCandidate(id)
    if (candidate.pocket === pocket) return candidate.confidence
    const cellCount = predictionCandidates.length * pocketOrder.length
    const cellIndex = row * pocketOrder.length + column
    const shuffledIndex = predictionValueOrder[cellIndex] ?? ((cellIndex * 17 + 5) % cellCount)
    return Number((-1 + (shuffledIndex / (cellCount - 1)) * 2).toFixed(2))
  }
  function syncSelectedRows(next: string[]) {
    setMatrixSelectedRows(current => current.filter(id => {
      const compound = compounds.find(item => item.id === id)
      return compound ? compound.values.every((_, index) => next.includes(`${id}:${index}`)) : false
    }))
  }
  function syncSelectedColumns(next: string[]) {
    setMatrixSelectedColumns(current => current.filter(index => compounds.every(compound => next.includes(`${compound.id}:${index}`))))
  }
  function closeDetail() { setDetailOpen(false) }
  function openCompare() { if (hasExplorerSelection) setCompareOpen(true) }
  return <div className="console">
    <header className="console-bar"><div className="console-brand"><img className="brand-logo" src="/favicon.svg" alt="DeepPLCS"/><strong>DeepPLCS</strong><span className="brand-sub">Screening Console</span></div><div className="console-context"><span className="context-label">Campaign</span><strong>EGFR Series 04</strong><span className="run-status"><i/>Running</span></div></header>
    <main className="console-main">
      <div className="page-bar"><div><span className="page-eyebrow">Screening overview<i/>EGFR Series 04</span><h1>Binding Affinity Map</h1><p>{compounds.length} compounds × {kinases.length} kinase targets · predicted binding score (kcal/mol) · lower is stronger</p></div></div>
      <section className="stat-grid"><div className="stat-card"><span className="stat-icon blue"><Icon name="flask" size={18}/></span><div><span>Compounds</span><strong>{compounds.length}</strong><small>screened in this campaign</small></div></div><div className="stat-card"><span className="stat-icon violet"><Icon name="layers" size={18}/></span><div><span>Targets</span><strong>{kinases.length}</strong><small>kinase panel</small></div></div><div className="stat-card"><span className="stat-icon teal"><Icon name="check" size={18}/></span><div><span>Hits</span><strong>{hits}<em>/ {compounds.length * kinases.length}</em></strong><small>pairs at ≤ {threshold.toFixed(1)} kcal/mol</small></div></div><div className="stat-card is-hero"><span className="stat-icon"><Icon name="chart" size={18}/></span><div><span>Best pair</span><strong>{bestPair.value.toFixed(2)}<em>kcal/mol</em></strong><small>CID {bestPair.id} · {bestPair.target}</small></div></div></section>
      <section className="matrix-panel">
        <div className="matrix-head"><div><h2>Compound × Target matrix</h2><p>{matrixSortLabel ? <>Sorted by {matrixSortLabel} · Strongest first · click again to turn off</> : 'Click a target or CID to select it and sort the matrix'}</p></div><div className="scale" aria-label="Color scale"><span>Weaker</span><i/><span>Stronger</span></div></div>
        <div className="matrix-toolbar"><label className="search-field"><Icon name="search" size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search CID" aria-label="Search compound CID"/></label><label className="field">Hit threshold<select value={threshold} onChange={event => setThreshold(Number(event.target.value))}>{[-6.5, -7, -7.5, -8].map(value => <option key={value} value={value}>≤ {value.toFixed(1)}</option>)}</select></label><label className="toggle-field"><input type="checkbox" checked={dimWeak} onChange={event => setDimWeak(event.target.checked)}/>Dim non-hits</label><div className="matrix-toolbar-actions"><button className="btn-outline" onClick={exportCsv}><Icon name="download" size={15}/>Export CSV</button><button type="button" className="matrix-select-all" onClick={() => { if (allMatrixSelected) { setMatrixSelection([]); setMatrixSelectedColumns([]); setMatrixSelectedRows([]); setMatrixSort(null); setSelected([]) } else { setMatrixSelection(allMatrixKeys); setMatrixSelectedColumns(kinases.map((_, index) => index)); setMatrixSelectedRows(compounds.map(compound => compound.id)); setMatrixSort(null); setSelected(compounds.map(compound => compound.id)) } }}>{allMatrixSelected ? 'Clear all' : 'Select all cells'}</button></div></div>
        <div className="matrix-scroll"><table className="matrix"><thead><tr><th className="col-compound">Compound</th>{visibleKinases.map(({ kinase: [name, code], index }) => { const columnKeys = compounds.map(compound => `${compound.id}:${index}`); const allSelected = columnKeys.every(key => matrixSelection.includes(key)); const isColumnSelected = matrixSelectedColumns.includes(index) || allSelected; const isSorted = matrixSort?.axis === 'target' && matrixSort.index === index; const selectColumn = () => { const enteringExplorer = !hasExplorerSelection; const headerSelected = matrixSelectedColumns.includes(index); const shouldClear = allSelected && headerSelected; setActiveKinase(name); if (enteringExplorer) focusCompound(name, compounds[0].id); setMatrixSelectedColumns(current => shouldClear ? current.filter(column => column !== index) : current.includes(index) ? current : [...current, index]); if (shouldClear || !allSelected) { setMatrixSelection(current => { const next = shouldClear ? current.filter(key => !columnKeys.includes(key)) : Array.from(new Set([...current, ...columnKeys])); setSelected(compoundIdsFromMatrix(next)); syncSelectedRows(next); return next }) } if (shouldClear) clearMatrixSort({ axis: 'target', index }); else activateMatrixSort({ axis: 'target', index }) }; return <th key={name} className={cx(isColumnSelected && 'is-target', hover?.col === index && 'is-hover', isSorted && 'is-sort-active')} onClick={selectColumn} title={`Add or remove all compounds for ${name}; click to sort CID rows`}><span>{name}</span><small>{code}</small></th> })}<th className="col-best">Row best</th></tr></thead>
          <tbody onMouseLeave={() => setHover(null)}>{rows.map(compound => { const rowBest = Math.min(...compound.values); const rowKeys = compound.values.map((_, index) => `${compound.id}:${index}`); const rowSelected = rowKeys.every(key => matrixSelection.includes(key)); const isSorted = matrixSort?.axis === 'compound' && matrixSort.id === compound.id; const selectRow = () => { const headerSelected = matrixSelectedRows.includes(compound.id); const shouldClear = rowSelected && headerSelected; setMatrixSelectedRows(current => shouldClear ? current.filter(id => id !== compound.id) : current.includes(compound.id) ? current : [...current, compound.id]); if (shouldClear || !rowSelected) { setMatrixSelection(current => { const next = shouldClear ? current.filter(key => !rowKeys.includes(key)) : Array.from(new Set([...current, ...rowKeys])); setSelected(compoundIdsFromMatrix(next)); syncSelectedColumns(next); return next }) } focusCompound(activeKinase, compound.id); if (shouldClear) clearMatrixSort({ axis: 'compound', id: compound.id }); else activateMatrixSort({ axis: 'compound', id: compound.id }) }; return <tr key={compound.id} className={cx(rowSelected && 'is-selected', hover?.row === compound.id && 'is-hover')}><th><span className={cx('row-label', isSorted && 'is-sort-active')} role="button" tabIndex={0} onClick={selectRow} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectRow() } }} title={`Add or remove all cells for CID ${compound.id}; click to sort target columns`}><span>CID {compound.id}</span></span></th>{visibleKinases.map(({ index }) => { const value = compound.values[index]; const cellKey = `${compound.id}:${index}`; return <td key={index}><button className={cx('cell', value === columnBest[index] && 'is-col-best', dimWeak && value > threshold && 'is-dim', matrixSelection.includes(cellKey) && 'is-focus')} style={heatStyle(value)} onMouseEnter={() => setHover({ row: compound.id, col: index })} onClick={() => { const target = kinases[index][0]; setActiveKinase(target); focusCompound(target, compound.id); setMatrixSelection(current => { const next = current.includes(cellKey) ? current.filter(key => key !== cellKey) : [...current, cellKey]; setSelected(compoundIdsFromMatrix(next)); syncSelectedRows(next); syncSelectedColumns(next); return next }) }} title={`CID ${compound.id} · ${kinases[index][0]} · ${value.toFixed(2)} kcal/mol`}>{value.toFixed(2)}</button></td> })}<td className="col-best"><b>{rowBest.toFixed(2)}</b><small>{kinases[compound.values.indexOf(rowBest)][0]}</small></td></tr> })}{!rows.length && <tr><td colSpan={kinases.length + 2} className="matrix-empty">No compounds match “{query}”.</td></tr>}</tbody>
          <tfoot><tr><th>Target best</th>{visibleKinases.map(({ index }) => <td key={index} className={matrixSelectedColumns.includes(index) || compounds.every(compound => matrixSelection.includes(`${compound.id}:${index}`)) ? 'is-target' : ''}>{columnBest[index].toFixed(2)}</td>)}<td/></tr></tfoot></table></div>
      </section>
      <div className="explorer-inline">
      <section className="explorer-modal explorer-inline-panel" role="region" aria-label="Structure explorer">
        <div className="explorer-top">
          <div><span className="eyebrow blue-text">STRUCTURE EXPLORER</span><h2>Structure Explorer</h2></div>
          <div className="explorer-actions">
            {hasExplorerSelection ? <div className="segmented explorer-protein-tabs" aria-label="Select protein">{explorerKinases.map(name => <button key={name} className={activeKinase === name ? 'active' : ''} onClick={() => setActiveKinase(name)}>{name}</button>)}</div> : <span className="explorer-selection-hint">Select a heatmap cell</span>}
            <button className="compare-button" disabled={!hasExplorerSelection} onClick={openCompare}><Icon name="grid" size={17}/>Compare all structures</button>
          </div>
        </div>
        <div className="explorer-grid explorer-grid-layout">
          <div className="scene-column">
            <div className="scene-toolbar-wrap">
              <div className="scene-toolbar"><span className="scene-status">{hasExplorerSelection ? <><i/>2 structures overlaid</> : 'Awaiting selection'}</span><div><button type="button" disabled={!hasExplorerSelection} aria-pressed={showcaseStyle === 'surface'} aria-label={`Switch to ${showcaseStyle === 'surface' ? 'cartoon' : 'surface'}`} title={`Switch to ${showcaseStyle === 'surface' ? 'Cartoon' : 'Surface'}`} onClick={() => setShowcaseStyle(value => value === 'surface' ? 'cartoon' : 'surface')}><Icon name="layers" size={16}/>{showcaseStyle === 'surface' ? 'Surface' : 'Cartoon'}</button><button type="button" disabled={!hasExplorerSelection} aria-expanded={showViewSettings} onClick={() => setShowViewSettings(value => !value)}><Icon name="sliders" size={16}/>View</button></div></div>
              {showViewSettings && <div className="scene-view-menu" role="dialog" aria-label="Viewer settings">
                <div className="scene-view-menu-heading"><strong>Surface resolution</strong><output>{surfaceResolution.toFixed(1)}</output></div>
                <input type="range" min="0.1" max="1" step="0.1" value={surfaceResolution} onChange={event => setSurfaceResolution(Number(event.target.value))} aria-label="Surface resolution" />
                <div className="scene-view-menu-scale"><span>Quality ↑ · slower</span><span>Faster · quality ↓</span></div>
                <p>작은 숫자일수록 품질이 좋아지고 느려지며, 큰 숫자일수록 품질이 낮아지고 빨라집니다.</p>
              </div>}
            </div>
            <div className="scene-frame">{hasExplorerSelection ? <ProteinScene protein={activeKinase} pocket={activePocket} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle}/> : <div className="explorer-empty-state"><Icon name="info" size={18}/><span>Select a compound or target from the heatmap to load the structure view.</span></div>}</div>
          </div>

        </div>

        <aside className="explorer-matrix explorer-matrix-wide">
          <div className="explorer-matrix-title"><div><h3>Ligand × Pocket <span>(DPSP score)</span></h3><p>Precomputed ligand–pocket candidate score</p></div></div>
          {hasExplorerSelection ? <div className="explorer-matrix-table">
            <div className="explorer-matrix-head" style={{ gridTemplateColumns: `minmax(120px, 1.15fr) repeat(${pocketData.length}, minmax(82px, 1fr))` }}><span>COMPOUND</span>{pocketData.map(item => { const pocketId = item.name.slice(-1); return <span key={item.name} className={cx(item.tone, activePocket === pocketId && 'is-active')} style={{ '--pocket-color': getPocketPalette(pocketId).hex } as CSSProperties}>{item.name}</span> })}</div>
            {explorerCompoundIds.map(id => <div className="explorer-matrix-row" key={id} style={{ gridTemplateColumns: `minmax(120px, 1.15fr) repeat(${pocketData.length}, minmax(82px, 1fr))` }}>
              <div className="explorer-matrix-label"><span>CID {id}</span></div>
              {pocketData.map(item => {
                const pocketId = item.name.slice(-1)
                const dpsp = predictionCellScore(id, pocketId)
                const isFocused = activePocket === pocketId && focusedCompound === id
                const isPocketExtreme = explorerPocketExtremes !== null && (dpsp === explorerPocketExtremes.maxScore || dpsp === explorerPocketExtremes.minScore)
                return <button type="button" key={item.name} className={cx('explorer-matrix-cell', item.tone, 'is-prediction', isFocused && 'is-selected', isPocketExtreme && 'is-pocket-extreme')} style={{ ...dpspStyle(dpsp), '--pocket-color': getPocketPalette(pocketId).hex } as CSSProperties} onClick={() => { focusCell(id, pocketId); if (!selected.includes(id)) toggleCompound(id); openDetail({ kind: 'compound', id, pocket: pocketId }) }}><strong>{dpsp.toFixed(2)}</strong><small>DPSP</small></button>
              })}
            </div>)}
          </div> : <div className="explorer-empty-state"><Icon name="info" size={18}/><span>Ligand and pocket scores will appear after a heatmap selection.</span></div>}
        </aside>

        <div className={cx('explorer-bottom-layout', detailOpen && 'has-detail')}>
          <section className="results-panel">
            <div className="results-modern-heading"><div><span className="eyebrow blue-text">PREDICTION RESULTS</span><h3>Compound–Pocket results</h3></div><span>{selected.length} selected</span></div>
            {selected.length ? <div className="result-modern-grid">
              {selected.map(id => {
                const aiList = candidatesFor(id)
                const aiCandidate = selectedAiCandidate(id)
                const metricWidth = aiCandidate.confidence * 100
                return <article className="result-modern-card" key={id}>
                  <div className="result-modern-head">
                    <div className="result-modern-identity"><strong>CID {id}</strong><span className="result-pocket-pill"><i/>Pocket {aiCandidate.pocket}</span></div>
                    <button type="button" className="details-button" onClick={() => openDetail({ kind: 'compound', id, pocket: aiCandidate.pocket })}><Icon name="info" size={15}/>Details</button>
                  </div>
                  <div className="result-modern-main">
                    <div className="result-molecule-tile"><Molecule color="#0ea9e7" small/></div>
                    <div className="result-affinity"><span>AI CONFIDENCE</span><strong>{aiCandidate.confidence.toFixed(2)}</strong><i><b style={{ width: metricWidth + '%' }}/></i></div>
                  </div>
                  <div className="result-choice-grid is-single">
                    <ResultSelect label="AI result" value={aiSelections[id] ?? 1} options={aiList.map(candidate => ({ value: candidate.rank, badge: `#${candidate.rank}`, title: `Pocket ${candidate.pocket}`, meta: candidate.confidence.toFixed(2) }))} onChange={rank => { const candidate = aiList.find(item => item.rank === rank) ?? aiList[0]; setAiSelections(current => ({ ...current, [id]: rank })); focusCell(id, candidate.pocket) }}/>
                  </div>
                </article>
              })}
            </div> : <div className="result-empty-state"><Icon name="info" size={18}/><span>Select a heatmap cell to view prediction results.</span></div>}
          </section>

          <section className="pockets-panel">
            <div className="pockets-modern-heading"><div><span className="eyebrow blue-text">POCKET LIBRARY</span><h3>Binding Pockets</h3></div><button type="button" className={cx('pockets-visibility', hasExplorerSelection && showPockets && 'on')} disabled={!hasExplorerSelection} onClick={() => setShowPockets(value => !value)}>{hasExplorerSelection ? (showPockets ? `${pocketData.length} visible` : 'Hidden') : '0 visible'}</button></div>
            {hasExplorerSelection ? <div className="pocket-modern-grid">
              {pocketData.map(item => {
                const pocketId = item.name.slice(-1)
                const pocketMetric = bestAiConfidenceForPocket(pocketId)
                return <article key={item.name} className={cx('pocket-modern-card', item.tone, activePocket === pocketId && 'is-selected')} style={{ '--pocket-color': getPocketPalette(pocketId).hex } as CSSProperties} onClick={() => selectPocket(pocketId)} tabIndex={0} role="button">
                  <span className="pocket-modern-top"><CheckBox checked={showPockets && activePocket === pocketId} color={item.tone === 'violet' ? 'violet' : item.tone === 'blue' ? 'blue' : 'cyan'}/><span className={cx('pocket-modern-thumb', item.tone)}><i/><i/><i/></span></span>
                  <strong>{item.name}</strong><small>{item.compounds}</small><b>Best&nbsp; {pocketMetric.toFixed(2)} <em>AI confidence</em></b><button type="button" className="pocket-details-button" onClick={event => { event.stopPropagation(); openDetail({ kind: 'pocket', id: pocketId, pocket: pocketId }) }}><Icon name="info" size={14}/>Details</button>
                </article>
              })}
            </div> : <div className="explorer-empty-state"><Icon name="info" size={18}/><span>Binding pockets will appear after a heatmap selection.</span></div>}
          </section>
        </div>

        <div className={cx('detail-drawer-slot', detailOpen && 'is-open')} aria-hidden={!detailOpen}>
        {detailTarget && <section className="detail-drawer" aria-live="polite">
          <span className="detail-drawer-handle" />
          <div className="detail-drawer-heading">
            <div><span className="eyebrow blue-text">{detailTarget.kind === 'compound' ? 'PREDICTION DETAIL' : 'POCKET DETAIL'}</span><h3>{detailTarget.kind === 'compound' ? `CID ${detailTarget.id} · Pocket ${detailTarget.pocket}` : `Pocket ${detailTarget.pocket}`}</h3></div>
            <button type="button" className="detail-drawer-close" onClick={closeDetail}><Icon name="close" size={18}/></button>
          </div>
          <div className="detail-drawer-content">
            {detailTarget.kind === 'compound'
              ? <div className="detail-drawer-ligand"><Molecule color="#0ea9e7" small/></div>
              : <span className={cx('detail-drawer-pocket-thumb', pocketData.find(item => item.name.endsWith(detailTarget.pocket))?.tone)}><i/><i/><i/></span>}
            <div className="detail-drawer-metrics">
              {detailTarget.kind === 'compound'
                ? <><span><small>Protein</small><b>{activeKinase}</b></span><span><small>AI confidence</small><b>{detailConfidence.toFixed(2)}</b></span><span><small>Ligand volume</small><b>{detailMeta?.volume.toFixed(1) ?? '—'} Å³</b></span><span><small>Pocket volume</small><b>{detailPocketMeta?.volume.toFixed(1) ?? '—'} Å³</b></span><span><small>Matched residues</small><b>{matchedResidues[detailTarget.id]?.[detailTarget.pocket]?.join(', ') ?? '—'}</b></span></>
                : <><span><small>Contents</small><b>{pocketData.find(item => item.name.endsWith(detailTarget.pocket))?.compounds ?? '1 compound'}</b></span><span><small>Volume</small><b>{detailPocketMeta?.volume.toFixed(1) ?? '—'} Å³</b></span><span><small>Residues</small><b>{detailPocketMeta?.residues.length ?? 0}</b></span><span><small>Best AI confidence</small><b>{detailConfidence.toFixed(2)}</b></span><span><small>Site type</small><b>{pocketData.find(item => item.name.endsWith(detailTarget.pocket))?.desc ?? 'Binding site'}</b></span></>}
            </div>
            <button type="button" className="detail-focus-button" onClick={() => detailTarget.kind === 'compound' ? focusCell(detailTarget.id, detailTarget.pocket) : selectPocket(detailTarget.pocket)}><Icon name="layers" size={15}/>Focus structure</button>
            <button type="button" className="detail-close-button" onClick={closeDetail}>Close</button>
          </div>
        </section>}
        </div>

        <footer className="explorer-footer"><span><Icon name="info" size={15}/> Prediction uses a DPSP-style preview and AI confidence.</span><span>Frontend dbALP-style preview</span></footer>
      </section>
    </div>
    </main>
    {compareOpen && <CompareModal targets={compareTargets} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle} onClose={() => setCompareOpen(false)}/>}
  </div>
}

export default App
