import { IncidentType } from '@/app/generated/prisma/client'
import type { IncidentReportPayload } from '@/features/incidents/types/incident.types'
import { prisma } from '@/lib/prisma'

export async function createIncidentReport(payload: IncidentReportPayload) {
  const title = `${payload.type} - ${payload.location}`.slice(0, 255)

  const typeMap: Record<string, typeof IncidentType[keyof typeof IncidentType]> = {
    'CamiÃ³n no pasÃ³': IncidentType.MISSED_COLLECTION,
    'Basura acumulada': IncidentType.OTHER,
    'Contenedor lleno': IncidentType.OTHER,
    'Punto crÃ­tico': IncidentType.OTHER,
  }

  const mappedType = typeMap[payload.type] ?? IncidentType.OTHER
  const description = payload.location
    ? `UbicaciÃ³n: ${payload.location}. ${payload.description}`
    : payload.description

  return prisma.incident.create({
    data: {
      title,
      type: mappedType,
      description,
      images:
        payload.photoName || payload.photoType
          ? [
              {
                name: payload.photoName ?? null,
                type: payload.photoType ?? null,
              },
            ]
          : undefined,
    },
  })
}
