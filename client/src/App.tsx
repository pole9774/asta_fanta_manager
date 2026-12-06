import { Link, Navigate, Route, Routes, useMatch } from 'react-router'
import SelettoreTema from './components/SelettoreTema'
import ListaAste from './pages/ListaAste'
import PaginaAsta from './pages/PaginaAsta'
import SchedaFantallenatori from './pages/SchedaFantallenatori'
import SchedaGiocatori from './pages/SchedaGiocatori'

function App() {
  const schedaFantallenatori = useMatch('/aste/:id/fantallenatori') !== null
  const schedaGiocatori = useMatch('/aste/:id') !== null
  const larghezza = schedaFantallenatori ? 'max-w-none' : schedaGiocatori ? 'max-w-6xl xl:max-w-7xl' : 'max-w-6xl'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className={`mx-auto flex ${larghezza} items-center justify-between gap-3 px-2 py-3 sm:px-4`}>
          <Link
            to="/"
            className="text-xl font-bold text-slate-800 hover:text-slate-600 dark:text-slate-100 dark:hover:text-slate-300"
          >
            Asta Fanta Manager
          </Link>
          <SelettoreTema />
        </div>
      </header>
      <main className={`mx-auto ${larghezza} px-2 py-4 sm:px-4`}>
        <Routes>
          <Route path="/" element={<ListaAste />} />
          <Route path="/aste/:id" element={<PaginaAsta />}>
            <Route index element={<SchedaGiocatori />} />
            <Route path="fantallenatori" element={<SchedaFantallenatori />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
