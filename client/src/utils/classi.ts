const pulsante = 'rounded-md px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50'

export const classi = {
  input:
    'rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
  pulsantePrimario: `${pulsante} bg-blue-600 text-white hover:bg-blue-700`,
  pulsanteSecondario: `${pulsante} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100`,
  pulsantePericolo: `${pulsante} border border-red-300 bg-white text-red-600 hover:bg-red-50`,
  errore: 'text-sm text-red-600',
}
