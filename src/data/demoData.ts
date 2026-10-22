export interface StructureSource { name: string; url?: string; text?: string }
export interface StructureInfo { atoms: number; residues: number; chains: string[]; heteroResidues: string[]; text: string }
export interface ViewerState { cartoon: boolean; surface: boolean; ligand: boolean }
export const initialView: ViewerState = { cartoon: true, surface: false, ligand: true }
export function inspectPdb(text: string): StructureInfo {
  const residues = new Set<string>(), chains = new Set<string>(), hetero = new Set<string>()
  let atoms = 0
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('ENDMDL')) break
    if (!/^(ATOM {2}|HETATM)/.test(line)) continue
    if (line.length < 54 || [30, 38, 46].some(i => !line.slice(i, i + 8).trim() || !Number.isFinite(Number(line.slice(i, i + 8))))) throw new Error('유효하지 않은 PDB 원자 좌표입니다.')
    atoms++
    const chain = line.slice(21, 22).trim(), name = line.slice(17, 20).trim()
    if (line.startsWith('ATOM')) { chains.add(chain || '(blank)'); residues.add(line.slice(21, 27)) }
    else if (!['HOH', 'WAT', 'DOD'].includes(name)) hetero.add(`${name} · ${chain || '—'}:${line.slice(22, 27).trim()}`)
  }
  if (!atoms) throw new Error('PDB 파일에서 원자 좌표를 찾을 수 없습니다.')
  return { atoms, residues: residues.size, chains: [...chains], heteroResidues: [...hetero], text }
}

