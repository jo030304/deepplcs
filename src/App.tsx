import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { StructurePanel } from './components/StructurePanel'
import { AnalysisPanel } from './components/AnalysisPanel'
import { ViewerToolbar } from './components/ViewerToolbar'
import type { ViewerHandle } from './components/MolstarViewer'
import { initialView, inspectPdb } from './data/demoData'
import type { StructureInfo, StructureSource, ViewerState } from './data/demoData'
const MolstarViewer = lazy(() => import('./components/MolstarViewer').then(module => ({ default: module.MolstarViewer })))

function App() {
  const viewer = useRef<ViewerHandle>(null)
  const pdbInput = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<StructureSource | null>(null)
  const [info, setInfo] = useState<StructureInfo | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [view, setView] = useState(initialView)
  const [available, setAvailable] = useState({ ligand: false })
  const onLoaded = useCallback((data: StructureInfo, ligand: boolean) => { setInfo(data); setAvailable({ ligand }); setStatus('ready') }, [])
  const onError = useCallback((message: string) => { setError(message); setStatus('error') }, [])
  function beginLoad() { setStatus('loading'); setError(''); setFileError(''); setInfo(null); setView(initialView); setAvailable({ ligand: false }) }
  async function openPdb(file: File) {
    try {
      if (file.size > 50 * 1024 * 1024) throw new Error('데모에서는 50 MB 이하 PDB를 사용해 주세요.')
      const text = await file.text(); inspectPdb(text)
      beginLoad(); setSource({ name: file.name, text })
    } catch (e) { setFileError(e instanceof Error ? e.message : '파일을 읽을 수 없습니다.') }
  }
  function requestPdb() {
    pdbInput.current?.click()
  }
  function toggle(key: keyof ViewerState) { const visible = !view[key]; viewer.current?.setVisible(key, visible); setView({ ...view, [key]: visible }) }
  function reset() { for (const key of Object.keys(initialView) as (keyof ViewerState)[]) viewer.current?.setVisible(key, initialView[key]); setView(initialView); viewer.current?.reset() }
  function download() {
    if (!info || !source) return
    const url = URL.createObjectURL(new Blob([info.text], { type: 'chemical/x-pdb' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = source.name; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="mx-auto max-w-[1800px] px-4 py-5 sm:px-7 lg:px-9">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
      <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-700/60 bg-teal-950/60 text-xl text-teal-300">⬡</div><div><h1 className="text-lg font-semibold tracking-tight text-white">DeepPLCS <span className="font-normal text-slate-400">Visualizer</span></h1><p className="mt-0.5 text-[10px] tracking-[.18em] text-slate-500">MOLECULAR STRUCTURE WORKSPACE</p></div></div>
      <div className="flex items-center gap-3 text-xs"><span className="rounded-full border border-slate-700 px-3 py-1.5 text-slate-400">Local session</span><span className="text-teal-300">● Mol* engine</span></div>
    </header>
    <section className="flex flex-wrap items-end justify-between gap-3 py-6"><div><p className="eyebrow mb-2">Structure exploration</p><h2 className="text-2xl font-medium tracking-tight text-slate-100">분자 구조를 한눈에 탐색하세요.</h2><p className="mt-2 text-xs text-slate-500">업로드한 타깃 또는 도킹 결과 PDB를 하나의 워크스페이스에서 확인합니다.</p></div><span className="text-[11px] text-slate-500">PDB coordinates · Interactive 3D</span></section>
    {fileError && <div role="alert" className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-200">{fileError}<button onClick={() => setFileError('')} aria-label="알림 닫기">✕</button></div>}
    <input ref={pdbInput} type="file" accept=".pdb,.ent" className="hidden" aria-label="PDB 파일 선택" onChange={e => { const file = e.target.files?.[0]; if (file) void openPdb(file); e.target.value = '' }}/>
    <main className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_260px]">
      <StructurePanel source={source} busy={status === 'loading'} onOpenPdb={requestPdb}/>
      <section className="panel order-first flex min-w-0 flex-col overflow-hidden lg:order-none" aria-label="분자 구조 뷰어">
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/60 px-5 py-4"><div className="min-w-0"><span className="eyebrow">3D viewport</span><p className="mt-1 truncate text-xs text-slate-300">{source?.name ?? 'Awaiting structure'}</p></div><span role="status" className={`rounded-full px-2.5 py-1 text-[10px] ${status === 'ready' ? 'bg-teal-950 text-teal-300' : status === 'error' ? 'bg-red-950 text-red-300' : 'bg-slate-800 text-slate-300'}`}>{status === 'ready' ? '● Structure loaded' : status === 'loading' ? 'Loading structure…' : status === 'idle' ? 'Ready for upload' : 'Load failed'}</span></div>
        <div className="relative min-h-[440px] flex-1 bg-[#0b1422] sm:min-h-[540px] lg:min-h-[580px]">
          <Suspense fallback={null}>{source && <MolstarViewer ref={viewer} source={source} onLoaded={onLoaded} onError={onError}/>}</Suspense>
          {status !== 'ready' && <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0b1422]/90 px-8 text-center" role={status === 'error' ? 'alert' : undefined}>{status === 'idle' ? <><button type="button" className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-700/60 bg-teal-950/50 text-2xl text-teal-300 hover:border-teal-400 hover:bg-teal-900/60" onClick={requestPdb} aria-label="PDB 파일 선택">＋</button><p className="text-sm text-slate-200">PDB 구조를 업로드하세요</p><p className="max-w-sm text-xs leading-5 text-slate-500">가운데 + 버튼이나 왼쪽 Workspace의 Open PDB로<br/>구조 파일을 선택하면 Mol* 3D 뷰어에 표시됩니다.</p></> : status === 'loading' ? <><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-teal-400"/><p className="text-sm text-slate-300">분자 구조를 준비하고 있습니다</p><p className="text-xs text-slate-500">좌표 해석 및 3D 표현 생성 중</p></> : <><p className="text-sm text-red-300">{error}</p><button className="control" onClick={() => { if (source) { beginLoad(); setSource({ ...source }) } }}>다시 시도</button></>}</div>}
          <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500"><span>Drag to rotate · Scroll to zoom · Right drag to pan</span><span className="rounded border border-slate-700/70 px-2 py-1">Powered by Mol*</span></div>
        </div>
      </section>
      <div className="lg:col-span-2 xl:col-span-1"><AnalysisPanel info={info} ready={status === 'ready'}/></div>
      <div className="lg:col-span-2 xl:col-span-3"><ViewerToolbar state={view} ready={status === 'ready'} hasLigand={available.ligand} onToggle={toggle} onReset={reset} onDownload={download}/></div>
    </main>
    <footer className="flex flex-wrap justify-between gap-2 px-1 pt-4 text-[10px] text-slate-600"><span>DeepPLCS / Structure Visualizer</span><span>PDB <span className="text-teal-400">●</span> &nbsp; Mol* 3D &nbsp; · &nbsp; Local workspace</span></footer>
  </div>
}
export default App
