import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { deleteAsta, updateAsta } from '../api'
import type { Asta, ModificaAsta } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

interface Props {
  asta: Asta
  onModificata: (asta: Asta) => void
  onEliminata: (id: number) => void
}

const coloriTipo = {
  classic: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  mantra: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
}

function RigaAsta({ asta, onModificata, onEliminata }: Props) {
  const [inModifica, setInModifica] = useState(false)
  const [nome, setNome] = useState(asta.nome)
  const [nFantallenatori, setNFantallenatori] = useState(String(asta.nFantallenatori))
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  function apriModifica() {
    setNome(asta.nome)
    setNFantallenatori(String(asta.nFantallenatori))
    setErrore(null)
    setInModifica(true)
  }

  function annulla() {
    setErrore(null)
    setInModifica(false)
  }

  async function salva(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const modifiche: ModificaAsta = {}
    if (nome.trim() !== asta.nome) modifiche.nome = nome
    if (Number(nFantallenatori) !== asta.nFantallenatori) modifiche.nFantallenatori = Number(nFantallenatori)
    if (Object.keys(modifiche).length === 0) {
      annulla()
      return
    }

    setInCorso(true)
    setErrore(null)
    try {
      onModificata(await updateAsta(asta.id, modifiche))
      setInModifica(false)
    } catch (err) {
      setErrore(testoErrore(err))
    } finally {
      setInCorso(false)
    }
  }

  async function elimina() {
    if (!window.confirm(`Eliminare l'asta "${asta.nome}"?`)) return
    setInCorso(true)
    setErrore(null)
    try {
      await deleteAsta(asta.id)
      onEliminata(asta.id)
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  const badgeTipo = (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${coloriTipo[asta.tipo]}`}>{asta.tipo}</span>
  )

  return (
    <li className={classi.card}>
      {inModifica ? (
        <form onSubmit={salva} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm text-slate-600 dark:text-slate-400">
            Nome
            <input
              className={classi.input}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              maxLength={100}
              autoFocus
            />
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
          <div className="pb-1.5">{badgeTipo}</div>
          <div className="flex gap-2">
            <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
              Salva
            </button>
            <button type="button" className={classi.pulsanteSecondario} onClick={annulla} disabled={inCorso}>
              Annulla
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Link to={`/aste/${asta.id}`} className="font-semibold text-blue-700 hover:underline dark:text-blue-400">
            {asta.nome}
          </Link>
          {badgeTipo}
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {asta.nFantallenatori} {asta.nFantallenatori === 1 ? 'fantallenatore' : 'fantallenatori'}
          </span>
          <div className="ml-auto flex gap-2">
            <button type="button" className={classi.pulsanteSecondario} onClick={apriModifica} disabled={inCorso}>
              Modifica
            </button>
            <button type="button" className={classi.pulsantePericolo} onClick={elimina} disabled={inCorso}>
              Elimina
            </button>
          </div>
        </div>
      )}
      {errore && <p className={`mt-2 ${classi.errore}`}>{errore}</p>}
    </li>
  )
}

export default RigaAsta
