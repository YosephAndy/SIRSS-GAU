import { prisma } from '@/lib/prisma'
import type { IncidentReportPayload } from '@/features/incidents/types/incident.types'

/**
 * Crea un reporte de incidencia ciudadana.
 * Mapea el formulario público (sin autenticación) al modelo Incident del sistema.
 * El tipo de incidencia del formulario se mapea a IncidentType del schema.
 */
export async function createIncidentReport(
  payload: IncidentReportPayload,
  client: typeof prisma = prisma,
) {
  const typeMap: Record<string, 'MISSED_COLLECTION' | 'SPILL' | 'BLOCKED_ROAD' | 'VEHICLE_BREAKDOWN' | 'OTHER'> = {
    'Camión no pasó': 'MISSED_COLLECTION',
    'Basura acumulada': 'SPILL',
    'Contenedor lleno': 'SPILL',
    'Punto crítico': 'BLOCKED_ROAD',
  }

  const mappedType = typeMap[payload.type] ?? 'OTHER'
  const fullDescription = `Ubicación: ${payload.location}\n\n${payload.description}`
  const trackingCode = `INC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

  return client.incident.create({
    data: {
      title: payload.type,
      type: mappedType,
      description: fullDescription,
      trackingCode,
      lat: payload.latitude,
      lng: payload.longitude,
    },
  })
}
