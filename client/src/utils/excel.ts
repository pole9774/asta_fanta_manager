import type { CellValue, SheetData } from 'read-excel-file/browser'
import type { GiocatoreDaImportare, NotaDaImportare } from '../api'
import { ErroreFile } from './errori'

const testo = (v: CellValue | null | undefined): string => (v === null || v === undefined ? '' : String(v).trim())

function numero(v: CellValue | null | undefined): number {
  if (typeof v === 'number') return v
  const n = Number(testo(v).replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

async function leggiPrimoFoglio(file: File): Promise<SheetData> {
  try {
    const { readSheet } = await import('read-excel-file/browser')
    return await readSheet(file, 1)
  } catch {
    throw new ErroreFile('Il file non è un Excel leggibile (.xlsx)')
  }
}

export async function leggiListaGiocatori(file: File): Promise<{ giocatori: GiocatoreDaImportare[]; fuoriLista: number }> {
  const righe = await leggiPrimoFoglio(file)
  if (testo(righe[0]?.[1]).toLowerCase() !== 'nome') {
    throw new ErroreFile('Il file non sembra una lista di calciatori: nella prima riga la colonna B dovrebbe essere "Nome"')
  }

  const giocatori: GiocatoreDaImportare[] = []
  let fuoriLista = 0
  for (const riga of righe.slice(1)) {
    const nome = testo(riga[1])
    if (nome === '') continue
    if (testo(riga[2]) === '*') {
      fuoriLista++
      continue
    }
    giocatori.push({ nome, squadra: testo(riga[3]), ruolo: testo(riga[5]), ruoloMantra: testo(riga[6]) })
  }
  return { giocatori, fuoriLista }
}

export async function leggiStatistiche(file: File, stagione: string): Promise<NotaDaImportare[]> {
  const righe = await leggiPrimoFoglio(file)
  const intestazione = righe[1] ?? []
  if (testo(intestazione[3]).toLowerCase() !== 'nome' || testo(intestazione[5]).toLowerCase() !== 'pv') {
    throw new ErroreFile(
      'Il file non sembra un file di statistiche: nella seconda riga le colonne D e F dovrebbero essere "Nome" e "Pv"',
    )
  }

  const note: NotaDaImportare[] = []
  for (const riga of righe.slice(2)) {
    const nome = testo(riga[3])
    if (nome === '') continue
    const pv = numero(riga[5])
    const medie = `${numero(riga[6]).toFixed(2)}mv ${numero(riga[7]).toFixed(2)}fm`
    const dati =
      testo(riga[1]).toUpperCase() === 'P'
        ? `${pv}pv ${numero(riga[9])}gs`
        : `${pv}pv ${numero(riga[8])}g ${numero(riga[14])}a`
    note.push({ nome, note: `Stagione ${stagione}: ${dati} - ${medie}` })
  }
  return note
}

export function stagioneDaNomeFile(nomeFile: string): string {
  const trovata = nomeFile.match(/(\d{4})\D+(\d{2}|\d{4})(?!\d)/)
  return trovata ? `${trovata[1]}-${trovata[2].slice(-2)}` : ''
}
