import type { StructureSource } from '../data/demoData'
import { FileIcon, LockIcon, UploadIcon } from './icons'
interface Props { source: StructureSource | null; busy: boolean; onOpenPdb: () => void }
export function StructurePanel({ source, busy, onOpenPdb }: Props) {
  return <aside className="scroll-thin flex h-full flex-col gap-7 overflow-y-auto bg-chrome p-5 lg:p-6" aria-label="Workspace">
    <section>
      <div className="mb-3 flex items-center justify-between"><h2 className="label">Structure file</h2>{source && <span className="rounded bg-raised px-2.5 py-1 text-base text-ink-3">1</span>}</div>
      {source
        ? <div className="flex items-start gap-3.5 rounded-xl border border-accent/25 bg-accent/[.06] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent"><FileIcon width={20} height={20}/></div>
            <div className="min-w-0"><p className="truncate text-xl font-semibold text-ink" title={source.name}>{source.name}</p><p className="mt-1 text-lg text-ink-3">PDB/PDBQT · Local file</p></div>
          </div>
        : <button type="button" onClick={onOpenPdb} disabled={busy} className="group flex w-full flex-col items-center gap-2.5 rounded-xl border border-dashed border-line-strong px-4 py-7 text-center hover:border-accent/50 hover:bg-accent/[.04]">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-raised text-ink-3 group-hover:text-accent"><UploadIcon width={20} height={20}/></span>
            <span className="text-xl font-medium text-ink-2">No structure yet</span>
            <span className="text-lg leading-8 text-ink-3">타깃 또는 도킹 결과 PDB/PDBQT를<br/>선택하세요</span>
          </button>}
      {source && <button className="btn btn-ghost mt-3 w-full" disabled={busy} onClick={onOpenPdb}><UploadIcon/>다른 PDB 열기</button>}
    </section>
    <section>
      <h2 className="label mb-3.5">Color legend</h2>
      <ul className="space-y-4 text-lg text-ink-2">
        <li className="flex items-center gap-3"><span className="h-3 w-3 rounded-full bg-[#54d7c0]"/>Cartoon · polymer</li>
        <li className="flex items-center gap-3"><span className="h-3 w-3 rounded-full bg-[#54b6cf]/60 ring-1 ring-[#54b6cf]"/>Surface · polymer</li>
        <li className="flex items-center gap-3"><span className="flex h-3 w-3 overflow-hidden rounded-full"><span className="w-1/3 bg-[#909090]"/><span className="w-1/3 bg-[#ff3030]"/><span className="w-1/3 bg-[#3050f8]"/></span>Ligand · by element</li>
      </ul>
    </section>
    <div className="mt-auto flex gap-3 rounded-xl bg-raised/60 p-4 text-lg leading-8 text-ink-3"><LockIcon className="mt-1 shrink-0 text-ink-2" width={18} height={18}/><p>선택한 파일은 브라우저 안에서만 처리되며 외부 서버로 업로드되지 않습니다.</p></div>
  </aside>
}
