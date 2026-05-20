import { prisma } from '@/lib/prisma'
import type { IncidentReportPayload } from '@/features/incidents/types/incident.types'

export async function createIncidentReport(
  payload: IncidentReportPayload
) {
  return prisma.incident.create({
    data: payload,
  })
}
