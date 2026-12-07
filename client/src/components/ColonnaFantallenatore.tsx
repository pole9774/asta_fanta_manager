import type { Acquisto, Fantallenatore, TipoAsta } from '../api'
import ConteggiRosa from './ConteggiRosa'
import CreditiRosa from './CreditiRosa'
import { classi } from '../utils/classi'
import { ordinaRosa, statoRosa } from '../utils/rose'
import { ruoliGiocatore, stileRuolo } from '../utils/ruoli'
import { logoSquadra } from '../utils/squadre'

interface Props {
  tipo: TipoAsta
  fantallenatore: Fantallenatore
  acquisti: Acquisto[]
  onModifica: () => void
  onApriAcquisto: (acquisto: Acquisto) => void
}

function ColonnaFantallenatore({ tipo, fantallenatore, acquisti, onModifica, onApriAcquisto }: Props) {
  const stato = statoRosa(tipo, fantallenatore, acquisti)

  return (
    <div className={`min-w-0 ${classi.riquadro}`}>
      <div className="border-b border-slate-200 px-1.5 py-1.5 dark:border-slate-700">
        <button
          type="button"
          onClick={onModifica}
          title={`${fantallenatore.nome}: modifica`}
          className="block w-full truncate text-left text-base font-semibold hover:underline"
        >
          {fantallenatore.nome}
        </button>
        <CreditiRosa stato={stato} />
        <ConteggiRosa tipo={tipo} stato={stato} className="mt-1" />
      </div>

      {acquisti.length === 0 ? (
        <p className={`px-1.5 py-1.5 text-xs ${classi.testoSecondario}`}>Nessun acquisto</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-700/60">
          {ordinaRosa(tipo, acquisti).map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onApriAcquisto(a)}
                title={`${a.nome} (${a.squadra}): ${a.crediti} crediti`}
                className="flex w-full items-center gap-1 px-1.5 py-1 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <span className="min-w-0 flex-1 truncate font-medium">{a.nome}</span>
                <img src={logoSquadra(a.squadra)} alt="" className="h-3.5 w-3.5 shrink-0 object-contain" />
                <span className="flex shrink-0 gap-px">
                  {ruoliGiocatore(tipo, a).map((r) => (
                    <span key={r} className={`${classi.badge} ${stileRuolo(tipo, r).pieno}`}>
                      {r}
                    </span>
                  ))}
                </span>
                <span className="min-w-4 shrink-0 text-right font-semibold tabular-nums">{a.crediti}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ColonnaFantallenatore
