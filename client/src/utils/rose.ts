import type { Acquisto, Fantallenatore, TipoAsta } from '../api'
import { ruoliAsta } from './ruoli'

export interface Conteggio {
  etichetta: string
  ruolo: string | null
  n: number
  min: number
  max: number
}

export interface StatoRosa {
  spesi: number
  residui: number
  conteggi: Conteggio[]
  completa: boolean
  maxProssimo: number
}

export function statoRosa(tipo: TipoAsta, f: Fantallenatore, acquisti: Acquisto[]): StatoRosa {
  const spesi = acquisti.reduce((totale, a) => totale + a.crediti, 0)
  const residui = f.maxCrediti - spesi
  const quanti = (ruolo: string) => acquisti.filter((a) => a.ruolo.toUpperCase() === ruolo).length

  let conteggi: Conteggio[]
  if (tipo === 'classic') {
    const posti = { P: f.classicP, D: f.classicD, C: f.classicC, A: f.classicA }
    conteggi = (['P', 'D', 'C', 'A'] as const).map((r) => ({
      etichetta: r,
      ruolo: r,
      n: quanti(r),
      min: posti[r],
      max: posti[r],
    }))
  } else {
    const portieri = quanti('P')
    conteggi = [
      { etichetta: 'P', ruolo: 'P', n: portieri, min: f.mantraPMin, max: f.mantraPMax },
      { etichetta: 'Mov', ruolo: null, n: acquisti.length - portieri, min: f.mantraMovMin, max: f.mantraMovMax },
    ]
  }

  const daRiempire = conteggi.reduce((totale, c) => totale + Math.max(0, c.min - c.n), 0)
  const candidati = conteggi
    .filter((c) => c.n < c.max)
    .map((c) => residui - daRiempire + (c.n < c.min ? 1 : 0))

  return {
    spesi,
    residui,
    conteggi,
    completa: candidati.length === 0,
    maxProssimo: Math.max(0, ...candidati),
  }
}

export function ordinaRosa(tipo: TipoAsta, acquisti: Acquisto[]): Acquisto[] {
  const ruoli = ruoliAsta(tipo)
  const posizione = (a: Acquisto) => {
    const i = ruoli.indexOf(tipo === 'classic' ? a.ruolo.toUpperCase() : a.ruolo)
    return i < 0 ? ruoli.length : i
  }
  return [...acquisti].sort(
    (a, b) => posizione(a) - posizione(b) || b.crediti - a.crediti || a.nome.localeCompare(b.nome, 'it'),
  )
}
