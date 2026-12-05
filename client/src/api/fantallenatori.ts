import { del, get, patch, post } from './http'
import type { DatiFantallenatore, Fantallenatore, ModificaFantallenatore } from './types'

export const getFantallenatori = (astaId: number) => get<Fantallenatore[]>(`/aste/${astaId}/fantallenatori`)

export const createFantallenatore = (astaId: number, dati: DatiFantallenatore) =>
  post<Fantallenatore>(`/aste/${astaId}/fantallenatori`, dati)

export const updateFantallenatore = (id: number, modifiche: ModificaFantallenatore) =>
  patch<Fantallenatore>(`/fantallenatori/${id}`, modifiche)

export const deleteFantallenatore = (id: number) => del(`/fantallenatori/${id}`)
