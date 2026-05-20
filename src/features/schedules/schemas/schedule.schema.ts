import { z } from 'zod'
import { Day } from '@/generated/prisma/enums'

export const scheduleFormSchema = z.object({
  zoneId: z.coerce.number({
    required_error: 'La zona es obligatoria',
    invalid_type_error: 'La zona seleccionada no es válida',
  }).positive('La zona seleccionada no es válida'),
  day: z.nativeEnum(Day, {
    required_error: 'El día de la semana es obligatorio',
  }),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'Formato de hora de inicio inválido (debe ser HH:MM)',
  }),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'Formato de hora de fin inválido (debe ser HH:MM)',
  }),
}).refine((data) => {
  const [startHour, startMin] = data.startTime.split(':').map(Number)
  const [endHour, endMin] = data.endTime.split(':').map(Number)
  const startTotalMinutes = startHour * 60 + startMin
  const endTotalMinutes = endHour * 60 + endMin
  return endTotalMinutes > startTotalMinutes
}, {
  message: 'La hora de fin debe ser posterior a la hora de inicio',
  path: ['endTime'],
})

export type ScheduleFormValues = z.infer<typeof scheduleFormSchema>
