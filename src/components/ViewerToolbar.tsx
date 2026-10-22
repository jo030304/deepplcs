import type { ComponentType, SVGProps } from 'react'
import type { ViewerState } from '../data/demoData'
import { CartoonIcon, DownloadIcon, LigandIcon, SurfaceIcon } from './icons'
interface Props { state: ViewerState; ready: boolean; hasLigand: boolean; onToggle: (key: keyof ViewerState) => void; onDownload: () => void }
export function ViewerToolbar({ state, ready, hasLigand, onToggle, onDownload }: Props) {
  const controls: [keyof ViewerState, string, boolean, ComponentType<SVGProps<SVGSVGElement>>][] = [['cartoon', 'Cartoon', true, CartoonIcon], ['surface', 'Surface', true, SurfaceIcon], ['ligand', 'Ligand', hasLigand, LigandIcon]]
  return <div className="glass flex w-max items-center gap-1 rounded-xl p-1" role="toolbar" aria-label="구조 표현 컨트롤">
    {controls.map(([key, label, available, Icon]) => <button key={key} className="seg" disabled={!ready || !available} aria-pressed={available && state[key]} title={!available ? `${label} 데이터가 없습니다` : `${label} 표시 전환`} onClick={() => onToggle(key)}><Icon width={15} height={15}/><span className="hidden sm:inline">{label}</span></button>)}
    <span className="mx-1 h-5 border-l border-white/10"/>
    <button className="seg" disabled={!ready} onClick={onDownload} title="PDB 다운로드"><DownloadIcon width={15} height={15}/><span className="hidden sm:inline">Download</span></button>
  </div>
}
