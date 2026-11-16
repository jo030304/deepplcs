import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { StructurePanel } from './components/StructurePanel'
import { AnalysisPanel } from './components/AnalysisPanel'
import { ViewerToolbar } from './components/ViewerToolbar'
import { Splitter } from './components/Splitter'
import { AlertIcon, CloseIcon, LogoMark, UploadIcon } from './components/icons'
import type { ViewerHandle } from './components/MolstarViewer'
import { initialView, inspectPdb } from './data/demoData'
import type { StructureInfo, StructureSource, ViewerState } from './data/demoData'
const MolstarViewer = lazy(() => import('./components/MolstarViewer').then(module => ({ default: module.MolstarViewer })))

const statusStyle = {
  idle: ['bg-ink-3', 'text-ink-3', 'Ready for upload'],
  loading: ['bg-amber-300 animate-pulse', 'text-amber-200', 'Loading structure'],
  ready: ['bg-accent', 'text-accent', 'Structure loaded'],
  error: ['bg-red-400', 'text-red-300', 'Load failed'],
} as const

const PANEL = { left: { initial: 300, min: 240, max: 440 }, right: { initial: 340, min: 280, max: 480 } } as const
type PanelSide = keyof typeof PANEL
const VIEWER_MIN = 560
function savedWidth(side: PanelSide) {
  try { const width = Number(localStorage.getItem(`deepplcs.panel.${side}`)); if (width >= PANEL[side].min && width <= PANEL[side].max) return width } catch { /* storage unavailable */ }
  return PANEL[side].initial
}

