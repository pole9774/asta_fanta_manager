import { Link } from 'react-router'
import type { Acquisto, Asta, Fantallenatore } from '../api'
import { classi } from '../utils/classi'
import { statoRosa } from '../utils/rose'
import ConteggiRosa from './ConteggiRosa'
import CreditiRosa from './CreditiRosa'

interface Props {
  asta: Asta
  fantallenatori: Fantallenatore[]
  acquisti: Acquisto[]
}

function RiepilogoFantallenatori({ asta, fantallenatori, acquisti }: Props) {
  const linkRose = (
    <Link
      to={`/aste/${asta.id}/fantallenatori`}
      className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
    >
      Acquisti →
    </Link>
  )

  return (
    <section className={classi.riquadro}>
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-700">
        <h3 className="font-semibold">Fantallenatori</h3>
        {linkRose}
      </div>
      {fantallenatori.length === 0 ? (
        <p className={`px-3 py-2 text-sm ${classi.testoSecondario}`}>Nessun fantallenatore iscritto.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-1.5 p-1.5 xl:grid-cols-1">
          {fantallenatori.map((f) => {
            const stato = statoRosa(
              asta.tipo,
              f,
              acquisti.filter((a) => a.fantallenatoreId === f.id),
            )
            return (
              <li key={f.id} className="rounded-md bg-slate-50 px-2 py-1.5 dark:bg-slate-900/40">
                <div className="flex items-baseline gap-2">
                  <span title={f.nome} className="min-w-0 flex-1 truncate text-sm font-medium">
                    {f.nome}
                  </span>
                  <CreditiRosa stato={stato} className="shrink-0" />
                </div>
                <ConteggiRosa tipo={asta.tipo} stato={stato} className="mt-1" />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RiepilogoFantallenatori
