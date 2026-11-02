function atomLine(record: 'ATOM' | 'HETATM', serial: number, atom: string, residue: string, chain: string, residueId: number, x: number, y: number, z: number, element: string) {
  return `${record.padEnd(6)}${serial.toString().padStart(5)} ${atom.padStart(4)} ${residue.padStart(3)} ${chain}${residueId.toString().padStart(4)}    ${x.toFixed(3).padStart(8)}${y.toFixed(3).padStart(8)}${z.toFixed(3).padStart(8)}  1.00 20.00           ${element.padStart(2)}`
}

function buildDemoPdb() {
  const lines: string[] = ['HEADER    DEEPPLCS MOLSTAR DEMO STRUCTURE', 'TITLE     SYNTHETIC KINASE POCKET WITH DOCKED LIGAND']
  let serial = 1
  const residues = ['ALA', 'LEU', 'GLY', 'LYS', 'VAL', 'PHE', 'SER', 'TYR']
  for (let residueId = 1; residueId <= 34; residueId += 1) {
    const angle = residueId * 0.62
    const x = Math.cos(angle) * 9
    const y = Math.sin(angle) * 9
    const z = residueId * 1.42
    const residue = residues[(residueId - 1) % residues.length]
    lines.push(atomLine('ATOM', serial++, 'N', residue, 'A', residueId, x - 1.2, y + .8, z - .45, 'N'))
    lines.push(atomLine('ATOM', serial++, 'CA', residue, 'A', residueId, x, y, z, 'C'))
    lines.push(atomLine('ATOM', serial++, 'C', residue, 'A', residueId, x + 1.3, y - .2, z + .42, 'C'))
    lines.push(atomLine('ATOM', serial++, 'O', residue, 'A', residueId, x + 2.1, y - .8, z + .15, 'O'))
    if (residue !== 'GLY') lines.push(atomLine('ATOM', serial++, 'CB', residue, 'A', residueId, x - .55, y - 1.35, z + 1.02, 'C'))
  }

  const ligandCenter = { x: 1.5, y: -1.2, z: 22.5 }
  const ligand = [
    ['C1', 'C', 0, 0, 0], ['C2', 'C', 1.45, .35, .15], ['N1', 'N', 2.25, 1.45, .55], ['C3', 'C', 1.35, 2.35, .8],
    ['C4', 'C', -.1, 2.05, .45], ['O1', 'O', -.95, 2.95, .75], ['C5', 'C', -.85, .65, .1], ['N2', 'N', .05, -.8, -.65],
  ] as const
  const ligandSerials: number[] = []
  for (const [name, element, dx, dy, dz] of ligand) {
    ligandSerials.push(serial)
    lines.push(atomLine('HETATM', serial++, name, 'LIG', 'A', 101, ligandCenter.x + dx, ligandCenter.y + dy, ligandCenter.z + dz, element))
  }
  const bonds = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 0], [0, 4]]
  for (const [from, to] of bonds) lines.push(`CONECT${ligandSerials[from].toString().padStart(5)}${ligandSerials[to].toString().padStart(5)}`)
  lines.push('END')
  return lines.join('\n')
}

export const demoPdb = buildDemoPdb()
