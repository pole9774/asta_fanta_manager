const pulsante = 'rounded-md px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50'

export const classi = {
  card: 'rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800',
  input:
    'rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900',
  pulsantePrimario: `${pulsante} bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500`,
  pulsanteSecondario: `${pulsante} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`,
  pulsantePericolo: `${pulsante} border border-red-300 bg-white text-red-600 hover:bg-red-50 dark:border-red-800 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950`,
  errore: 'text-sm text-red-600 dark:text-red-400',
}
