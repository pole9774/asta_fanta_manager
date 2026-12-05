import { get } from './http'

export const getHealth = () => get<{ status: string }>('/health')
