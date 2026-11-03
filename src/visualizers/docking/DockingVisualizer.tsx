import { MolstarViewer, type PocketSpec } from '../../components/MolstarViewer'
import type { StructureInfo, StructureSource } from '../../data/demoData'

export interface DockingVisualizerProps {
  source: StructureSource
  activePocket: string
  onLoaded: (info: StructureInfo, hasLigand: boolean) => void
  onError: (message: string) => void
}

const dockingRegions: PocketSpec[] = [
  { key: 'A', label: 'Pocket A', tone: 'cyan', color: 0x16b8e3, radius: 8 },
  { key: 'B', label: 'Pocket B', tone: 'gray', residues: [39, 40, 41] },
  { key: 'C', label: 'Pocket C', tone: 'violet', color: 0x8b3ee9, residues: [153], radius: 6 },
]

export function DockingVisualizer({ source, activePocket, onLoaded, onError }: DockingVisualizerProps) {
  return <MolstarViewer source={source} onLoaded={onLoaded} onError={onError} pockets={dockingRegions} activePocket={activePocket} />
}
