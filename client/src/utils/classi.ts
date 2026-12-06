const base = 'rounded-md font-medium disabled:cursor-not-allowed disabled:opacity-50'
const pulsante = `${base} px-3 py-1.5 text-sm`
// Per le righe degli elenchi fitti (giocatori).
const piccolo = `${base} px-2 py-1 text-xs`

const colori = {
  primario: 'bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500',
  secondario:
    'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
  pericolo:
    'border border-red-300 bg-white text-red-600 hover:bg-red-50 dark:border-red-800 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950',
}

const riquadro = 'rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800'

export const classi = {
  card: `${riquadro} p-4`,
  // Card senza padding, per gli elenchi con righe separate da divisori.
  riquadro,
  input:
    'rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900',
  pulsantePrimario: `${pulsante} ${colori.primario}`,
  pulsanteSecondario: `${pulsante} ${colori.secondario}`,
  pulsantePericolo: `${pulsante} ${colori.pericolo}`,
  pulsantePrimarioPiccolo: `${piccolo} ${colori.primario}`,
  pulsanteSecondarioPiccolo: `${piccolo} ${colori.secondario}`,
  pulsantePericoloPiccolo: `${piccolo} ${colori.pericolo}`,
  errore: 'text-sm text-red-600 dark:text-red-400',
  etichetta: 'flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-400',
  testoSecondario: 'text-slate-500 dark:text-slate-400',
  badge: 'rounded px-1 py-0.5 text-[10px] leading-3 font-semibold',
}

// Pulsanti a segmenti (tema): attivo / non attivo. I ruoli usano i loro colori (utils/ruoli.ts).
export const classiSegmento = (attivo: boolean) =>
  `rounded px-2.5 py-1 ${
    attivo
      ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
  }`

export const coloriTipo = {
  classic: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  mantra: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
}
