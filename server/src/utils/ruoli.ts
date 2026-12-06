import { HttpError } from './HttpError.js';

export const RUOLI_CLASSIC = ['P', 'D', 'C', 'A'] as const;
export type RuoloClassic = (typeof RUOLI_CLASSIC)[number];

export const RUOLI_MANTRA = ['P', 'Dc', 'Dd', 'Ds', 'B', 'M', 'E', 'C', 'T', 'W', 'A', 'Pc'] as const;

export const MAX_RUOLI_MANTRA = 3;

const SINONIMI_MANTRA: Record<string, string> = { por: 'P' };

export const isRuoloClassic = (ruolo: string): ruolo is RuoloClassic =>
  (RUOLI_CLASSIC as readonly string[]).includes(ruolo);

export function normalizzaRuoliMantra(testo: string): string[] {
  const parti = testo.split('/').map((p) => p.trim());
  if (parti.some((p) => p === '')) {
    throw new HttpError(400, 'Il ruolo mantra deve essere fatto di ruoli separati da "/", es. Dc/Dd');
  }

  const scelti = new Set<string>();
  for (const parte of parti) {
    const minuscolo = parte.toLowerCase();
    const ruolo = SINONIMI_MANTRA[minuscolo] ?? RUOLI_MANTRA.find((r) => r.toLowerCase() === minuscolo);
    if (!ruolo) {
      throw new HttpError(400, `Ruolo mantra "${parte}" non riconosciuto: i ruoli sono ${RUOLI_MANTRA.join(', ')}`);
    }
    if (scelti.has(ruolo)) {
      throw new HttpError(400, `Il ruolo ${ruolo} è indicato più di una volta`);
    }
    scelti.add(ruolo);
  }

  if (scelti.size > MAX_RUOLI_MANTRA) {
    throw new HttpError(400, `Un giocatore può avere al massimo ${MAX_RUOLI_MANTRA} ruoli mantra`);
  }
  return RUOLI_MANTRA.filter((r) => scelti.has(r));
}
