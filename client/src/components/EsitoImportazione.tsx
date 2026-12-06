import { classi } from '../utils/classi'

interface Props {
  voci: [etichetta: string, valore: number][]
  dettagli?: string[]
  onChiudi: () => void
}

function EsitoImportazione({ voci, dettagli = [], onChiudi }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        {voci.map(([etichetta, valore]) => (
          <div key={etichetta} className="contents">
            <dt className={classi.testoSecondario}>{etichetta}</dt>
            <dd className="text-right font-semibold tabular-nums">{valore}</dd>
          </div>
        ))}
      </dl>
      {dettagli.length > 0 && (
        <ul className="max-h-40 overflow-y-auto rounded-md border border-slate-200 p-2 text-xs dark:border-slate-700">
          {dettagli.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      <div className="flex justify-end">
        <button type="button" className={classi.pulsantePrimario} onClick={onChiudi}>
          Chiudi
        </button>
      </div>
    </div>
  )
}

export default EsitoImportazione
