export interface StructureSource { name: string; url?: string; text?: string }
export interface PocketResidue { chain: string; residue: number; insertionCode?: string }
export interface StructureInfo { atoms: number; residues: number; chains: string[]; heteroResidues: string[]; text: string }
export interface ViewerState { cartoon: boolean; surface: boolean; ligand: boolean; pocket: boolean }
export const initialView: ViewerState = { cartoon: true, surface: false, ligand: true, pocket: true }
export const demoSource: StructureSource = { name: 'target.pdb', url: `${import.meta.env.BASE_URL}demo/target.pdb` }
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
export function parsePocket(text: string): PocketResidue[] {
  const data: unknown = JSON.parse(text)
  const entries = (data as { residues?: unknown })?.residues
  if (!Array.isArray(entries) || !entries.length) throw new Error('residues 배열에 chain과 residue를 입력해 주세요.')
  return entries.map((entry: unknown) => {
    const r = entry as PocketResidue
    if (!r || typeof r.chain !== 'string' || !Number.isInteger(r.residue) || (r.insertionCode !== undefined && typeof r.insertionCode !== 'string')) throw new Error('포켓 형식: { "residues": [{ "chain": "A", "residue": 42 }] }')
    return { chain: r.chain, residue: r.residue, insertionCode: r.insertionCode ?? '' }
  })
}

