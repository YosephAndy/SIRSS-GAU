import * as z from 'zod'
import { Day } from '@/app/generated/prisma/client'

export const createScheduleSchema = z.object({
  zoneId: z.number().int().positive('ZoneId debe ser un numero positivo'),
  day: z.enum(['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Usa formato HH:MM'),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Usa formato HH:MM'),
  referenceStreet: z.string().optional(),
  referencePoint: z.string().optional(),
  serviceLabel: z.string().optional(),
  mapLat: z.number().min(-90).max(90).optional(),
  mapLng: z.number().min(-180).max(180).optional(),
})

export const updateScheduleSchema = createScheduleSchema.partial()

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>