import type { ApiResponse } from '@/types/api-response'

/**
 * Fetcher genérico para ser usado con SWR.
 * Realiza una petición GET y parsea la respuesta JSON.
 * Lanza un error si la propiedad success de ApiResponse es false o si el status HTTP no es ok.
 */
export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  
  // Parseamos la respuesta asumiendo el contrato ApiResponse
  const json: ApiResponse<T> = await res.json()
  
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Ocurrió un error al cargar los datos')
  }
  
  // Retornamos directamente el campo data ya tipado
  return json.data as T
}
