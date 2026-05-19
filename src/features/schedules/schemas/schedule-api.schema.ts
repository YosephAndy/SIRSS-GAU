import { z } from 'zod'
import { WasteType } from '@/generated/prisma'

/**
 * Esquema de validación para los parámetros de búsqueda del endpoint GET /api/schedules.
 */
export const scheduleSearchSchema = z.object({
  zoneId: z.string().optional().catch(undefined),
  streetName: z.string().optional().catch(undefined),
  wasteType: z.nativeEnum(WasteType).optional().catch(undefined),
  includeInactive: z.enum(['true', 'false']).optional().transform(val => val === 'true').catch(false)
})
