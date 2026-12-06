import { useId, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode, Ref } from 'react'
import { deleteGiocatore, setClassificato, updateGiocatore } from '../api'
import type { Giocatore, ModificaGiocatore, TipoAsta } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'
import { ruoliGiocatore, stileRuolo } from '../utils/ruoli'
import { logoSquadra, SQUADRE } from '../utils/squadre'

export interface Acquirente {
  fantallenatore: string
  crediti: number
}

export interface Ordinamento {
  ref: Ref<HTMLLIElement>
  stile: CSSProperties
  trascinato: boolean
  maniglia: ReactNode
}

interface Props {
  giocatore: Giocatore
  tipo: TipoAsta
  acquirente?: Acquirente
  ordinamento?: Ordinamento
  onLista: (lista: Giocatore[]) => void
  onModificato: (giocatore: Giocatore) => void
  onEliminato: (giocatore: Giocatore) => void
  onAssegna: (giocatore: Giocatore) => void
}

function RigaGiocatore({ giocatore, tipo, acquirente, ordinamento, onLista, onModificato, onEliminato, onAssegna }: Props) {
  const idSquadre = useId()
  const [inModifica, setInModifica] = useState(false)
  const [squadra, setSquadra] = useState(giocatore.squadra)
  const [note, setNote] = useState(giocatore.note)
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  const classificato = giocatore.indexRuolo !== null
  const sbiadito = acquirente ? 'opacity-50' : ''
  const ruoli = ruoliGiocatore(tipo, giocatore)

  async function esegui(azione: () => Promise<void>): Promise<boolean> {
    setInCorso(true)
    setErrore(null)
    try {
      await azione()
      return true
    } catch (err) {
      setErrore(testoErrore(err))
      return false
    } finally {
      setInCorso(false)
    }
  }

  function apriModifica() {
    setSquadra(giocatore.squadra)
    setNote(giocatore.note)
    setErrore(null)
    setInModifica(true)
  }

  function annulla() {
    setErrore(null)
    setInModifica(false)
  }

  async function salva(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const modifiche: ModificaGiocatore = {}
    if (squadra.trim() !== giocatore.squadra) modifiche.squadra = squadra
    if (note.trim() !== giocatore.note) modifiche.note = note
    if (Object.keys(modifiche).length === 0) {
      annulla()
      return
    }
    if (await esegui(async () => onModificato(await updateGiocatore(giocatore.id, modifiche)))) {
      setInModifica(false)
    }
  }

  function cambiaClassificato() {
    void esegui(async () => onLista(await setClassificato(giocatore.id, !classificato)))
  }

  function elimina() {
    const domanda =
      ruoli.length > 1
        ? `Eliminare il giocatore "${giocatore.nome}" da tutti i suoi ruoli (${giocatore.ruoloMantra})?`
        : `Eliminare il giocatore "${giocatore.nome}"?`
    if (!window.confirm(domanda)) return
    void esegui(async () => {
      await deleteGiocatore(giocatore.id)
      onEliminato(giocatore)
    })
  }

  return (
    <li
      ref={ordinamento?.ref}
      style={ordinamento?.stile}
      className={`px-2 py-2 sm:px-3 ${
        ordinamento?.trascinato
          ? 'relative z-10 rounded-md bg-white shadow-lg ring-1 ring-slate-300 dark:bg-slate-800 dark:ring-slate-600'
          : `transition-colors last:rounded-b-lg ${
              acquirente
                ? 'bg-slate-200/60 hover:bg-slate-200 dark:bg-slate-950/60 dark:hover:bg-slate-950'
                : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'
            }`
      }`}
    >
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex w-64 min-w-0 shrink-0 items-center gap-x-3">
            {ordinamento && (
              <span className="w-6 shrink-0 text-right text-sm font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                {giocatore.indexRuolo}
              </span>
            )}
  
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className={`font-medium ${sbiadito}`}>{giocatore.nome}</span>
                {acquirente && (
                  <span className="rounded-full bg-slate-300/70 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    {acquirente.fantallenatore} · {acquirente.crediti} cr
                  </span>
                )}
              </div>
              <div className={`mt-0.5 flex min-w-0 items-center gap-1.5 text-xs ${classi.testoSecondario} ${sbiadito}`}>
                <div className="flex shrink-0 gap-1">
                  {ruoli.map((r) => (
                    <span
                      key={r}
                      className={`${classi.badge} ${stileRuolo(tipo, r).pieno}`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
                {!inModifica && (
                  <>
                    <span aria-hidden="true">·</span>
                    <img src={logoSquadra(giocatore.squadra)} alt="" className="h-4 w-4 shrink-0 object-contain" />
                    <span className="truncate">{giocatore.squadra}</span>
                  </>
                )}
              </div>
            </div>
          </div>
  
          <div className="min-w-40 flex-1">
            {!inModifica && giocatore.note && (
              <p className={`whitespace-pre-line break-words text-sm ${classi.testoSecondario} ${sbiadito}`}>
                {giocatore.note}
              </p>
            )}
          </div>
  
          {!inModifica && (
            <div className="flex flex-wrap gap-1.5 sm:w-56 sm:justify-end">
              {!classificato && (
                <button type="button" className={classi.pulsanteSecondarioPiccolo} onClick={cambiaClassificato} disabled={inCorso}>
                  Classifica
                </button>
              )}
              <button type="button" className={classi.pulsanteSecondarioPiccolo} onClick={apriModifica} disabled={inCorso}>
                Modifica
              </button>
              {!acquirente && (
                <button
                  type="button"
                  className={classi.pulsantePrimarioPiccolo}
                  onClick={() => onAssegna(giocatore)}
                  disabled={inCorso}
                >
                  Assegna
                </button>
              )}
            </div>
          )}
        </div>
        {ordinamento?.maniglia}
      </div>

      {inModifica && (
        <form onSubmit={salva} className="mt-2 flex flex-wrap items-end gap-3">
          <label className={`w-44 ${classi.etichetta}`}>
            Squadra
            <input
              className={classi.input}
              list={idSquadre}
              value={squadra}
              onChange={(e) => setSquadra(e.target.value)}
              required
              maxLength={100}
              autoFocus
            />
            <datalist id={idSquadre}>
              {SQUADRE.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </label>
          <label className={`min-w-48 flex-1 ${classi.etichetta}`}>
            Note
            <textarea
              className={`resize-y ${classi.input}`}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
              maxLength={1000}
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
              Salva
            </button>
            <button type="button" className={classi.pulsanteSecondario} onClick={annulla} disabled={inCorso}>
              Annulla
            </button>
          </div>
          {(classificato || !acquirente) && (
            <div className="ml-auto flex gap-2">
              {classificato && (
                <button type="button" className={classi.pulsanteSecondario} onClick={cambiaClassificato} disabled={inCorso}>
                  Declassifica
                </button>
              )}
              {!acquirente && (
                <button type="button" className={classi.pulsantePericolo} onClick={elimina} disabled={inCorso}>
                  Elimina
                </button>
              )}
            </div>
          )}
        </form>
      )}

      {errore && <p className={`mt-2 ${classi.errore}`}>{errore}</p>}
    </li>
  )
}

export default RigaGiocatore
