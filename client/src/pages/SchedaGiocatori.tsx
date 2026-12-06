import ElencoGiocatori from '../components/ElencoGiocatori'
import RiepilogoFantallenatori from '../components/RiepilogoFantallenatori'
import { useContestoAsta } from '../utils/contestoAsta'

function SchedaGiocatori() {
  const { asta, fantallenatori, acquisti, onAcquistoCreato, onRuoloScelto } = useContestoAsta()
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
      <div className="min-w-0 flex-1">
        <ElencoGiocatori
          key={asta.id}
          asta={asta}
          fantallenatori={fantallenatori}
          acquisti={acquisti}
          onAcquistato={onAcquistoCreato}
          onRuoloScelto={onRuoloScelto}
        />
      </div>
      <aside className="order-first shrink-0 xl:order-none xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:w-72 xl:overflow-y-auto">
        <RiepilogoFantallenatori asta={asta} fantallenatori={fantallenatori} acquisti={acquisti} />
      </aside>
    </div>
  )
}

export default SchedaGiocatori
