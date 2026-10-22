import type { StructureSource } from '../data/demoData'
interface Props { source: StructureSource | null; busy: boolean; onOpenPdb: () => void }
export function StructurePanel({ source, busy, onOpenPdb }: Props) {
  return <aside className="panel flex flex-col p-5">
    <div className="mb-6 flex items-center justify-between"><h2 className="text-sm font-semibold">Workspace</h2><span className="eyebrow">01</span></div>
    <p className="eyebrow mb-3">Structure files</p>
    <div className={`rounded-xl border p-4 ${source ? 'border-teal-700/60 bg-teal-950/40' : 'border-dashed border-slate-700 bg-slate-950/20'}`}>
      <div className={`mb-3 flex items-center gap-2 text-xs ${source ? 'text-teal-300' : 'text-slate-400'}`}><span className={`h-2 w-2 rounded-full ${source ? 'bg-teal-400' : 'bg-slate-600'}`}/>{source ? 'Structure loaded' : 'No structure selected'}</div>
      <p className="break-all text-sm font-medium text-slate-100">{source?.name ?? 'Upload a PDB file to begin'}</p>
      <p className="mt-2 text-[11px] text-slate-400">{source ? 'PDB · Local file' : 'Target or docking-result PDB required'}</p>
    </div>
    <button className="control mt-3 w-full" disabled={busy} onClick={onOpenPdb}>＋ Open PDB</button>
    <div className="mt-auto pt-8"><span className="eyebrow">Local workspace</span><p className="mt-2 text-[11px] leading-5 text-slate-500">선택한 파일은 브라우저에서 처리됩니다. 외부 서버로 업로드하지 않습니다.</p></div>
  </aside>
}
