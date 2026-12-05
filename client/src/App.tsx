import { useEffect, useState } from 'react'
import { ApiError, getHealth } from './api'

function App() {
  const [status, setStatus] = useState('in attesa...')

  useEffect(() => {
    getHealth()
      .then((data) => setStatus(data.status))
      .catch((e: unknown) => setStatus(e instanceof ApiError ? e.message : 'errore sconosciuto'))
  }, [])

  return (
    <main>
      <h1>Asta Fanta Manager</h1>
      <p>Stato server: {status}</p>
    </main>
  )
}

export default App
