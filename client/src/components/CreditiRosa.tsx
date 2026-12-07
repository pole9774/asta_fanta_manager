import { classi } from '../utils/classi'
import type { StatoRosa } from '../utils/rose'

const numero = 'font-semibold tabular-nums text-slate-900 dark:text-slate-100'

function CreditiRosa({ stato, className = '' }: { stato: StatoRosa; className?: string }) {
  return (
    <p className={`text-xs ${classi.testoSecondario} ${className}`}>
      <span className={numero}>{stato.residui}</span>
      <img
        src={`${import.meta.env.BASE_URL}dollar.png`}
        alt="crediti"
        className="ml-0.5 inline-block h-3 w-3 align-[-1px]"
      />{' '}
      ·{' '}
      {stato.completa ? (
        'rosa completa'
      ) : (
        <>
          max <span className={numero}>{stato.maxProssimo}</span>
        </>
      )}
    </p>
  )
}

export default CreditiRosa
