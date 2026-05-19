import { z } from 'zod'
import { WasteType } from '@/generated/prisma'

const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/

export const scheduleFormSchema = z.object({
  zoneId: z.string().min(1, 'Debes seleccionar una zona'),
  streetName: z.string().optional(),
  startTime: z
    .string()
    .min(1, 'La hora de inicio es requerida')
    .regex(timeRegex, 'Formato de hora inválido (HH:MM)'),
  endTime: z
    .string()
    .min(1, 'La hora de fin es requerida')
    .regex(timeRegex, 'Formato de hora inválido (HH:MM)'),
  daysOfWeek: z
    .array(z.string())
    .min(1, 'Debes seleccionar al menos un día de la semana'),
  wasteType: z.nativeEnum(WasteType, {
    message: 'Debes seleccionar un tipo de residuo válido',
  }),
}).refine(data => {
  // Opcional: Validar que startTime sea menor a endTime
  if (data.startTime && data.endTime) {
    const start = new Date(`1970-01-01T${data.startTime}:00`)
    const end = new Date(`1970-01-01T${data.endTime}:00`)
    return start < end
  }
  return true
}, {
  message: 'La hora de inicio debe ser anterior a la hora de fin',
  path: ['endTime']
})

export type ScheduleFormValues = z.infer<typeof scheduleFormSchema>
