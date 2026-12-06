import { useEffect, useState } from 'react'
import { getAste } from '../api'
import type { Asta } from '../api'
import FormNuovaAsta from '../components/FormNuovaAsta'
import Modale from '../components/Modale'
import RigaAsta from '../components/RigaAsta'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

function ListaAste() {
  const [aste, setAste] = useState<Asta[]>([])
  const [caricamento, setCaricamento] = useState(true)
  const [errore, setErrore] = useState<string | null>(null)
  const [creazioneAperta, setCreazioneAperta] = useState(false)

  useEffect(() => {
    getAste()
      .then(setAste)
      .catch((e: unknown) => setErrore(testoErrore(e)))
      .finally(() => setCaricamento(false))
  }, [])

  const sostituisci = (asta: Asta) => setAste((prec) => prec.map((a) => (a.id === asta.id ? asta : a)))
  const rimuovi = (id: number) => setAste((prec) => prec.filter((a) => a.id !== id))
  const chiudiCreazione = () => setCreazioneAperta(false)

  function creata(asta: Asta) {
    setAste((prec) => [...prec, asta])
    chiudiCreazione()
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Aste</h2>
        <button type="button" className={classi.pulsantePrimario} onClick={() => setCreazioneAperta(true)}>
          + Nuova asta
        </button>
      </div>

      {caricamento ? (
        <p className="text-slate-500 dark:text-slate-400">Caricamento...</p>
      ) : errore ? (
        <p className={classi.errore}>{errore}</p>
      ) : aste.length === 0 ? (
        <p className="text-slate-500 dark:text-slate-400">Nessuna asta: creane una con il pulsante Nuova asta.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {aste.map((asta) => (
            <RigaAsta key={asta.id} asta={asta} onModificata={sostituisci} onEliminata={rimuovi} />
          ))}
        </ul>
      )}

      <Modale aperta={creazioneAperta} titolo="Nuova asta" onChiudi={chiudiCreazione}>
        <FormNuovaAsta onCreata={creata} onAnnulla={chiudiCreazione} />
      </Modale>
    </section>
  )
}

export default ListaAste
