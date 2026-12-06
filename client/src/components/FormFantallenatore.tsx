import { useState } from 'react'
import type { FormEvent } from 'react'
import { createFantallenatore, deleteFantallenatore, updateFantallenatore } from '../api'
import type { Asta, DatiFantallenatore, Fantallenatore, ModificaFantallenatore } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'
import { stileRuolo } from '../utils/ruoli'

type CampoNumerico = Exclude<keyof DatiFantallenatore, 'nome'>

const CAMPI: CampoNumerico[] = [
  'maxCrediti',
  'classicP',
  'classicD',
  'classicC',
  'classicA',
  'mantraPMin',
  'mantraPMax',
  'mantraMovMin',
  'mantraMovMax',
]

const CAMPI_CLASSIC: [CampoNumerico, string][] = [
  ['classicP', 'P'],
  ['classicD', 'D'],
  ['classicC', 'C'],
  ['classicA', 'A'],
]

interface Props {
  asta: Asta
  fantallenatore?: Fantallenatore
  modello?: Fantallenatore
  haAcquisti?: boolean
  onSalvato: (f: Fantallenatore) => void
  onEliminato?: (id: number) => void
  onAnnulla: () => void
}

function valoriIniziali(base?: Fantallenatore): Record<CampoNumerico, string> {
  return Object.fromEntries(CAMPI.map((c) => [c, base ? String(base[c]) : ''])) as Record<CampoNumerico, string>
}

function FormFantallenatore({ asta, fantallenatore, modello, haAcquisti, onSalvato, onEliminato, onAnnulla }: Props) {
  const [nome, setNome] = useState(fantallenatore?.nome ?? '')
  const [valori, setValori] = useState(() => valoriIniziali(fantallenatore ?? modello))
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  const imposta = (campo: CampoNumerico, valore: string) => setValori((prec) => ({ ...prec, [campo]: valore }))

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
    if (!fantallenatore) {
      const dati = { nome } as DatiFantallenatore
      for (const c of CAMPI) dati[c] = Number(valori[c])
      void esegui(async () => onSalvato(await createFantallenatore(asta.id, dati)))
      return
    }

    const modifiche: ModificaFantallenatore = {}
    if (nome.trim() !== fantallenatore.nome) modifiche.nome = nome
    for (const c of CAMPI) {
      if (Number(valori[c]) !== fantallenatore[c]) modifiche[c] = Number(valori[c])
    }
    if (Object.keys(modifiche).length === 0) {
      onAnnulla()
      return
    }
    void esegui(async () => onSalvato(await updateFantallenatore(fantallenatore.id, modifiche)))
  }

  function elimina() {
    if (!fantallenatore || !window.confirm(`Eliminare il fantallenatore "${fantallenatore.nome}"?`)) return
    void esegui(async () => {
      await deleteFantallenatore(fantallenatore.id)
      onEliminato?.(fantallenatore.id)
    })
  }

  const inputNumero = (campo: CampoNumerico, min = 0) => (
    <input
      className={`w-full min-w-0 ${classi.input}`}
      type="number"
      min={min}
      value={valori[campo]}
      onChange={(e) => imposta(campo, e.target.value)}
      required
    />
  )

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <label className={classi.etichetta}>
        Nome
        <input className={classi.input} value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={100} />
      </label>
      <label className={classi.etichetta}>
        Crediti
        {inputNumero('maxCrediti', 1)}
      </label>

      {asta.tipo === 'classic' ? (
        <fieldset className={classi.etichetta}>
          <legend className="mb-1">Posti per ruolo</legend>
          <div className="grid grid-cols-4 gap-2">
            {CAMPI_CLASSIC.map(([campo, ruolo]) => (
              <label key={campo} className="flex flex-col gap-1">
                <span className={`self-start ${classi.badge} ${stileRuolo('classic', ruolo).pieno}`}>{ruolo}</span>
                {inputNumero(campo)}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
          <span />
          <span>Minimo</span>
          <span>Massimo</span>
          <span>Portieri</span>
          <label aria-label="Portieri minimo">{inputNumero('mantraPMin')}</label>
          <label aria-label="Portieri massimo">{inputNumero('mantraPMax')}</label>
          <span>Movimento</span>
          <label aria-label="Movimento minimo">{inputNumero('mantraMovMin')}</label>
          <label aria-label="Movimento massimo">{inputNumero('mantraMovMax')}</label>
        </div>
      )}

      {errore && <p className={classi.errore}>{errore}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {fantallenatore && !haAcquisti && (
          <button type="button" className={classi.pulsantePericolo} onClick={elimina} disabled={inCorso}>
            Elimina
          </button>
        )}
        <div className="ml-auto flex gap-2">
          <button type="button" className={classi.pulsanteSecondario} onClick={onAnnulla} disabled={inCorso}>
            Annulla
          </button>
          <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
            {fantallenatore ? 'Salva' : 'Crea fantallenatore'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default FormFantallenatore
