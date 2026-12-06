import { Link, Navigate, Route, Routes } from 'react-router'
import SelettoreTema from './components/SelettoreTema'
import ListaAste from './pages/ListaAste'
import PaginaAsta from './pages/PaginaAsta'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-2 py-3 sm:px-4">
          <Link
            to="/"
            className="text-xl font-bold text-slate-800 hover:text-slate-600 dark:text-slate-100 dark:hover:text-slate-300"
          >
            Asta Fanta Manager
          </Link>
          <SelettoreTema />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-2 py-4 sm:px-4">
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
