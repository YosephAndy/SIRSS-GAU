import { IncidentType } from '@/app/generated/prisma/client'
import type { IncidentReportPayload } from '@/features/incidents/types/incident.types'
import { prisma } from '@/lib/prisma'

export async function createIncidentReport(payload: IncidentReportPayload) {
  const typeMap: Record<string, typeof IncidentType[keyof typeof IncidentType]> = {
    'Camión no pasó': IncidentType.MISSED_COLLECTION,
    'Basura acumulada': IncidentType.SPILL,
    'Contenedor lleno': IncidentType.SPILL,
    'Punto crítico': IncidentType.BLOCKED_ROAD,
  }

  const mappedType = typeMap[payload.type] ?? IncidentType.OTHER
  const fullDescription = `Ubicación: ${payload.location}\n\n${payload.description}`

  // Generar código de seguimiento único (ej: INC-ABC1234)
  const trackingCode = `INC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

  return prisma.incident.create({
    data: {
      title: payload.type,
      type: mappedType,
      description: fullDescription,
      trackingCode,
      images: payload.imageUrl ? [payload.imageUrl] : undefined,
    },
  })
}
