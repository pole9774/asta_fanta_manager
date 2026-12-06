import { useState } from 'react'
import type { FormEvent } from 'react'
import { createAcquisto } from '../api'
import type { Acquisto, Fantallenatore, Giocatore } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

interface Props {
  giocatore: Giocatore
  fantallenatori: Fantallenatore[]
  onAssegnato: (acquisto: Acquisto) => void
  onAnnulla: () => void
}

// Le regole della rosa (posti per ruolo, crediti) le controlla il server: il suo 409 compare qui.
function FormAssegna({ giocatore, fantallenatori, onAssegnato, onAnnulla }: Props) {
  const [fantallenatoreId, setFantallenatoreId] = useState('')
  const [crediti, setCrediti] = useState('')
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  async function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setInCorso(true)
    setErrore(null)
    try {
      onAssegnato(
        await createAcquisto(giocatore.astaId, {
          giocatoreId: giocatore.id,
          fantallenatoreId: Number(fantallenatoreId),
          crediti: Number(crediti),
        }),
      )
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  if (fantallenatori.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className={classi.testoSecondario}>Quest'asta non ha ancora fantallenatori a cui assegnare il giocatore.</p>
        <div className="flex justify-end">
          <button type="button" className={classi.pulsanteSecondario} onClick={onAnnulla}>
            Chiudi
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <label className={classi.etichetta}>
        Fantallenatore
        <select
          className={classi.input}
          value={fantallenatoreId}
          onChange={(e) => setFantallenatoreId(e.target.value)}
          required
        >
          <option value="" disabled>
            Scegli...
          </option>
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
      <div className="flex justify-end gap-2">
        <button type="button" className={classi.pulsanteSecondario} onClick={onAnnulla} disabled={inCorso}>
          Annulla
        </button>
        <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
          Assegna
        </button>
      </div>
    </form>
  )
}

export default FormAssegna
