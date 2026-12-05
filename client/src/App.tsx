import { Link, Navigate, Route, Routes } from 'react-router'
import ListaAste from './pages/ListaAste'
import PaginaAsta from './pages/PaginaAsta'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <Link to="/" className="text-xl font-bold text-slate-800 hover:text-slate-600">
            Asta Fanta Manager
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-4">
        <Routes>
          <Route path="/" element={<ListaAste />} />
          <Route path="/aste/:id" element={<PaginaAsta />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
