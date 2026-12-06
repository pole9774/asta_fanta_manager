import { del, get, patch, post, put } from './http'
import type {
  EsitoImportazioneGiocatori,
  EsitoImportazioneNote,
  Giocatore,
  GiocatoreDaImportare,
  ModificaGiocatore,
  NotaDaImportare,
  NuovoGiocatore,
} from './types'

export const getGiocatori = (astaId: number, ruolo: string) =>
  get<Giocatore[]>(`/aste/${astaId}/giocatori?${new URLSearchParams({ ruolo })}`)

export const createGiocatore = (astaId: number, dati: NuovoGiocatore) =>
  post<Giocatore[]>(`/aste/${astaId}/giocatori`, dati)

export const importaGiocatori = (astaId: number, giocatori: GiocatoreDaImportare[]) =>
  post<EsitoImportazioneGiocatori>(`/aste/${astaId}/giocatori/importa`, { giocatori })

export const importaNote = (astaId: number, note: NotaDaImportare[]) =>
  post<EsitoImportazioneNote>(`/aste/${astaId}/giocatori/importa-note`, { note })

export const spostaGiocatore = (id: number, indexRuolo: number) =>
  put<Giocatore[]>(`/giocatori/${id}/index-ruolo`, { indexRuolo })

export const setClassificato = (id: number, classificato: boolean) =>
  put<Giocatore[]>(`/giocatori/${id}/classificato`, { classificato })

export const updateGiocatore = (id: number, modifiche: ModificaGiocatore) =>
  patch<Giocatore>(`/giocatori/${id}`, modifiche)

export const deleteGiocatore = (id: number) => del(`/giocatori/${id}`)
