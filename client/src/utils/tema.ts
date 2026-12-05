export type Tema = 'chiaro' | 'scuro' | 'sistema'

const CHIAVE = 'tema'

export const querySistemaScuro = () => window.matchMedia('(prefers-color-scheme: dark)')

export function leggiTema(): Tema {
  const valore = localStorage.getItem(CHIAVE)
  return valore === 'chiaro' || valore === 'scuro' ? valore : 'sistema'
}

export function salvaTema(tema: Tema) {
  if (tema === 'sistema') localStorage.removeItem(CHIAVE)
  else localStorage.setItem(CHIAVE, tema)
}

export function applicaTema(tema: Tema) {
  const scuro = tema === 'scuro' || (tema === 'sistema' && querySistemaScuro().matches)
  document.documentElement.classList.toggle('dark', scuro)
}
