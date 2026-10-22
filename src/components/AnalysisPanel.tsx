import type { StructureInfo } from '../data/demoData'
interface Props { info: StructureInfo | null; ready: boolean }
export function AnalysisPanel({ info, ready }: Props) {
  const stats: [string, number | undefined][] = [['Residues', info?.residues], ['Atoms', info?.atoms], ['Chains', info?.chains.length]]
  const rows: [string, string][] = [['Chain IDs', info?.chains.join(', ') || '—'], ['Format', ready ? 'PDB' : '—'], ['Model', ready ? '1 (first)' : '—']]
  return <aside className="scroll-thin flex h-full flex-col gap-7 overflow-y-auto bg-chrome p-5 lg:p-6" aria-label="Structure insights">
    <section>
      <h2 className="label mb-3.5">Overview</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(88px,1fr))] gap-2.5">
        {stats.map(([label, value]) => <div key={label} className="rounded-xl border border-line bg-raised/50 px-3.5 py-3.5"><p className={`num text-2xl font-medium ${value === undefined ? 'text-ink-3' : 'text-ink'}`}>{value === undefined ? '—' : value.toLocaleString()}</p><p className="mt-1 text-[13px] text-ink-3">{label}</p></div>)}
      </div>
      <dl className="mt-4 divide-y divide-line rounded-xl border border-line text-[14px]">
        {rows.map(([dt, dd]) => <div key={dt} className="flex justify-between gap-4 px-4 py-3"><dt className="text-ink-3">{dt}</dt><dd className="num truncate text-ink-2">{dd}</dd></div>)}
      </dl>
    </section>
    <section>
      <div className="mb-3.5 flex items-center justify-between"><h2 className="label">Hetero residues</h2>{info && <span className="num rounded bg-raised px-2 py-0.5 text-xs text-ink-3">{info.heteroResidues.length}</span>}</div>
      {info?.heteroResidues.length
        ? <ul className="scroll-thin flex max-h-60 flex-wrap gap-2 overflow-auto">{info.heteroResidues.map(r => <li key={r} className="num rounded-md border border-amber-400/20 bg-amber-400/[.07] px-2.5 py-1.5 text-[13px] text-amber-200/90">{r}</li>)}</ul>
        : <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-[13px] leading-6 text-ink-3">{ready ? '물을 제외한 리간드/헤테로 잔기가 없습니다.' : '구조를 불러오면 표시됩니다.'}</p>}
    </section>
    <p className="mt-auto rounded-xl bg-raised/60 p-4 text-[13px] leading-6 text-ink-3">이 화면은 구조 탐색용입니다. 도킹 점수와 상호작용 분석은 결과 데이터 연결 후 제공됩니다.</p>
  </aside>
}
