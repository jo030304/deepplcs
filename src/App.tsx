import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { StructurePanel } from './components/StructurePanel'
import { AnalysisPanel } from './components/AnalysisPanel'
import { ViewerToolbar } from './components/ViewerToolbar'
import type { ViewerHandle } from './components/MolstarViewer'
import { demoSource, initialView, inspectPdb, parsePocket } from './data/demoData'
import type { PocketResidue, StructureInfo, StructureSource, ViewerState } from './data/demoData'
const MolstarViewer = lazy(() => import('./components/MolstarViewer').then(module => ({ default: module.MolstarViewer })))

function App() {
  const viewer = useRef<ViewerHandle>(null)
  const [source, setSource] = useState<StructureSource>(demoSource)
  const [pocket, setPocket] = useState<PocketResidue[]>([])
  const [info, setInfo] = useState<StructureInfo | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [view, setView] = useState(initialView)
  const [available, setAvailable] = useState({ ligand: false, pocket: false })
  const onLoaded = useCallback((data: StructureInfo, ligand: boolean, pocket: boolean) => { setInfo(data); setAvailable({ ligand, pocket }); setStatus('ready') }, [])
  const onError = useCallback((message: string) => { setError(message); setStatus('error') }, [])
  function beginLoad() { setStatus('loading'); setError(''); setFileError(''); setInfo(null); setView(initialView); setAvailable({ ligand: false, pocket: false }) }
  async function openPdb(file: File) {
    try {
      if (file.size > 50 * 1024 * 1024) throw new Error('데모에서는 50 MB 이하 PDB를 사용해 주세요.')
      const text = await file.text(); inspectPdb(text)
      beginLoad(); setPocket([]); setSource({ name: file.name, text })
    } catch (e) { setFileError(e instanceof Error ? e.message : '파일을 읽을 수 없습니다.') }
  }
  async function openPocket(file: File) {
    try { const residues = parsePocket(await file.text()); beginLoad(); setPocket(residues) }
    catch (e) { setFileError(e instanceof Error ? e.message : 'JSON을 읽을 수 없습니다.') }
  }
  function toggle(key: keyof ViewerState) { const visible = !view[key]; viewer.current?.setVisible(key, visible); setView({ ...view, [key]: visible }) }
  function reset() { for (const key of Object.keys(initialView) as (keyof ViewerState)[]) viewer.current?.setVisible(key, initialView[key]); setView(initialView); viewer.current?.reset() }
  function download() {
    if (!info) return
    const url = URL.createObjectURL(new Blob([info.text], { type: 'chemical/x-pdb' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = source.name; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="mx-auto max-w-[1800px] px-4 py-5 sm:px-7 lg:px-9">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
      <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-700/60 bg-teal-950/60 text-xl text-teal-300">⬡</div><div><h1 className="text-lg font-semibold tracking-tight text-white">DeepPLCS <span className="font-normal text-slate-400">Visualizer</span></h1><p className="mt-0.5 text-[10px] tracking-[.18em] text-slate-500">MOLECULAR STRUCTURE WORKSPACE</p></div></div>
      <div className="flex items-center gap-3 text-xs"><span className="rounded-full border border-slate-700 px-3 py-1.5 text-slate-400">Local session</span><span className="text-teal-300">● Mol* engine</span></div>
    </header>
    <section className="flex flex-wrap items-end justify-between gap-3 py-6"><div><p className="eyebrow mb-2">Structure exploration</p><h2 className="text-2xl font-medium tracking-tight text-slate-100">분자 구조를 한눈에 탐색하세요.</h2><p className="mt-2 text-xs text-slate-500">타깃 구조와 결합 부위를 하나의 워크스페이스에서 확인합니다.</p></div><span className="text-[11px] text-slate-500">PDB coordinates · Interactive 3D</span></section>
    {fileError && <div role="alert" className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-200">{fileError}<button onClick={() => setFileError('')} aria-label="알림 닫기">✕</button></div>}
    <main className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_260px]">
      <StructurePanel source={source} busy={status === 'loading'} hasPocket={!!pocket.length} onPdb={openPdb} onPocket={openPocket} onDemo={() => { beginLoad(); setPocket([]); setSource({ ...demoSource }) }}/>
      <section className="panel order-first flex min-w-0 flex-col overflow-hidden lg:order-none" aria-label="분자 구조 뷰어">
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/60 px-5 py-4"><div className="min-w-0"><span className="eyebrow">3D viewport</span><p className="mt-1 truncate text-xs text-slate-300">{source.name}</p></div><span role="status" className={`rounded-full px-2.5 py-1 text-[10px] ${status === 'ready' ? 'bg-teal-950 text-teal-300' : status === 'error' ? 'bg-red-950 text-red-300' : 'bg-slate-800 text-slate-300'}`}>{status === 'ready' ? '● Structure loaded' : status === 'loading' ? 'Loading structure…' : 'Load failed'}</span></div>
        <div className="relative min-h-[440px] flex-1 bg-[#0b1422] sm:min-h-[540px] lg:min-h-[580px]">
          <Suspense fallback={null}><MolstarViewer ref={viewer} source={source} pocket={pocket} onLoaded={onLoaded} onError={onError}/></Suspense>
          {status !== 'ready' && <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0b1422]/90 px-8 text-center" role={status === 'error' ? 'alert' : undefined}>{status === 'loading' ? <><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-teal-400"/><p className="text-sm text-slate-300">분자 구조를 준비하고 있습니다</p><p className="text-xs text-slate-500">좌표 해석 및 3D 표현 생성 중</p></> : <><p className="text-sm text-red-300">{error}</p><button className="control" onClick={() => { beginLoad(); setSource({ ...source }) }}>다시 시도</button></>}</div>}
          <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500"><span>Drag to rotate · Scroll to zoom · Right drag to pan</span><span className="rounded border border-slate-700/70 px-2 py-1">Powered by Mol*</span></div>
        </div>
      </section>
      <div className="lg:col-span-2 xl:col-span-1"><AnalysisPanel info={info} pocket={pocket} hasPocket={available.pocket} ready={status === 'ready'}/></div>
      <div className="lg:col-span-2 xl:col-span-3"><ViewerToolbar state={view} ready={status === 'ready'} hasLigand={available.ligand} hasPocket={available.pocket} onToggle={toggle} onReset={reset} onDownload={download}/></div>
    </main>
    <footer className="flex flex-wrap justify-between gap-2 px-1 pt-4 text-[10px] text-slate-600"><span>DeepPLCS / Structure Visualizer</span><span>Target <span className="text-teal-400">●</span> &nbsp; Pocket <span className="text-amber-300">●</span> &nbsp; · &nbsp; Demo workspace</span></footer>
  </div>
}
export default App
