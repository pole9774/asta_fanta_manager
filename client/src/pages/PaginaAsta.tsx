import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useParams } from 'react-router'
import { getAcquisti, getAsta, getFantallenatori } from '../api'
import type { Acquisto, Asta, Fantallenatore } from '../api'
import BadgeTipo from '../components/BadgeTipo'
import { classi } from '../utils/classi'
import type { ContestoAsta } from '../utils/contestoAsta'
import { testoErrore } from '../utils/errori'

interface DatiAsta {
  asta: Asta
  fantallenatori: Fantallenatore[]
  acquisti: Acquisto[]
}

const classiScheda = ({ isActive }: { isActive: boolean }) =>
  `-mb-px border-b-2 px-3 py-1.5 text-sm font-medium ${
    isActive
      ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
  }`

function PaginaAsta() {
  const { id } = useParams()
  const location = useLocation()
  const [dati, setDati] = useState<DatiAsta | null>(null)
  const [errore, setErrore] = useState<string | null>(null)
  const [ruoloGiocatori, setRuoloGiocatori] = useState(() => new URLSearchParams(location.search).get('ruolo'))

  useEffect(() => {
    const astaId = Number(id)
    Promise.all([getAsta(astaId), getFantallenatori(astaId), getAcquisti(astaId)])
      .then(([asta, fantallenatori, acquisti]) => setDati({ asta, fantallenatori, acquisti }))
      .catch((e: unknown) => setErrore(testoErrore(e)))
  }, [id])

  const aggiorna = (modifica: (d: DatiAsta) => DatiAsta) => setDati((prec) => prec && modifica(prec))

  const contesto: ContestoAsta | null = dati && {
    ...dati,
    onFantallenatoreCreato: (f) => aggiorna((d) => ({ ...d, fantallenatori: [...d.fantallenatori, f] })),
    onFantallenatoreModificato: (f) =>
      aggiorna((d) => ({ ...d, fantallenatori: d.fantallenatori.map((x) => (x.id === f.id ? f : x)) })),
    onFantallenatoreEliminato: (idF) =>
      aggiorna((d) => ({ ...d, fantallenatori: d.fantallenatori.filter((x) => x.id !== idF) })),
    onAcquistoCreato: (a) => aggiorna((d) => ({ ...d, acquisti: [...d.acquisti, a] })),
    onAcquistoModificato: (a) => aggiorna((d) => ({ ...d, acquisti: d.acquisti.map((x) => (x.id === a.id ? a : x)) })),
    onAcquistoAnnullato: (idA) => aggiorna((d) => ({ ...d, acquisti: d.acquisti.filter((x) => x.id !== idA) })),
    onRuoloScelto: setRuoloGiocatori,
  }

  return (
    <div className="flex flex-col gap-4">
      {dati && (
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">{dati.asta.nome}</h2>
          <BadgeTipo tipo={dati.asta.tipo} />
        </div>
      )}

      <nav className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        <NavLink to={{ pathname: `/aste/${id}`, search: ruoloGiocatori ? `?ruolo=${ruoloGiocatori}` : '' }} end className={classiScheda}>
          Giocatori
        </NavLink>
        <NavLink to={`/aste/${id}/fantallenatori`} className={classiScheda}>
          Fantallenatori
        </NavLink>
      </nav>

      {errore ? (
        <p className={classi.errore}>{errore}</p>
      ) : !contesto ? (
        <p className={classi.testoSecondario}>Caricamento...</p>
      ) : (
        <Outlet context={contesto} />
      )}
    </div>
  )
}

export default PaginaAsta
