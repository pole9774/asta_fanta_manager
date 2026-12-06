import { ApiError } from '../api'

export class ErroreFile extends Error {}

export function testoErrore(e: unknown): string {
  if (e instanceof ApiError) {
    return e.dettagli.length > 0 ? e.dettagli.map((d) => d.messaggio).join('. ') : e.message
  }
  if (e instanceof ErroreFile) {
    return e.message
  }
  return 'Errore imprevisto'
}
