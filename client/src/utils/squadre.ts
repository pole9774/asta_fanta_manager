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

export function logoSquadra(squadra: string): string {
  const cercata = squadra.trim().toLowerCase()
  const trovata = SQUADRE.find((s) => s.toLowerCase() === cercata)
  return `${import.meta.env.BASE_URL}teams/${trovata ?? 'default'}.png`
}
