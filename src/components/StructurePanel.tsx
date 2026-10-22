import { useRef } from 'react'
import type { StructureSource } from '../data/demoData'
interface Props { source: StructureSource; busy: boolean; hasPocket: boolean; onPdb: (file: File) => void; onPocket: (file: File) => void; onDemo: () => void }
export function StructurePanel({ source, busy, hasPocket, onPdb, onPocket, onDemo }: Props) {
  const pdb = useRef<HTMLInputElement>(null), pocket = useRef<HTMLInputElement>(null)
  return <aside className="panel flex flex-col p-5">
    <div className="mb-6 flex items-center justify-between"><h2 className="text-sm font-semibold">Workspace</h2><span className="eyebrow">01</span></div>
    <p className="eyebrow mb-3">Structure files</p>
    <div className="rounded-xl border border-teal-700/60 bg-teal-950/40 p-4">
      <div className="mb-3 flex items-center gap-2 text-xs text-teal-300"><span className="h-2 w-2 rounded-full bg-teal-400"/>Target structure</div>
      <p className="break-all text-sm font-medium text-slate-100">{source.name}</p>
      <p className="mt-2 text-[11px] text-slate-400">PDB · {source.text === undefined ? 'Demo structure' : 'Local file'}</p>
    </div>
    <button className="control mt-3 w-full" disabled={busy} onClick={() => pdb.current?.click()}>＋ Open PDB</button>
    <input ref={pdb} type="file" accept=".pdb,.ent" className="hidden" aria-label="PDB 파일 선택" onChange={e => { const file = e.target.files?.[0]; if (file) onPdb(file); e.target.value = '' }}/>
    <button className="mt-3 text-xs text-slate-400 hover:text-teal-300" disabled={busy} onClick={onDemo}>데모 구조 다시 열기</button>
    <div className="my-6 border-t border-slate-700/60"/>
    <p className="eyebrow mb-3">Binding pocket</p>
    <div className="rounded-xl border border-dashed border-slate-700 p-4">
      <p className="text-xs text-slate-300">{hasPocket ? '포켓 잔기 목록 연결됨' : '포켓 정보를 추가해 주세요'}</p>
      <p className="mt-2 text-[11px] leading-5 text-slate-500">체인과 잔기 번호가 담긴 JSON으로 결합 부위를 강조합니다.</p>
      <button className="control mt-4 w-full" disabled={busy} onClick={() => pocket.current?.click()}>Open pocket JSON</button>
      <input ref={pocket} type="file" accept=".json" className="hidden" aria-label="포켓 JSON 선택" onChange={e => { const file = e.target.files?.[0]; if (file) onPocket(file); e.target.value = '' }}/>
    </div>
    <div className="mt-auto pt-8"><span className="eyebrow">Local workspace</span><p className="mt-2 text-[11px] leading-5 text-slate-500">선택한 파일은 브라우저에서 처리됩니다. 외부 서버로 업로드하지 않습니다.</p></div>
  </aside>
}
