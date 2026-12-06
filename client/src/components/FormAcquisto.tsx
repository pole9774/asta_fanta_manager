import { useState } from 'react'
import type { FormEvent } from 'react'
import { deleteAcquisto, updateAcquisto } from '../api'
import type { Acquisto, Fantallenatore, ModificaAcquisto, TipoAsta } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'
import { ruoliGiocatore, stileRuolo } from '../utils/ruoli'
import { logoSquadra } from '../utils/squadre'

interface Props {
  acquisto: Acquisto
  tipo: TipoAsta
  fantallenatori: Fantallenatore[]
  onModificato: (acquisto: Acquisto) => void
  onAnnullato: (id: number) => void
  onChiudi: () => void
}

function FormAcquisto({ acquisto, tipo, fantallenatori, onModificato, onAnnullato, onChiudi }: Props) {
  const [fantallenatoreId, setFantallenatoreId] = useState(String(acquisto.fantallenatoreId))
  const [crediti, setCrediti] = useState(String(acquisto.crediti))
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  async function esegui(azione: () => Promise<void>) {
    setInCorso(true)
    setErrore(null)
    try {
      await azione()
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const modifiche: ModificaAcquisto = {}
    if (Number(fantallenatoreId) !== acquisto.fantallenatoreId) modifiche.fantallenatoreId = Number(fantallenatoreId)
    if (Number(crediti) !== acquisto.crediti) modifiche.crediti = Number(crediti)
    if (Object.keys(modifiche).length === 0) {
      onChiudi()
      return
    }
    void esegui(async () => onModificato(await updateAcquisto(acquisto.id, modifiche)))
  }

  function annullaAcquisto() {
    if (!window.confirm(`Annullare l'acquisto di "${acquisto.nome}"? Il giocatore torna acquistabile.`)) return
    void esegui(async () => {
      await deleteAcquisto(acquisto.id)
      onAnnullato(acquisto.id)
    })
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <div className={`flex items-center gap-1.5 text-sm ${classi.testoSecondario}`}>
        {ruoliGiocatore(tipo, acquisto).map((r) => (
          <span key={r} className={`${classi.badge} ${stileRuolo(tipo, r).pieno}`}>
            {r}
          </span>
        ))}
        <span aria-hidden="true">·</span>
        <img src={logoSquadra(acquisto.squadra)} alt="" className="h-4 w-4 object-contain" />
        <span>{acquisto.squadra}</span>
      </div>
      <label className={classi.etichetta}>
        Fantallenatore
        <select className={classi.input} value={fantallenatoreId} onChange={(e) => setFantallenatoreId(e.target.value)}>
          {fantallenatori.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nome}
            </option>
          ))}
        </select>
      </label>
      <label className={classi.etichetta}>
        Crediti
        <input
          className={classi.input}
          type="number"
          min={1}
          value={crediti}
          onChange={(e) => setCrediti(e.target.value)}
          required
        />
      </label>
      {errore && <p className={classi.errore}>{errore}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={classi.pulsantePericolo} onClick={annullaAcquisto} disabled={inCorso}>
          Annulla acquisto
        </button>
        <div className="ml-auto flex gap-2">
          <button type="button" className={classi.pulsanteSecondario} onClick={onChiudi} disabled={inCorso}>
            Chiudi
          </button>
          <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
            Salva
          </button>
        </div>
      </div>
    </form>
  )
}

export default FormAcquisto
