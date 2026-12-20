export type Inclus = { icone: string; titre: string; description: string }
export type Etape = { jour: string; description: string }

export const parseLines = (t: string) =>
  t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)

export function parseInclus(t: string): Inclus[] {
  return parseLines(t).map((l) => {
    const [icone = '', titre = '', ...rest] = l.split('|').map((s) => s.trim())
    return { icone, titre, description: rest.join('|') }
  })
}

export function parseProgramme(t: string): Etape[] {
  return parseLines(t).map((l) => {
    const [jour = '', ...rest] = l.split('|').map((s) => s.trim())
    return { jour, description: rest.join('|') }
  })
}

export const inclusToText = (a: Inclus[]) => a.map((i) => `${i.icone}|${i.titre}|${i.description}`).join('\n')
export const progToText = (a: Etape[]) => a.map((e) => `${e.jour}|${e.description}`).join('\n')
export const linesToText = (a: string[]) => a.join('\n')

export const asInclus = (j: unknown): Inclus[] => (Array.isArray(j) ? (j as Inclus[]) : [])
export const asProgramme = (j: unknown): Etape[] => (Array.isArray(j) ? (j as Etape[]) : [])
export const asLines = (j: unknown): string[] => (Array.isArray(j) ? (j as string[]) : [])