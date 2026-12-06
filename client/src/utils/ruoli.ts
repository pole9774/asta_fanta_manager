import type { TipoAsta } from '../api'

// Copia di server/src/utils/ruoli.ts: vanno tenuti allineati.
export const RUOLI_CLASSIC = ['P', 'D', 'C', 'A'] as const
export const RUOLI_MANTRA = ['P', 'Dc', 'Dd', 'Ds', 'B', 'M', 'E', 'C', 'T', 'W', 'A', 'Pc'] as const
export const MAX_RUOLI_MANTRA = 3

export const ruoliAsta = (tipo: TipoAsta): readonly string[] => (tipo === 'classic' ? RUOLI_CLASSIC : RUOLI_MANTRA)

const NOMI_RUOLI_CLASSIC: Record<string, string> = {
  P: 'Portieri',
  D: 'Difensori',
  C: 'Centrocampisti',
  A: 'Attaccanti',
}

// Nome da mostrare per un ruolo: per esteso nel classic, la sigla così com'è nel mantra.
export const nomeRuolo = (tipo: TipoAsta, ruolo: string): string =>
  (tipo === 'classic' ? NOMI_RUOLI_CLASSIC[ruolo] : undefined) ?? ruolo

export interface StileRuolo {
  pieno: string
  leggero: string
}

const GIALLO: StileRuolo = {
  pieno: 'bg-[rgb(247,189,0)] text-white',
  leggero: 'bg-[rgb(247,189,0)]/15 hover:bg-[rgb(247,189,0)]/35',
}
const VERDE: StileRuolo = {
  pieno: 'bg-[rgb(0,199,14)] text-white',
  leggero: 'bg-[rgb(0,199,14)]/15 hover:bg-[rgb(0,199,14)]/35',
}
const AZZURRO_CLASSIC: StileRuolo = {
  pieno: 'bg-[rgb(0,153,245)] text-white',
  leggero: 'bg-[rgb(0,153,245)]/15 hover:bg-[rgb(0,153,245)]/35',
}
const AZZURRO_MANTRA: StileRuolo = {
  pieno: 'bg-[rgb(0,167,255)] text-white',
  leggero: 'bg-[rgb(0,167,255)]/15 hover:bg-[rgb(0,167,255)]/35',
}
const BLU: StileRuolo = {
  pieno: 'bg-[rgb(0,75,242)] text-white',
  leggero: 'bg-[rgb(0,75,242)]/15 hover:bg-[rgb(0,75,242)]/35',
}
const VIOLA: StileRuolo = {
  pieno: 'bg-[rgb(177,0,255)] text-white',
  leggero: 'bg-[rgb(177,0,255)]/15 hover:bg-[rgb(177,0,255)]/35',
}
const ROSSO: StileRuolo = {
  pieno: 'bg-[rgb(242,40,0)] text-white',
  leggero: 'bg-[rgb(242,40,0)]/15 hover:bg-[rgb(242,40,0)]/35',
}
// Per un ruolo non riconosciuto (il DB accetta testo libero).
const NEUTRO: StileRuolo = {
  pieno: 'bg-slate-500 text-white',
  leggero: 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600',
}

const COLORI_RUOLI: Record<TipoAsta, Record<string, StileRuolo>> = {
  classic: { P: GIALLO, D: VERDE, C: AZZURRO_CLASSIC, A: ROSSO },
  mantra: {
    P: GIALLO,
    Dc: VERDE,
    Dd: VERDE,
    Ds: VERDE,
    B: VERDE,
    M: BLU,
    E: BLU,
    C: AZZURRO_MANTRA,
    T: VIOLA,
    W: VIOLA,
    A: ROSSO,
    Pc: ROSSO,
  },
}

export const stileRuolo = (tipo: TipoAsta, ruolo: string): StileRuolo => COLORI_RUOLI[tipo][ruolo] ?? NEUTRO
