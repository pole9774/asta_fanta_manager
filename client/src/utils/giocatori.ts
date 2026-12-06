import type { Giocatore } from '../api'

const confronta = (a: string, b: string) => a.localeCompare(b, 'it', { sensitivity: 'base' })

// Il server non ordina: classificati per posizione, gli altri per squadra e poi per nome.
export function ordinaGiocatori(lista: Giocatore[]) {
  const classificati = lista
    .filter((g) => g.indexRuolo !== null)
    .sort((a, b) => (a.indexRuolo ?? 0) - (b.indexRuolo ?? 0))
  const nonClassificati = lista
    .filter((g) => g.indexRuolo === null)
    .sort((a, b) => confronta(a.squadra, b.squadra) || confronta(a.nome, b.nome))
  return { classificati, nonClassificati }
}

// Dopo una cancellazione, come fa il server: i classificati dopo quello rimosso salgono di una posizione.
export function rimuoviGiocatore(lista: Giocatore[], rimosso: Giocatore): Giocatore[] {
  const indice = rimosso.indexRuolo
  return lista
    .filter((g) => g.id !== rimosso.id)
    .map((g) => (indice !== null && g.indexRuolo !== null && g.indexRuolo > indice ? { ...g, indexRuolo: g.indexRuolo - 1 } : g))
}

// Nuovo ordine dei classificati (dopo un drag and drop) con le posizioni rinumerate 1..n.
export function rinumera(classificati: Giocatore[]): Giocatore[] {
  return classificati.map((g, i) => ({ ...g, indexRuolo: i + 1 }))
}
