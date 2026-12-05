import { Link } from 'react-router'
import { classi } from '../utils/classi'

function PaginaAsta() {
  return (
    <Link to="/" className={`inline-block ${classi.pulsanteSecondario}`}>
      ← Torna alle aste
    </Link>
  )
}

export default PaginaAsta
