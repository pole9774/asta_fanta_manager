import type { Giocatore } from '../api'

const confronta = (a: string, b: string) => a.localeCompare(b, 'it', { sensitivity: 'base' })

export function ordinaGiocatori(lista: Giocatore[]) {
  const classificati = lista
    .filter((g) => g.indexRuolo !== null)
    .sort((a, b) => (a.indexRuolo ?? 0) - (b.indexRuolo ?? 0))
  const nonClassificati = lista
    .filter((g) => g.indexRuolo === null)
    .sort((a, b) => confronta(a.squadra, b.squadra) || confronta(a.nome, b.nome))
  return { classificati, nonClassificati }
}

export function rimuoviGiocatore(lista: Giocatore[], rimosso: Giocatore): Giocatore[] {
  const indice = rimosso.indexRuolo
  return lista
    .filter((g) => g.id !== rimosso.id)
    .map((g) => (indice !== null && g.indexRuolo !== null && g.indexRuolo > indice ? { ...g, indexRuolo: g.indexRuolo - 1 } : g))
}

export function rinumera(classificati: Giocatore[]): Giocatore[] {
  return classificati.map((g, i) => ({ ...g, indexRuolo: i + 1 }))
}
