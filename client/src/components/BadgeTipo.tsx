import type { TipoAsta } from '../api'
import { coloriTipo } from '../utils/classi'

function BadgeTipo({ tipo }: { tipo: TipoAsta }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${coloriTipo[tipo]}`}>{tipo}</span>
}

export default BadgeTipo
