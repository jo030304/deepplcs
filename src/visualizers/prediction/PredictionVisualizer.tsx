import { useMemo } from 'react'
import { MolstarViewer, type PocketSpec } from '../../components/MolstarViewer'
import type { StructureInfo, StructureSource } from '../../data/demoData'

export interface PredictionVisualizerProps {
  source: StructureSource
  variantKey?: string
  onLoaded: (info: StructureInfo, hasLigand: boolean) => void
  onError: (message: string) => void
}

// A lightweight dbALP-style preview: one positive region and one negative region.
// These small hard-coded residue pairs stand in for prediction output until
// the backend supplies per-click residue coordinates.
const predictionVariants = [
  { red: [43], blue: [39] },
  { red: [64], blue: [40] },
  { red: [68], blue: [41] },
  { red: [29], blue: [88] },
  { red: [72], blue: [153] },
  { red: [156], blue: [160] },
]

function variantIndex(key: string) {
  // The key ends with the revision that only changes when a different
  // heatmap cell is selected. Using it directly avoids hash collisions
  // where two different cells accidentally rendered the same pair of spots.
  const revision = Number(key.slice(key.lastIndexOf(':') + 1))
  if (Number.isFinite(revision)) return ((revision % predictionVariants.length) + predictionVariants.length) % predictionVariants.length
  return [...key].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7) % predictionVariants.length
}

function regionsFor(key = 'default'): PocketSpec[] {
  const variant = predictionVariants[variantIndex(key)]
  return [
    { key: 'prediction-red', label: 'Prediction +', tone: 'prediction-red', color: 0xd9504a, residues: variant.red, radius: 3 },
    { key: 'prediction-blue', label: 'Prediction −', tone: 'prediction-blue', color: 0x2f62c9, residues: variant.blue, radius: 3 },
  ]
}

export function PredictionVisualizer({ source, variantKey = 'default', onLoaded, onError }: PredictionVisualizerProps) {
  const regions = useMemo(() => regionsFor(variantKey), [variantKey])
  return <MolstarViewer source={source} onLoaded={onLoaded} onError={onError} pockets={regions} />
}
