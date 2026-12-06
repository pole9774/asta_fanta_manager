import { useState } from 'react'
import type { FormEvent } from 'react'
import { importaNote } from '../api'
import type { EsitoImportazioneNote } from '../api'
import { classi } from '../utils/classi'
import { ErroreFile, testoErrore } from '../utils/errori'
import { leggiStatistiche, stagioneDaNomeFile } from '../utils/excel'
import EsitoImportazione from './EsitoImportazione'

interface Props {
  astaId: number
  onImportato: () => void
  onChiudi: () => void
}

function FormImportaStatistiche({ astaId, onImportato, onChiudi }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [stagione, setStagione] = useState('')
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [esito, setEsito] = useState<EsitoImportazioneNote | null>(null)

  function scegliFile(scelto: File | null) {
    setFile(scelto)
    if (scelto && stagione.trim() === '') {
      setStagione(stagioneDaNomeFile(scelto.name))
    }
  }

  async function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return
    setInCorso(true)
    setErrore(null)
    try {
      const note = await leggiStatistiche(file, stagione.trim())
      if (note.length === 0) {
        throw new ErroreFile('Nel file non ci sono statistiche da importare')
      }
      setEsito(await importaNote(astaId, note))
      onImportato()
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  if (esito) {
    return (
      <EsitoImportazione
        voci={[
          ['Note scritte', esito.aggiornati],
          ['Giocatori con una nota già presente (non toccati)', esito.giaConNote],
          ["Giocatori del file che non sono nell'asta", esito.nonTrovati],
        ]}
        onChiudi={onChiudi}
      />
    )
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <p className={`text-sm ${classi.testoSecondario}`}>
        Statistiche in Excel (primo foglio): diventano la nota dei giocatori dell'asta con lo stesso nome, solo se la
        loro nota è ancora vuota.
      </p>
      <label className={classi.etichetta}>
        File
        <input
          className={classi.input}
          type="file"
          accept=".xlsx"
          onChange={(e) => scegliFile(e.target.files?.[0] ?? null)}
          required
        />
      </label>
      <label className={classi.etichetta}>
        Stagione
        <input
          className={classi.input}
          value={stagione}
          onChange={(e) => setStagione(e.target.value)}
          placeholder="es. 2026-27"
          required
          maxLength={50}
        />
      </label>
      {errore && <p className={classi.errore}>{errore}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={classi.pulsanteSecondario} onClick={onChiudi} disabled={inCorso}>
          Annulla
        </button>
        <button type="submit" className={classi.pulsantePrimario} disabled={inCorso || !file}>
          {inCorso ? 'Importazione...' : 'Importa'}
        </button>
      </div>
    </form>
  )
}

export default FormImportaStatistiche
