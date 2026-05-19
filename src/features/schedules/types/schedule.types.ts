import type { Schedule, Zone, WasteType } from '@/generated/prisma'

/** Horario completo tal como viene de Prisma. */
export type ScheduleRecord = Schedule

/** Horario con la zona anidada (el formato más común para mostrar al ciudadano). */
export type ScheduleWithZone = Schedule & {
  zone: Zone
}

/** Filtros para la query combinada de búsqueda de horarios. */
export type ScheduleFilterInput = {
  /** ID de zona para filtrar (opcional). */
  zoneId?: string
  /** Nombre de calle para búsqueda parcial, case-insensitive (opcional). */
  streetName?: string
  /** Tipo de residuo (opcional). */
  wasteType?: WasteType
  /** Si se omite, por defecto solo retorna los horarios activos. */
  includeInactive?: boolean
}

/** Payload para crear un nuevo horario (usado en Server Action del PR5). */
export type CreateScheduleInput = {
  zoneId: string
  streetName?: string
  startTime: string
  endTime: string
  daysOfWeek: string[]
  wasteType: WasteType
  isActive?: boolean
}

/** Payload para actualizar un horario existente. */
export type UpdateScheduleInput = Partial<CreateScheduleInput>

export type { WasteType }