function App() {
  const viewer = useRef<ViewerHandle>(null)
  const pdbInput = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<StructureSource | null>(null)
  const [info, setInfo] = useState<StructureInfo | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [view, setView] = useState(initialView)
  const [available, setAvailable] = useState({ ligand: false })
  const [widths, setWidths] = useState(() => ({ left: savedWidth('left'), right: savedWidth('right') }))
  function resize(side: PanelSide, width: number) {
    setWidths(w => ({ ...w, [side]: width }))
    try { localStorage.setItem(`deepplcs.panel.${side}`, String(width)) } catch { /* storage unavailable */ }
  }
  function maxWidth(side: PanelSide) {
    // 가운데 뷰어가 VIEWER_MIN 이하로 줄어들지 않도록 반대편 패널 폭을 고려한다 (오른쪽 패널은 xl 이상에서만 옆에 놓임).
    const other = side === 'right' ? widths.left : window.innerWidth >= 1280 ? widths.right : 0
    return Math.min(PANEL[side].max, window.innerWidth - other - VIEWER_MIN)
  }
  const onLoaded = useCallback((data: StructureInfo, ligand: boolean) => { setInfo(data); setAvailable({ ligand }); setStatus('ready') }, [])
  const onError = useCallback((message: string) => { setError(message); setStatus('error') }, [])
  function beginLoad() { setStatus('loading'); setError(''); setFileError(''); setInfo(null); setView(initialView); setAvailable({ ligand: false }) }
  async function openPdb(file: File) {
    try {
      if (file.size > 50 * 1024 * 1024) throw new Error('데모에서는 50 MB 이하 PDB/PDBQT를 사용해 주세요.')
      const text = await file.text(); inspectPdb(text)
      beginLoad(); setSource({ name: file.name, text })
    } catch (e) { setFileError(e instanceof Error ? e.message : '파일을 읽을 수 없습니다.') }
  }
  function requestPdb() {
    pdbInput.current?.click()
  }
  function toggle(key: keyof ViewerState) { const visible = !view[key]; viewer.current?.setVisible(key, visible); setView({ ...view, [key]: visible }) }
  function download() {
    if (!info || !source) return
    const url = URL.createObjectURL(new Blob([info.text], { type: 'chemical/x-pdb' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = source.name; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const busy = status === 'loading'
  const [dot, tone, label] = statusStyle[status]
  return <div className="flex min-h-dvh flex-col bg-chrome lg:h-dvh lg:min-h-[640px]">
    <header className="flex h-16 shrink-0 items-center gap-5 border-b border-line px-5 sm:px-7">
      <div className="flex items-center gap-3"><LogoMark className="text-accent" width={31} height={31}/><h1 className="text-xl font-semibold tracking-tight text-ink">DeepPLCS <span className="font-normal text-ink-3">Visualizer</span></h1></div>
      <span className="hidden h-6 border-l border-line-strong md:block"/>
      <nav className="hidden min-w-0 items-center gap-2.5 text-base text-ink-3 md:flex" aria-label="현재 위치"><span>Workspace</span><span className="text-line-strong">/</span><span className={`truncate ${source ? 'font-medium text-ink-2' : ''}`}>{source?.name ?? 'Untitled'}</span></nav>
      <div className="ml-auto flex items-center gap-3">
        <span role="status" className={`hidden items-center gap-2 rounded-full border border-line px-4 py-2 text-sm sm:flex ${tone}`}><span className={`h-2 w-2 rounded-full ${dot}`}/>{label}</span>
        <button className="btn btn-primary" disabled={busy} onClick={requestPdb}><UploadIcon width={18} height={18}/>Open PDB</button>
      </div>
    </header>
    <input ref={pdbInput} type="file" accept=".pdb,.ent,.pdbqt" className="hidden" aria-label="PDB 또는 PDBQT 파일 선택" onChange={e => { const file = e.target.files?.[0]; if (file) void openPdb(file); e.target.value = '' }}/>
    <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[var(--left)_minmax(0,1fr)] xl:grid-cols-[var(--left)_minmax(0,1fr)_var(--right)]" style={{ '--left': `${widths.left}px`, '--right': `${widths.right}px` } as CSSProperties}>
      <div className="relative order-2 border-t border-line lg:order-none lg:flex lg:min-h-0 lg:flex-col lg:border-t-0"><StructurePanel source={source} busy={busy} onOpenPdb={requestPdb}/><Splitter side="left" className="hidden lg:block" width={widths.left} min={PANEL.left.min} max={maxWidth('left')} onChange={w => resize('left', w)} onReset={() => resize('left', PANEL.left.initial)}/></div>
      <section aria-label="분자 구조 뷰어"
        className="viewport-bg @container relative order-1 min-h-[62vh] min-w-0 overflow-hidden lg:order-none lg:min-h-0"
        onDragOver={e => { e.preventDefault(); if (!busy) setDragging(true) }}
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false) }}
        onDrop={e => { e.preventDefault(); setDragging(false); const file = e.dataTransfer.files[0]; if (file && !busy) void openPdb(file) }}>
        <Suspense fallback={null}>{source && <MolstarViewer ref={viewer} source={source} onLoaded={onLoaded} onError={onError}/>}</Suspense>
        {status !== 'ready' && <div className="absolute inset-0 z-10 flex items-center justify-center px-6" role={status === 'error' ? 'alert' : undefined}>
          <div className="grid-bg pointer-events-none absolute inset-0"/>
          {status === 'idle' ? <div className="relative flex w-full max-w-xl flex-col items-center rounded-3xl border border-dashed border-line-strong bg-chrome/60 px-12 py-14 text-center backdrop-blur-sm">
              <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/10 text-accent ring-1 ring-accent/25"><LogoMark width={40} height={40}/></div>
              <p className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">PDB/PDBQT 구조를 불러오세요</p>
              <p className="mt-4 text-lg leading-8 text-ink-3 sm:text-xl">파일을 이곳에 끌어다 놓거나 버튼을 눌러 선택하면<br className="hidden sm:block"/>Mol* 3D 뷰어에 바로 표시됩니다.</p>
              <button className="btn btn-primary mt-8" onClick={requestPdb}><UploadIcon width={18} height={18}/>PDB 파일 선택</button>
              <p className="mt-5 text-base text-ink-3">.pdb · .ent · .pdbqt &nbsp;·&nbsp; 최대 50 MB</p>
            </div>
          : status === 'loading' ? <div className="relative flex flex-col items-center gap-4 text-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-accent"/><div><p className="text-lg font-medium text-ink">분자 구조를 준비하고 있습니다</p><p className="mt-1 text-base text-ink-3">좌표 해석 및 3D 표현 생성 중</p></div></div>
          : <div className="relative flex max-w-lg flex-col items-center gap-4 rounded-2xl border border-red-400/20 bg-red-950/20 px-10 py-9 text-center"><AlertIcon className="text-red-300" width={28} height={28}/><p className="text-base text-red-200">{error}</p><button className="btn btn-ghost mt-1" onClick={() => { if (source) { beginLoad(); setSource({ ...source }) } }}>다시 시도</button></div>}
        </div>}
        {dragging && <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-2xl border-2 border-dashed border-accent bg-accent/10 backdrop-blur-[2px]"><p className="flex items-center gap-2 text-sm font-semibold text-accent"><UploadIcon/>놓으면 구조를 불러옵니다</p></div>}
        {fileError && <div role="alert" className="glass absolute left-1/2 top-4 z-30 flex w-[min(92%,30rem)] -translate-x-1/2 items-center gap-3 rounded-xl border-amber-400/30 px-4 py-3 text-[13px] text-amber-100"><AlertIcon className="shrink-0 text-amber-300"/><span className="flex-1">{fileError}</span><button className="rounded p-1 text-ink-3 hover:text-ink" onClick={() => setFileError('')} aria-label="알림 닫기"><CloseIcon width={14} height={14}/></button></div>}
        {status === 'ready' && <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2"><ViewerToolbar state={view} ready hasLigand={available.ligand} onToggle={toggle} onDownload={download}/></div>}
        <div className="pointer-events-none absolute bottom-5 left-6 z-10 hidden items-center gap-2 text-base text-ink-3 @6xl:flex"><span className="kbd">Drag</span>회전<span className="kbd ml-3">Scroll</span>확대<span className="kbd ml-3">Right drag</span>이동</div>
        <span className="pointer-events-none absolute bottom-6 right-6 z-10 hidden text-base text-ink-3 @3xl:block">Powered by Mol*</span>
      </section>
      <div className="relative order-3 border-t border-line lg:col-span-2 xl:col-span-1 xl:flex xl:min-h-0 xl:flex-col xl:border-t-0"><AnalysisPanel info={info} ready={status === 'ready'}/><Splitter side="right" className="hidden xl:block" width={widths.right} min={PANEL.right.min} max={maxWidth('right')} onChange={w => resize('right', w)} onReset={() => resize('right', PANEL.right.initial)}/></div>
    </main>
  </div>
}
export default App
