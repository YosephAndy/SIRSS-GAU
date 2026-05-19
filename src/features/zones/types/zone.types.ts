import type { Zone, Schedule, WasteType } from '@/generated/prisma'

/** Zona completa tal como viene de Prisma. */
export type ZoneRecord = Zone

/** Zona con sus horarios anidados (para vistas de detalle). */
export type ZoneWithSchedules = Zone & {
  schedules: Schedule[]
}

/** Payload para crear una nueva zona. */
export type CreateZoneInput = {
  name: string
  description?: string
  color?: string
}

/** Payload para actualizar una zona existente. */
export type UpdateZoneInput = Partial<CreateZoneInput>

export type { WasteType }
