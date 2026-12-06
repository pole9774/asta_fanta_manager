import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getAcquisti, getAsta, getFantallenatori } from '../api'
import type { Acquisto, Asta, Fantallenatore } from '../api'
import BadgeTipo from '../components/BadgeTipo'
import ElencoGiocatori from '../components/ElencoGiocatori'
import { classi } from '../utils/classi'
import { testoErrore } from '../utils/errori'

interface DatiAsta {
  asta: Asta
  fantallenatori: Fantallenatore[]
  acquisti: Acquisto[]
}

function PaginaAsta() {
  const { id } = useParams()
  const [dati, setDati] = useState<DatiAsta | null>(null)
  const [errore, setErrore] = useState<string | null>(null)

  useEffect(() => {
    const astaId = Number(id)
    Promise.all([getAsta(astaId), getFantallenatori(astaId), getAcquisti(astaId)])
      .then(([asta, fantallenatori, acquisti]) => setDati({ asta, fantallenatori, acquisti }))
      .catch((e: unknown) => setErrore(testoErrore(e)))
  }, [id])

  function acquistato(acquisto: Acquisto) {
    setDati((prec) => prec && { ...prec, acquisti: [...prec.acquisti, acquisto] })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/" className={classi.pulsanteSecondario}>
          ← Aste
        </Link>
        {dati && (
          <>
            <h2 className="text-lg font-semibold">{dati.asta.nome}</h2>
            <BadgeTipo tipo={dati.asta.tipo} />
          </>
        )}
      </div>

      {errore ? (
        <p className={classi.errore}>{errore}</p>
      ) : !dati ? (
        <p className={classi.testoSecondario}>Caricamento...</p>
      ) : (
        <ElencoGiocatori
          key={dati.asta.id}
          asta={dati.asta}
          fantallenatori={dati.fantallenatori}
          acquisti={dati.acquisti}
          onAcquistato={acquistato}
        />
      )}
    </div>
  )
}

export default PaginaAsta
