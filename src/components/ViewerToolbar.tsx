import type { ViewerState } from '../data/demoData'
interface Props { state: ViewerState; ready: boolean; hasLigand: boolean; hasPocket: boolean; onToggle: (key: keyof ViewerState) => void; onReset: () => void; onDownload: () => void }
export function ViewerToolbar({ state, ready, hasLigand, hasPocket, onToggle, onReset, onDownload }: Props) {
  const controls: [keyof ViewerState, string, boolean][] = [['cartoon', 'Cartoon', true], ['surface', 'Surface', true], ['ligand', 'Ligand', hasLigand], ['pocket', 'Pocket', hasPocket]]
  return <div className="panel flex flex-wrap items-center gap-2 px-4 py-3" role="toolbar" aria-label="구조 표현 컨트롤">
    <span className="eyebrow mr-3 hidden sm:inline">Representation</span>
    {controls.map(([key, label, available]) => <button key={key} className="control" disabled={!ready || !available} aria-pressed={available && state[key]} title={!available ? `${label} 데이터가 없습니다` : `${label} 표시 전환`} onClick={() => onToggle(key)}>{label}</button>)}
    <span className="mx-1 h-5 border-l border-slate-700"/>
    <button className="control" disabled={!ready} onClick={onReset}>↺ Reset</button>
    <button className="control ml-auto" disabled={!ready} onClick={onDownload}>↓ Download PDB</button>
  </div>
}
