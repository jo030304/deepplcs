import type { PocketResidue, StructureInfo } from '../data/demoData'
interface Props { info: StructureInfo | null; pocket: PocketResidue[]; hasPocket: boolean; ready: boolean }
export function AnalysisPanel({ info, pocket, hasPocket, ready }: Props) {
  return <aside className="panel p-5">
    <div className="mb-6 flex items-center justify-between"><h2 className="text-sm font-semibold">Structure insights</h2><span className="eyebrow">02</span></div>
    <p className="eyebrow mb-4">Target overview</p>
    <div className="grid grid-cols-2 gap-3">
      {[['RESIDUES', info?.residues], ['ATOMS', info?.atoms]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-950/40 p-3"><p className="text-2xl font-light text-slate-100">{value === undefined ? '—' : value.toLocaleString()}</p><p className="mt-1 text-[9px] tracking-widest text-slate-500">{label}</p></div>)}
    </div>
    <dl className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><dt className="text-slate-500">Chains</dt><dd>{info?.chains.join(', ') || '—'}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Coordinate format</dt><dd>PDB</dd></div><div className="flex justify-between"><dt className="text-slate-500">Model</dt><dd>{ready ? '1 · first model' : '—'}</dd></div></dl>
    <div className="my-6 border-t border-slate-700/60"/>
    <p className="eyebrow mb-3">Non-water hetero residues</p>
    {info?.heteroResidues.length ? <ul className="max-h-32 space-y-2 overflow-auto text-xs text-slate-300">{info.heteroResidues.map(r => <li key={r} className="rounded bg-slate-800/60 px-3 py-2">{r}</li>)}</ul> : <p className="text-xs leading-6 text-slate-500">{ready ? '현재 PDB에 리간드 정보가 없습니다.' : '구조 로딩 후 확인할 수 있습니다.'}</p>}
    <div className="my-6 border-t border-slate-700/60"/>
    <div className="mb-3 flex items-center justify-between"><p className="eyebrow">Pocket residues</p><span className="text-xs text-amber-300">{pocket.length || '—'}</span></div>
    {pocket.length ? <><div className="flex max-h-40 flex-wrap gap-2 overflow-auto">{pocket.map((r, i) => <span key={i} className="rounded border border-amber-800/40 bg-amber-950/20 px-2 py-1 text-[11px] text-amber-200">{r.chain || '—'}:{r.residue}{r.insertionCode}</span>)}</div>{ready && !hasPocket && <p className="mt-3 text-xs text-amber-300">현재 구조에 일치하는 포켓 잔기가 없습니다.</p>}</> : <p className="text-xs leading-6 text-slate-500">포켓 JSON을 열면 선택한 잔기를 확인할 수 있습니다.</p>}
    <div className="mt-7 rounded-lg bg-slate-950/40 p-3 text-[11px] leading-5 text-slate-500">이 화면은 구조 탐색용입니다. 도킹 점수와 상호작용 분석은 결과 데이터 연결 후 제공됩니다.</div>
  </aside>
}
