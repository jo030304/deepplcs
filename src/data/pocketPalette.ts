export const pocketPalette = {
  A: { hex: '#06b6d4', value: 0x06b6d4 },
  B: { hex: '#2563eb', value: 0x2563eb },
  C: { hex: '#7c3aed', value: 0x7c3aed },
  D: { hex: '#14b8a6', value: 0x14b8a6 },
  E: { hex: '#22c55e', value: 0x22c55e },
  F: { hex: '#f59e0b', value: 0xf59e0b },
  G: { hex: '#f97316', value: 0xf97316 },
  H: { hex: '#ef4444', value: 0xef4444 },
  I: { hex: '#ec4899', value: 0xec4899 },
  J: { hex: '#64748b', value: 0x64748b },
} as const

export type PocketId = keyof typeof pocketPalette
export const pocketIds = Object.keys(pocketPalette) as PocketId[]

export function getPocketPalette(id: string) {
  return pocketPalette[(id as PocketId)] ?? pocketPalette.A
}
