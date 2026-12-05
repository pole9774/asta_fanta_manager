import { del, get, post, put } from './http'
import type { Giocatore, NuovoGiocatore } from './types'

export const getGiocatori = (astaId: number, ruolo: string) =>
  get<Giocatore[]>(`/aste/${astaId}/giocatori?${new URLSearchParams({ ruolo })}`)

export const createGiocatore = (astaId: number, dati: NuovoGiocatore) =>
  post<Giocatore>(`/aste/${astaId}/giocatori`, dati)

export const spostaGiocatore = (id: number, indexRuolo: number) =>
  put<Giocatore[]>(`/giocatori/${id}/index-ruolo`, { indexRuolo })

export const setClassificato = (id: number, classificato: boolean) =>
  put<Giocatore[]>(`/giocatori/${id}/classificato`, { classificato })

export const updateNote = (id: number, note: string) => put<Giocatore>(`/giocatori/${id}/note`, { note })

export const updateSquadra = (id: number, squadra: string) => put<Giocatore>(`/giocatori/${id}/squadra`, { squadra })

export const deleteGiocatore = (id: number) => del(`/giocatori/${id}`)
