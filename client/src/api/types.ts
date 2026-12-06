export type TipoAsta = 'classic' | 'mantra'

export interface Asta {
  id: number
  nome: string
  tipo: TipoAsta
  nFantallenatori: number
}

export type NuovaAsta = Omit<Asta, 'id'>
export type ModificaAsta = Partial<Pick<Asta, 'nome' | 'nFantallenatori'>>

export interface Giocatore {
  id: number
  astaId: number
  nome: string
  squadra: string
  ruolo: string
  indexRuolo: number | null
  ruoloMantra: string
  note: string
  acquistato: 0 | 1
}

// Classic: solo `ruolo` (P/D/C/A). Mantra: solo `ruoloMantra` (es. "Dc/Dd"), il server crea una riga per ruolo.
export interface NuovoGiocatore {
  nome: string
  squadra: string
  ruolo?: string
  ruoloMantra?: string
  note?: string
}

// Vale per tutte le righe del giocatore (nel mantra una per ruolo).
export type ModificaGiocatore = Partial<Pick<Giocatore, 'squadra' | 'note'>>

export interface Fantallenatore {
  id: number
  astaId: number
  nome: string
  maxCrediti: number
  classicP: number
  classicD: number
  classicC: number
  classicA: number
  mantraPMin: number
  mantraPMax: number
  mantraMovMin: number
  mantraMovMax: number
}

export type DatiFantallenatore = Omit<Fantallenatore, 'id' | 'astaId'>
export type ModificaFantallenatore = Partial<DatiFantallenatore>

export interface Acquisto {
  id: number
  astaId: number
  giocatoreId: number
  fantallenatoreId: number
  crediti: number
  nome: string
  squadra: string
  ruolo: string
  ruoloMantra: string
}

export interface NuovoAcquisto {
  giocatoreId: number
  fantallenatoreId: number
  crediti: number
}

export type ModificaAcquisto = Partial<Pick<NuovoAcquisto, 'fantallenatoreId' | 'crediti'>>

export interface DettaglioErrore {
  campo: string | null
  messaggio: string
}
