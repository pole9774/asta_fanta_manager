import { useEffect, useState } from 'react'
import { classiSegmento } from '../utils/classi'
import { applicaTema, leggiTema, querySistemaScuro, salvaTema } from '../utils/tema'
import type { Tema } from '../utils/tema'

const opzioni: { tema: Tema; etichetta: string }[] = [
  { tema: 'chiaro', etichetta: 'Chiaro' },
  { tema: 'scuro', etichetta: 'Scuro' },
  { tema: 'sistema', etichetta: 'Sistema' },
]

function SelettoreTema() {
  const [tema, setTema] = useState(leggiTema)

  useEffect(() => {
    applicaTema(tema)
    salvaTema(tema)
    if (tema !== 'sistema') return

    const query = querySistemaScuro()
    const aggiorna = () => applicaTema('sistema')
    query.addEventListener('change', aggiorna)
    return () => query.removeEventListener('change', aggiorna)
  }, [tema])

  return (
    <div
      role="group"
      aria-label="Tema"
      className="flex rounded-md border border-slate-300 p-0.5 text-sm dark:border-slate-600"
    >
      {opzioni.map((o) => (
        <button
          key={o.tema}
          type="button"
          aria-pressed={tema === o.tema}
          onClick={() => setTema(o.tema)}
          className={classiSegmento(tema === o.tema)}
        >
          {o.etichetta}
        </button>
      ))}
    </div>
  )
}

export default SelettoreTema
