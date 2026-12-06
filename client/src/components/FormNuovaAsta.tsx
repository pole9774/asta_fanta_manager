import { useState } from 'react'
import type { FormEvent } from 'react'
import { createAsta } from '../api'
import type { Asta, TipoAsta } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

interface Props {
  onCreata: (asta: Asta) => void
  onAnnulla: () => void
}

const etichetta = 'flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-400'

function FormNuovaAsta({ onCreata, onAnnulla }: Props) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState<TipoAsta>('classic')
  const [nFantallenatori, setNFantallenatori] = useState('')
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  async function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setInCorso(true)
    setErrore(null)
    try {
      onCreata(await createAsta({ nome, tipo, nFantallenatori: Number(nFantallenatori) }))
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <label className={etichetta}>
        Nome
        <input
          className={classi.input}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          maxLength={100}
        />
      </label>
      <label className={etichetta}>
        Tipo
        <select className={classi.input} value={tipo} onChange={(e) => setTipo(e.target.value as TipoAsta)}>
          <option value="classic">Classic</option>
          <option value="mantra">Mantra</option>
        </select>
      </label>
      <label className={etichetta}>
        Fantallenatori
        <input
          className={classi.input}
          type="number"
          min={1}
          value={nFantallenatori}
          onChange={(e) => setNFantallenatori(e.target.value)}
          required
        />
      </label>
      {errore && <p className={classi.errore}>{errore}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={classi.pulsanteSecondario} onClick={onAnnulla} disabled={inCorso}>
          Annulla
        </button>
        <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
          Crea asta
        </button>
      </div>
    </form>
  )
}

export default FormNuovaAsta
