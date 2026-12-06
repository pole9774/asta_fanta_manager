import type { Acquisto, Asta, Fantallenatore } from '../api'
import { ordinaRosa, statoRosa } from './rose'
import { ruoliGiocatore } from './ruoli'

export function testoAcquisti(asta: Asta, fantallenatori: Fantallenatore[], acquisti: Acquisto[]): string {
  const rose = fantallenatori.map((f) => {
    const suoi = acquisti.filter((a) => a.fantallenatoreId === f.id)
    return {
      f,
      stato: statoRosa(asta.tipo, f, suoi),
      righe: ordinaRosa(asta.tipo, suoi).map((a) => ({
        ruoli: ruoliGiocatore(asta.tipo, a).join('/'),
        nome: a.nome,
        squadra: a.squadra,
        crediti: String(a.crediti),
      })),
    }
  })

  const tutte = rose.flatMap((r) => r.righe)
  const larghezza = (campo: 'ruoli' | 'nome' | 'squadra' | 'crediti') =>
    Math.max(0, ...tutte.map((r) => r[campo].length))
  const l = {
    ruoli: larghezza('ruoli'),
    nome: larghezza('nome'),
    squadra: larghezza('squadra'),
    crediti: larghezza('crediti'),
  }
  const riga = (r: (typeof tutte)[number]) =>
    [
      r.ruoli.padEnd(l.ruoli),
      r.nome.padEnd(l.nome),
      r.squadra.padEnd(l.squadra),
      r.crediti.padStart(l.crediti),
    ].join('  ')

  const blocchi = rose.map(({ f, stato, righe }) =>
    [
      `== ${f.nome} · spesi ${stato.spesi} · residui ${stato.residui} ==`,
      ...(righe.length === 0 ? ['(nessun acquisto)'] : righe.map(riga)),
    ].join('\n'),
  )

  const intestazione = `${asta.nome} (${asta.tipo}) · esportato il ${new Date().toLocaleString('it-IT')}`
  return [intestazione, ...blocchi].join('\n\n') + '\n'
}

export function nomeFileAsta(asta: Asta): string {
  return `${asta.nome.trim().replace(/[\\/:*?"<>|\s]+/g, '_') || 'asta'}.txt`
}

export function scaricaTesto(nomeFile: string, testo: string) {
  const url = URL.createObjectURL(new Blob([testo], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nomeFile
  link.click()
  setTimeout(() => URL.revokeObjectURL(url))
}
