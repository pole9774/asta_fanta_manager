import { del, get, patch, post, put } from './http'
import type { Giocatore, ModificaGiocatore, NuovoGiocatore } from './types'

// Classificati e non, senza ordinamento.
export const getGiocatori = (astaId: number, ruolo: string) =>
  get<Giocatore[]>(`/aste/${astaId}/giocatori?${new URLSearchParams({ ruolo })}`)

// Restituisce le righe create: una nel classic, una per ruolo nel mantra.
export const createGiocatore = (astaId: number, dati: NuovoGiocatore) =>
  post<Giocatore[]>(`/aste/${astaId}/giocatori`, dati)

// Questi due restituiscono tutti i giocatori del ruolo, perché cambiano anche le posizioni degli altri.
export const spostaGiocatore = (id: number, indexRuolo: number) =>
  put<Giocatore[]>(`/giocatori/${id}/index-ruolo`, { indexRuolo })

export const setClassificato = (id: number, classificato: boolean) =>
  put<Giocatore[]>(`/giocatori/${id}/classificato`, { classificato })

// Squadra e/o note, su tutte le righe del giocatore; restituisce la riga `id`.
export const updateGiocatore = (id: number, modifiche: ModificaGiocatore) =>
  patch<Giocatore>(`/giocatori/${id}`, modifiche)

// Cancella tutte le righe del giocatore.
export const deleteGiocatore = (id: number) => del(`/giocatori/${id}`)
