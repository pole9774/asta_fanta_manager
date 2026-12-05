import type { DettaglioErrore } from './types'

const API_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  status: number
  dettagli: DettaglioErrore[]

  constructor(status: number, message: string, dettagli: DettaglioErrore[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.dettagli = dettagli
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function leggiErrore(res: Response): Promise<ApiError> {
  try {
    const corpo = (await res.json()) as { error?: string; dettagli?: DettaglioErrore[] }
    return new ApiError(res.status, corpo.error ?? `Errore HTTP ${res.status}`, corpo.dettagli ?? [])
  } catch {
    return new ApiError(res.status, `Errore HTTP ${res.status}`)
  }
}

async function richiesta<T>(metodo: Metodo, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method: metodo,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Server non raggiungibile')
  }

  if (!res.ok) {
    throw await leggiErrore(res)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return (await res.json()) as T
}

export const get = <T>(path: string) => richiesta<T>('GET', path)
export const post = <T>(path: string, body: unknown) => richiesta<T>('POST', path, body)
export const put = <T>(path: string, body: unknown) => richiesta<T>('PUT', path, body)
export const patch = <T>(path: string, body: unknown) => richiesta<T>('PATCH', path, body)
export const del = (path: string) => richiesta<void>('DELETE', path)
