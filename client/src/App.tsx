import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const [status, setStatus] = useState('in attesa...')

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then((res) => res.json())
      .then((data: { status: string }) => setStatus(data.status))
      .catch(() => setStatus('server non raggiungibile'))
  }, [])

  return (
    <main>
      <h1>Asta Fanta Manager</h1>
      <p>Stato server: {status}</p>
    </main>
  )
}

export default App
