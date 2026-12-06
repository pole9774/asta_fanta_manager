import ElencoGiocatori from '../components/ElencoGiocatori'
import { useContestoAsta } from '../utils/contestoAsta'

function SchedaGiocatori() {
  const { asta, fantallenatori, acquisti, onAcquistoCreato, onRuoloScelto } = useContestoAsta()
  return (
    <ElencoGiocatori
      key={asta.id}
      asta={asta}
      fantallenatori={fantallenatori}
      acquisti={acquisti}
      onAcquistato={onAcquistoCreato}
      onRuoloScelto={onRuoloScelto}
    />
  )
}

export default SchedaGiocatori
