import { useEffect, useState } from 'react'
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
          className={`rounded px-2.5 py-1 ${
            tema === o.tema
              ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          {o.etichetta}
        </button>
      ))}
    </div>
  )
}

export default SelettoreTema
