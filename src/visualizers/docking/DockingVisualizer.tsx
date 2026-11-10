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
  { key: 'B', label: 'Pocket B', tone: 'gray', color: 0x5b86d9, residues: [39, 40, 41], radius: 6 },
  { key: 'C', label: 'Pocket C', tone: 'violet', color: 0x8b3ee9, residues: [153], radius: 6 },
  { key: 'D', label: 'Pocket D', tone: 'cyan', color: 0x20b6cf, residues: [70, 71, 72], radius: 6 },
  { key: 'E', label: 'Pocket E', tone: 'gray', color: 0x6b9be8, residues: [100, 101, 102], radius: 6 },
  { key: 'F', label: 'Pocket F', tone: 'violet', color: 0x9b55e8, residues: [125, 128, 130], radius: 6 },
  { key: 'G', label: 'Pocket G', tone: 'cyan', color: 0x25c3b2, residues: [145, 147, 149], radius: 6 },
  { key: 'H', label: 'Pocket H', tone: 'gray', color: 0x5278c7, residues: [165, 168, 170], radius: 6 },
  { key: 'I', label: 'Pocket I', tone: 'violet', color: 0x7d45dc, residues: [185, 188, 190], radius: 6 },
  { key: 'J', label: 'Pocket J', tone: 'cyan', color: 0x169fc8, residues: [215, 218, 220], radius: 6 },
]

export function DockingVisualizer({ source, activePocket, onLoaded, onError }: DockingVisualizerProps) {
  return <MolstarViewer source={source} onLoaded={onLoaded} onError={onError} pockets={dockingRegions} activePocket={activePocket} />
}
