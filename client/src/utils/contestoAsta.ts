import { useOutletContext } from 'react-router'
import type { Acquisto, Asta, Fantallenatore } from '../api'

export interface ContestoAsta {
  asta: Asta
  fantallenatori: Fantallenatore[]
  acquisti: Acquisto[]
  onFantallenatoreCreato: (f: Fantallenatore) => void
  onFantallenatoreModificato: (f: Fantallenatore) => void
  onFantallenatoreEliminato: (id: number) => void
  onAcquistoCreato: (a: Acquisto) => void
  onAcquistoModificato: (a: Acquisto) => void
  onAcquistoAnnullato: (id: number) => void
  onRuoloScelto: (ruolo: string) => void
}

export const useContestoAsta = () => useOutletContext<ContestoAsta>()
