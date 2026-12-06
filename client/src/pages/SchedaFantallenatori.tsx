import { useState } from 'react'
import type { Acquisto, Fantallenatore } from '../api'
import ColonnaFantallenatore from '../components/ColonnaFantallenatore'
import FormAcquisto from '../components/FormAcquisto'
import FormFantallenatore from '../components/FormFantallenatore'
import Modale from '../components/Modale'
import { classi } from '../utils/classi'
import { useContestoAsta } from '../utils/contestoAsta'
import { nomeFileAsta, scaricaTesto, testoAcquisti } from '../utils/esporta'

function SchedaFantallenatori() {
  const {
    asta,
    fantallenatori,
    acquisti,
    onFantallenatoreCreato,
    onFantallenatoreModificato,
    onFantallenatoreEliminato,
    onAcquistoModificato,
    onAcquistoAnnullato,
  } = useContestoAsta()
  const [creazioneAperta, setCreazioneAperta] = useState(false)
  const [daModificare, setDaModificare] = useState<Fantallenatore | null>(null)
  const [acquistoAperto, setAcquistoAperto] = useState<Acquisto | null>(null)

  const piena = fantallenatori.length >= asta.nFantallenatori
  const acquistiDi = (id: number) => acquisti.filter((a) => a.fantallenatoreId === id)

  const chiudiCreazione = () => setCreazioneAperta(false)
  const chiudiModifica = () => setDaModificare(null)
  const chiudiAcquisto = () => setAcquistoAperto(null)

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={classi.testoSecondario}>
          Fantallenatori{' '}
          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {fantallenatori.length}/{asta.nFantallenatori}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={classi.pulsanteSecondario}
            onClick={() => scaricaTesto(nomeFileAsta(asta), testoAcquisti(asta, fantallenatori, acquisti))}
            disabled={acquisti.length === 0}
            title={acquisti.length === 0 ? 'Nessun acquisto da esportare' : undefined}
          >
            Esporta acquisti
          </button>
          <button
            type="button"
            className={classi.pulsantePrimario}
            onClick={() => setCreazioneAperta(true)}
            disabled={piena}
            title={piena ? `L'asta ha già tutti i ${asta.nFantallenatori} fantallenatori previsti` : undefined}
          >
            + Nuovo fantallenatore
          </button>
        </div>
      </div>

      {fantallenatori.length === 0 ? (
        <p className={classi.testoSecondario}>Nessun fantallenatore: aggiungili con il pulsante Nuovo fantallenatore.</p>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div
            className="grid items-start gap-1.5"
            style={{ gridTemplateColumns: `repeat(${fantallenatori.length}, minmax(6rem, 1fr))` }}
          >
            {fantallenatori.map((f) => (
              <ColonnaFantallenatore
                key={f.id}
                tipo={asta.tipo}
                fantallenatore={f}
                acquisti={acquistiDi(f.id)}
                onModifica={() => setDaModificare(f)}
                onApriAcquisto={setAcquistoAperto}
              />
            ))}
          </div>
        </div>
      )}

      <Modale aperta={creazioneAperta} titolo="Nuovo fantallenatore" onChiudi={chiudiCreazione}>
        <FormFantallenatore
          asta={asta}
          modello={fantallenatori.at(-1)}
          onSalvato={(f) => {
            onFantallenatoreCreato(f)
            chiudiCreazione()
          }}
          onAnnulla={chiudiCreazione}
        />
      </Modale>
      <Modale aperta={daModificare !== null} titolo={daModificare ? `Modifica ${daModificare.nome}` : ''} onChiudi={chiudiModifica}>
        {daModificare && (
          <FormFantallenatore
            asta={asta}
            fantallenatore={daModificare}
            haAcquisti={acquistiDi(daModificare.id).length > 0}
            onSalvato={(f) => {
              onFantallenatoreModificato(f)
              chiudiModifica()
            }}
            onEliminato={(id) => {
              onFantallenatoreEliminato(id)
              chiudiModifica()
            }}
            onAnnulla={chiudiModifica}
          />
        )}
      </Modale>
      <Modale aperta={acquistoAperto !== null} titolo={acquistoAperto?.nome ?? ''} onChiudi={chiudiAcquisto}>
        {acquistoAperto && (
          <FormAcquisto
            acquisto={acquistoAperto}
            tipo={asta.tipo}
            fantallenatori={fantallenatori}
            onModificato={(a) => {
              onAcquistoModificato(a)
              chiudiAcquisto()
            }}
            onAnnullato={(id) => {
              onAcquistoAnnullato(id)
              chiudiAcquisto()
            }}
            onChiudi={chiudiAcquisto}
          />
        )}
      </Modale>
    </section>
  )
}

export default SchedaFantallenatori
