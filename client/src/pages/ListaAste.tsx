import { useEffect, useState } from 'react'
import { getAste } from '../api'
import type { Asta } from '../api'
import FormNuovaAsta from '../components/FormNuovaAsta'
import RigaAsta from '../components/RigaAsta'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

function ListaAste() {
  const [aste, setAste] = useState<Asta[]>([])
  const [caricamento, setCaricamento] = useState(true)
  const [errore, setErrore] = useState<string | null>(null)

  useEffect(() => {
    getAste()
      .then(setAste)
      .catch((e: unknown) => setErrore(testoErrore(e)))
      .finally(() => setCaricamento(false))
  }, [])

  const aggiungi = (asta: Asta) => setAste((prec) => [...prec, asta])
  const sostituisci = (asta: Asta) => setAste((prec) => prec.map((a) => (a.id === asta.id ? asta : a)))
  const rimuovi = (id: number) => setAste((prec) => prec.filter((a) => a.id !== id))

  return (
    <div className="flex flex-col gap-6">
      <FormNuovaAsta onCreata={aggiungi} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Aste</h2>
        {caricamento ? (
          <p className="text-slate-500 dark:text-slate-400">Caricamento...</p>
        ) : errore ? (
          <p className={classi.errore}>{errore}</p>
        ) : aste.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">Nessuna asta: creane una con il form qui sopra.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {aste.map((asta) => (
              <RigaAsta key={asta.id} asta={asta} onModificata={sostituisci} onEliminata={rimuovi} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default ListaAste
