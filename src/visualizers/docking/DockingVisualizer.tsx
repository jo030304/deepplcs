import { useMemo } from 'react'
import { MolstarViewer, type PocketSpec, type ShowcaseStyle } from '../../components/MolstarViewer'
import type { StructureInfo, StructureSource } from '../../data/demoData'
import { pocketIds, getPocketPalette } from '../../data/pocketPalette'

export interface DockingVisualizerProps {
  source: StructureSource
  protein?: string
  activePocket: string
  onLoaded: (info: StructureInfo, hasLigand: boolean) => void
  onError: (message: string) => void
  surfaceResolution?: number
  showcaseStyle?: ShowcaseStyle
}

const pocketStyles = pocketIds.map(key => ({ key, label: `Pocket ${key}`, tone: key, color: getPocketPalette(key).value, radius: key === 'A' ? 8 : 6 }))

// One anchor residue per hard-coded pocket, using the residue numbering in each supplied receptor PDBQT.
// The first anchor is the primary kinase-pocket area for the kinase-domain structures.
const pocketAnchors: Record<string, number[]> = {
  EGFR: [719, 746, 790, 793, 800, 820, 837, 855, 867, 943],
  ALK: [1093, 1115, 1150, 1152, 1196, 1199, 1200, 1276, 1277, 1280],
  VEGFR2: [840, 868, 889, 916, 917, 919, 1046, 1047, 1050, 1100],
  PDGFRB: [20, 39, 50, 61, 72, 83, 92, 98, 102, 215],
  Src: [277, 295, 338, 341, 360, 378, 404, 405, 416, 517],
  Abl1: [253, 271, 315, 318, 340, 350, 360, 381, 382, 405],
  MET: [1055, 1088, 1092, 1110, 1160, 1165, 1228, 1229, 1230, 1270],
  RET: [715, 735, 758, 762, 804, 806, 892, 893, 900, 940],
  FGFR1: [480, 500, 514, 516, 561, 568, 571, 623, 624, 640],
  KIT: [574, 596, 623, 625, 654, 670, 673, 810, 811, 815],
}

function regionsForProtein(protein = 'EGFR'): PocketSpec[] {
  const anchors = pocketAnchors[protein] ?? pocketAnchors.EGFR
  return pocketStyles.map((style, index) => ({ ...style, residues: [anchors[index]!] }))
}

export function DockingVisualizer({ source, protein = 'EGFR', activePocket, onLoaded, onError, surfaceResolution = .7, showcaseStyle = 'cartoon' }: DockingVisualizerProps) {
  const regions = useMemo(() => regionsForProtein(protein), [protein])
  return <MolstarViewer source={source} onLoaded={onLoaded} onError={onError} pockets={regions} activePocket={activePocket} surfaceResolution={surfaceResolution} showcaseStyle={showcaseStyle} />
}
