import { del, get, patch, post } from './http'
import type { Asta, ModificaAsta, NuovaAsta } from './types'

export const getAste = () => get<Asta[]>('/aste')

export const getAsta = (id: number) => get<Asta>(`/aste/${id}`)

export const createAsta = (dati: NuovaAsta) => post<Asta>('/aste', dati)

export const updateAsta = (id: number, modifiche: ModificaAsta) => patch<Asta>(`/aste/${id}`, modifiche)

export const deleteAsta = (id: number) => del(`/aste/${id}`)
