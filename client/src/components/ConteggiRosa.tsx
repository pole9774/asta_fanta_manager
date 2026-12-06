import type { TipoAsta } from '../api'
import { classi } from '../utils/classi'
import type { StatoRosa } from '../utils/rose'
import { stileRuolo } from '../utils/ruoli'

function ConteggiRosa({ tipo, stato, className = '' }: { tipo: TipoAsta; stato: StatoRosa; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-0.5 ${className}`}>
      {stato.conteggi.map((c) => {
        const stile = stileRuolo(tipo, c.ruolo ?? '')
        const completo = c.n >= c.max
        return (
          <span
            key={c.etichetta}
            className={`${classi.badge} tabular-nums ${
              completo ? stile.pieno : `${stile.leggero} text-slate-800 dark:text-slate-100`
            }`}
          >
            {c.etichetta} {c.n}/{c.min === c.max ? c.max : `${c.min}–${c.max}`}
          </span>
        )
      })}
    </div>
  )
}

export default ConteggiRosa
