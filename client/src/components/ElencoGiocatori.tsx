import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { Announcements, DragEndEvent, UniqueIdentifier } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { getGiocatori, spostaGiocatore } from '../api'
import type { Acquisto, Asta, Fantallenatore, Giocatore } from '../api'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'
import { ordinaGiocatori, rimuoviGiocatore, rinumera } from '../utils/giocatori'
import { nomeRuolo, ruoliAsta, stileRuolo } from '../utils/ruoli'
import FormAssegna from './FormAssegna'
import FormImportaGiocatori from './FormImportaGiocatori'
import FormImportaStatistiche from './FormImportaStatistiche'
import FormNuovoGiocatore from './FormNuovoGiocatore'
import Modale from './Modale'
import RigaGiocatore from './RigaGiocatore'
import type { Acquirente } from './RigaGiocatore'
import RigaGiocatoreOrdinabile from './RigaGiocatoreOrdinabile'

interface Props {
  asta: Asta
  fantallenatori: Fantallenatore[]
  acquisti: Acquisto[]
  onAcquistato: (acquisto: Acquisto) => void
  onRuoloScelto: (ruolo: string) => void
}

function ElencoGiocatori({ asta, fantallenatori, acquisti, onAcquistato, onRuoloScelto }: Props) {
  const ruoli = ruoliAsta(asta.tipo)
  const [parametri, setParametri] = useSearchParams()
  const ruoloUrl = parametri.get('ruolo')
  const ruolo = ruoloUrl !== null && ruoli.includes(ruoloUrl) ? ruoloUrl : ruoli[0]

  const [giocatori, setGiocatori] = useState<Giocatore[]>([])
  const [ruoloCaricato, setRuoloCaricato] = useState<string | null>(null)
  const [errore, setErrore] = useState<string | null>(null)
  const [erroreOrdine, setErroreOrdine] = useState<string | null>(null)
  const [creazioneAperta, setCreazioneAperta] = useState(false)
  const [daAssegnare, setDaAssegnare] = useState<Giocatore | null>(null)
  const [importazione, setImportazione] = useState<'giocatori' | 'statistiche' | null>(null)
  const [versione, setVersione] = useState(0)

  const sensori = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => {
    let attuale = true
    getGiocatori(asta.id, ruolo)
      .then((lista) => {
        if (!attuale) return
        setGiocatori(lista)
        setErrore(null)
        setRuoloCaricato(ruolo)
      })
      .catch((e: unknown) => {
        if (!attuale) return
        setErrore(testoErrore(e))
        setRuoloCaricato(ruolo)
      })
    return () => {
      attuale = false
    }
  }, [asta.id, ruolo, versione])

  const caricamento = ruoloCaricato !== ruolo
  const nome = nomeRuolo(asta.tipo, ruolo)
  const { classificati, nonClassificati } = ordinaGiocatori(giocatori)

  function scegliRuolo(r: string) {
    setErroreOrdine(null)
    setParametri({ ruolo: r }, { replace: true })
    onRuoloScelto(r)
  }

  const nomiFantallenatori = new Map(fantallenatori.map((f) => [f.id, f.nome]))
  const acquirenti = new Map<string, Acquirente>(
    acquisti.map((a) => [a.nome, { fantallenatore: nomiFantallenatori.get(a.fantallenatoreId) ?? '?', crediti: a.crediti }]),
  )

  const sostituisci = (g: Giocatore) => setGiocatori((prec) => prec.map((x) => (x.id === g.id ? g : x)))
  const rimuovi = (g: Giocatore) => setGiocatori((prec) => rimuoviGiocatore(prec, g))
  const chiudiCreazione = () => setCreazioneAperta(false)
  const chiudiAssegna = () => setDaAssegnare(null)
  const chiudiImportazione = () => setImportazione(null)
  const ricarica = () => setVersione((v) => v + 1)

  function creati(righe: Giocatore[]) {
    setGiocatori((prec) => [...prec, ...righe.filter((r) => r.ruolo === ruolo)])
    chiudiCreazione()
  }

  function assegnato(acquisto: Acquisto) {
    onAcquistato(acquisto)
    setGiocatori((prec) => prec.map((g) => (g.nome === acquisto.nome ? { ...g, acquistato: 1 } : g)))
    chiudiAssegna()
  }

  const nomeDi = (id: UniqueIdentifier) => classificati.find((g) => g.id === id)?.nome ?? ''
  const posizioneDi = (id: UniqueIdentifier) => classificati.findIndex((g) => g.id === id) + 1
  const annunci: Announcements = {
    onDragStart: ({ active }) => `Preso ${nomeDi(active.id)}, in posizione ${posizioneDi(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${nomeDi(active.id)} sulla posizione ${posizioneDi(over.id)}.` : `${nomeDi(active.id)} fuori dall'elenco.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `${nomeDi(active.id)} lasciato in posizione ${posizioneDi(over.id)}.`
        : `${nomeDi(active.id)} lasciato al suo posto.`,
    onDragCancel: ({ active }) => `Spostamento di ${nomeDi(active.id)} annullato.`,
  }
  const istruzioni = {
    draggable:
      'Per spostare il giocatore premi Spazio, usa le frecce su e giù, poi premi di nuovo Spazio per lasciarlo o Esc per annullare.',
  }

  async function fineTrascinamento({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const da = classificati.findIndex((g) => g.id === active.id)
    const a = classificati.findIndex((g) => g.id === over.id)
    if (da < 0 || a < 0) return

    const precedenti = giocatori
    setGiocatori([...rinumera(arrayMove(classificati, da, a)), ...nonClassificati])
    setErroreOrdine(null)
    try {
      setGiocatori(await spostaGiocatore(classificati[da].id, a + 1))
    } catch (err) {
      setGiocatori(precedenti)
      setErroreOrdine(testoErrore(err))
    }
  }

  const propsRiga = {
    tipo: asta.tipo,
    onLista: setGiocatori,
    onModificato: sostituisci,
    onEliminato: rimuovi,
    onAssegna: setDaAssegnare,
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Ruolo"
          className="flex flex-wrap gap-0.5 rounded-md border border-slate-300 p-0.5 text-sm font-medium dark:border-slate-600"
        >
          {ruoli.map((r) => {
            const stile = stileRuolo(asta.tipo, r)
            return (
              <button
                key={r}
                type="button"
                aria-pressed={r === ruolo}
                onClick={() => scegliRuolo(r)}
                className={`min-w-9 rounded px-2.5 py-1 ${
                  r === ruolo ? stile.pieno : `${stile.leggero} text-slate-700 dark:text-slate-200`
                }`}
              >
                {r}
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={classi.pulsanteSecondario} onClick={() => setImportazione('giocatori')}>
            Importa giocatori
          </button>
          <button type="button" className={classi.pulsanteSecondario} onClick={() => setImportazione('statistiche')}>
            Importa statistiche
          </button>
          <button type="button" className={classi.pulsantePrimario} onClick={() => setCreazioneAperta(true)}>
            + Nuovo giocatore
          </button>
        </div>
      </div>

      {caricamento ? (
        <p className={classi.testoSecondario}>Caricamento...</p>
      ) : errore ? (
        <p className={classi.errore}>{errore}</p>
      ) : (
        <>
          <div className={classi.riquadro}>
            <h3 className="border-b border-slate-200 px-2 py-2 sm:px-3 font-semibold dark:border-slate-700">
              {nome} ({classificati.length})
            </h3>
            {erroreOrdine && <p className={`px-3 pt-2 ${classi.errore}`}>{erroreOrdine}</p>}
            {classificati.length === 0 ? (
              <p className={`px-2 py-2 sm:px-3 text-sm ${classi.testoSecondario}`}>
                Nessun giocatore classificato: usa Classifica su quelli qui sotto.
              </p>
            ) : (
              <DndContext
                sensors={sensori}
                collisionDetection={closestCenter}
                onDragEnd={fineTrascinamento}
                accessibility={{ announcements: annunci, screenReaderInstructions: istruzioni }}
              >
                <SortableContext items={classificati.map((g) => g.id)} strategy={verticalListSortingStrategy}>
                  <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {classificati.map((g) => (
                      <RigaGiocatoreOrdinabile key={g.id} giocatore={g} acquirente={acquirenti.get(g.nome)} {...propsRiga} />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )}
          </div>

          <div className={classi.riquadro}>
            <h3 className="border-b border-slate-200 px-2 py-2 sm:px-3 font-semibold dark:border-slate-700">
              {nome} - non classificati ({nonClassificati.length})
            </h3>
            {nonClassificati.length === 0 ? (
              <p className={`px-2 py-2 sm:px-3 text-sm ${classi.testoSecondario}`}>
                Nessun giocatore da classificare in questo ruolo.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                {nonClassificati.map((g) => (
                  <RigaGiocatore key={g.id} giocatore={g} acquirente={acquirenti.get(g.nome)} {...propsRiga} />
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <Modale aperta={importazione === 'giocatori'} titolo="Importa giocatori" onChiudi={chiudiImportazione}>
        <FormImportaGiocatori astaId={asta.id} onImportato={ricarica} onChiudi={chiudiImportazione} />
      </Modale>
      <Modale aperta={importazione === 'statistiche'} titolo="Importa statistiche" onChiudi={chiudiImportazione}>
        <FormImportaStatistiche astaId={asta.id} onImportato={ricarica} onChiudi={chiudiImportazione} />
      </Modale>
      <Modale aperta={creazioneAperta} titolo="Nuovo giocatore" onChiudi={chiudiCreazione}>
        <FormNuovoGiocatore asta={asta} ruoloIniziale={ruolo} onCreati={creati} onAnnulla={chiudiCreazione} />
      </Modale>
      <Modale
        aperta={daAssegnare !== null}
        titolo={daAssegnare ? `Assegna ${daAssegnare.nome}` : ''}
        onChiudi={chiudiAssegna}
      >
        {daAssegnare && (
          <FormAssegna
            giocatore={daAssegnare}
            fantallenatori={fantallenatori}
            onAssegnato={assegnato}
            onAnnulla={chiudiAssegna}
          />
        )}
      </Modale>
    </section>
  )
}

export default ElencoGiocatori
