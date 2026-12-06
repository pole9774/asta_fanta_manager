import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { createGiocatore } from '../api'
import type { Asta, Giocatore, NuovoGiocatore } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'
import { MAX_RUOLI_MANTRA, RUOLI_CLASSIC, RUOLI_MANTRA, stileRuolo } from '../utils/ruoli'
import type { StileRuolo } from '../utils/ruoli'
import { SQUADRE } from '../utils/squadre'

interface Props {
  asta: Asta
  ruoloIniziale: string
  onCreati: (righe: Giocatore[]) => void
  onAnnulla: () => void
}

// Una scelta di ruolo (casella o radio) nel colore del ruolo: piena se scelta, tinta leggera altrimenti.
const classiScelta = (stile: StileRuolo, scelto: boolean) =>
  `flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-medium has-disabled:cursor-not-allowed has-disabled:opacity-40 ${
    scelto ? stile.pieno : `${stile.leggero} text-slate-800 dark:text-slate-100`
  }`

// Nel mantra si scelgono da 1 a 3 ruoli: il server crea una riga per ruolo.
function FormNuovoGiocatore({ asta, ruoloIniziale, onCreati, onAnnulla }: Props) {
  const idSquadre = useId()
  const nomeGruppoRuolo = useId()
  const [nome, setNome] = useState('')
  const [squadra, setSquadra] = useState('')
  const [ruolo, setRuolo] = useState(ruoloIniziale)
  const [ruoliMantra, setRuoliMantra] = useState<string[]>([ruoloIniziale])
  const [note, setNote] = useState('')
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  const mantra = asta.tipo === 'mantra'

  function cambiaRuoloMantra(r: string, scelto: boolean) {
    // Ricostruiti nell'ordine della lista, così "Dc/Dd" esce sempre uguale.
    setRuoliMantra((prec) => RUOLI_MANTRA.filter((x) => (x === r ? scelto : prec.includes(x))))
  }

  async function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (mantra && ruoliMantra.length === 0) {
      setErrore('Scegli almeno un ruolo')
      return
    }
    const dati: NuovoGiocatore = mantra
      ? { nome, squadra, ruoloMantra: ruoliMantra.join('/'), note }
      : { nome, squadra, ruolo, note }

    setInCorso(true)
    setErrore(null)
    try {
      onCreati(await createGiocatore(asta.id, dati))
    } catch (err) {
      setErrore(testoErrore(err))
      setInCorso(false)
    }
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-4">
      <label className={classi.etichetta}>
        Nome
        <input className={classi.input} value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={100} />
      </label>
      <label className={classi.etichetta}>
        Squadra
        <input
          className={classi.input}
          list={idSquadre}
          value={squadra}
          onChange={(e) => setSquadra(e.target.value)}
          required
          maxLength={100}
        />
        <datalist id={idSquadre}>
          {SQUADRE.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </label>
      {mantra ? (
        <fieldset className={classi.etichetta}>
          <legend className="mb-1">Ruoli (da 1 a {MAX_RUOLI_MANTRA})</legend>
          <div className="grid grid-cols-6 gap-1.5">
            {RUOLI_MANTRA.map((r) => {
              const scelto = ruoliMantra.includes(r)
              return (
                <label key={r} className={classiScelta(stileRuolo('mantra', r), scelto)}>
                  <input
                    type="checkbox"
                    checked={scelto}
                    disabled={!scelto && ruoliMantra.length >= MAX_RUOLI_MANTRA}
                    onChange={(e) => cambiaRuoloMantra(r, e.target.checked)}
                  />
                  {r}
                </label>
              )
            })}
          </div>
        </fieldset>
      ) : (
        <fieldset className={classi.etichetta}>
          <legend className="mb-1">Ruolo</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {RUOLI_CLASSIC.map((r) => (
              <label key={r} className={classiScelta(stileRuolo('classic', r), ruolo === r)}>
                <input type="radio" name={nomeGruppoRuolo} checked={ruolo === r} onChange={() => setRuolo(r)} />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className={classi.etichetta}>
        Note
        <textarea
          className={classi.input}
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
        />
      </label>
      {errore && <p className={classi.errore}>{errore}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={classi.pulsanteSecondario} onClick={onAnnulla} disabled={inCorso}>
          Annulla
        </button>
        <button type="submit" className={classi.pulsantePrimario} disabled={inCorso}>
          Crea giocatore
        </button>
      </div>
    </form>
  )
}

export default FormNuovoGiocatore
