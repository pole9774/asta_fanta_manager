import { useState } from 'react'
import type { FormEvent } from 'react'
import { createAsta } from '../api'
import type { Asta, TipoAsta } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

interface Props {
  onCreata: (asta: Asta) => void
}

function FormNuovaAsta({ onCreata }: Props) {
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
      const asta = await createAsta({ nome, tipo, nFantallenatori: Number(nFantallenatori) })
      onCreata(asta)
      setNome('')
      setTipo('classic')
      setNFantallenatori('')
    } catch (err) {
      setErrore(testoErrore(err))
    } finally {
      setInCorso(false)
    }
  }

  return (
    <form onSubmit={invia} className={classi.card}>
      <h2 className="mb-3 text-lg font-semibold">Nuova asta</h2>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm text-slate-600 dark:text-slate-400">
          Nome
          <input
            className={classi.input}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            maxLength={100}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-400">
          Tipo
          <select className={classi.input} value={tipo} onChange={(e) => setTipo(e.target.value as TipoAsta)}>
            <option value="classic">Classic</option>
            <option value="mantra">Mantra</option>
          </select>
        </label>
        <label className="flex w-36 flex-col gap-1 text-sm text-slate-600 dark:text-slate-400">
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
        <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
          Crea asta
        </button>
      </div>
      {errore && <p className={`mt-2 ${classi.errore}`}>{errore}</p>}
    </form>
  )
}

export default FormNuovaAsta
