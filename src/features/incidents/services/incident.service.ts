import { prisma } from '@/lib/prisma'
import type { IncidentReportPayload } from '@/features/incidents/types/incident.types'

/**
 * Crea un reporte de incidencia ciudadana.
 * Mapea el formulario público (sin autenticación) al modelo IncidentReport del sistema.
 */
export async function createIncidentReport(payload: IncidentReportPayload) {
  return prisma.incidentReport.create({
    data: payload,
  })
}
