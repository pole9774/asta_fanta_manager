import { useState } from 'react'
import type { FormEvent } from 'react'
import { importaGiocatori } from '../api'
import type { EsitoImportazioneGiocatori } from '../api'
import { classi } from '../utils/classi'
import { ErroreFile, testoErrore } from '../utils/errori'
import { leggiListaGiocatori } from '../utils/excel'
import EsitoImportazione from './EsitoImportazione'

interface Props {
  astaId: number
  onImportato: () => void
  onChiudi: () => void
}

function FormImportaGiocatori({ astaId, onImportato, onChiudi }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [esito, setEsito] = useState<(EsitoImportazioneGiocatori & { fuoriLista: number }) | null>(null)

  async function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return
    setInCorso(true)
    setErrore(null)
    try {
      const { giocatori, fuoriLista } = await leggiListaGiocatori(file)
      if (giocatori.length === 0) {
        throw new ErroreFile('Nel file non ci sono giocatori in lista da importare')
      }
      setEsito({ ...(await importaGiocatori(astaId, giocatori)), fuoriLista })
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
          ['Giocatori importati', esito.importati],
          ['Già presenti nell\'asta', esito.giaPresenti],
          ['Fuori lista (non importati)', esito.fuoriLista],
          ['Scartati', esito.scartati.length],
        ]}
        dettagli={esito.scartati.map((s) => `${s.nome}: ${s.motivo}`)}
        onChiudi={onChiudi}
      />
    )
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <p className={`text-sm ${classi.testoSecondario}`}>
        Lista dei calciatori in Excel: dalla seconda riga, nome in B, fuori lista (*) in C, squadra in D, ruolo classic
        in F e mantra in G. I giocatori già presenti nell'asta non vengono importati di nuovo.
      </p>
      <label className={classi.etichetta}>
        File
        <input
          className={classi.input}
          type="file"
          accept=".xlsx"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          required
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

export default FormImportaGiocatori
