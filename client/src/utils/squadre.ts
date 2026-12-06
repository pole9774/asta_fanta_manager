// Le squadre che hanno un logo in public/teams/<Squadra>.png (quando si aggiunge un logo va aggiunto qui).
export const SQUADRE = [
  'Atalanta',
  'Bologna',
  'Cagliari',
  'Como',
  'Fiorentina',
  'Frosinone',
  'Genoa',
  'Inter',
  'Juventus',
  'Lazio',
  'Lecce',
  'Milan',
  'Monza',
  'Napoli',
  'Parma',
  'Roma',
  'Sassuolo',
  'Torino',
  'Udinese',
  'Venezia',
]

// La squadra è un testo libero: si confronta senza badare a maiuscole e minuscole, e senza logo si usa default.png.
export function logoSquadra(squadra: string): string {
  const cercata = squadra.trim().toLowerCase()
  const trovata = SQUADRE.find((s) => s.toLowerCase() === cercata)
  return `${import.meta.env.BASE_URL}teams/${trovata ?? 'default'}.png`
}
