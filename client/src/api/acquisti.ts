import { del, get, patch, post } from './http'
import type { Acquisto, ModificaAcquisto, NuovoAcquisto } from './types'

export const getAcquisti = (astaId: number) => get<Acquisto[]>(`/aste/${astaId}/acquisti`)

export const createAcquisto = (astaId: number, dati: NuovoAcquisto) =>
  post<Acquisto>(`/aste/${astaId}/acquisti`, dati)

// Riassegna: cambia fantallenatore e/o crediti.
export const updateAcquisto = (id: number, modifiche: ModificaAcquisto) =>
  patch<Acquisto>(`/acquisti/${id}`, modifiche)

// Annulla l'acquisto.
export const deleteAcquisto = (id: number) => del(`/acquisti/${id}`)
