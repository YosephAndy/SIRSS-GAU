import { prisma } from '@/lib/prisma'
import type {
  ScheduleWithZone,
  ScheduleFilterInput,
  CreateScheduleInput,
} from '@/features/schedules/types/schedule.types'

/** Incluye siempre la zona anidada en las queries de horarios. */
const scheduleWithZoneInclude = {
  zone: true,
} as const

/**
 * Retorna todos los horarios activos con su zona anidada,
 * ordenados por zona y hora de inicio.
 */
export async function getAllSchedules(): Promise<ScheduleWithZone[]> {
  return prisma.schedule.findMany({
    where: { isActive: true },
    include: scheduleWithZoneInclude,
    orderBy: [
      { zone: { name: 'asc' } },
      { startTime: 'asc' },
    ],
  })
}

/**
 * Retorna los horarios de una zona específica.
 * Solo incluye horarios activos por defecto.
 *
 * @param zoneId - ID de la zona a filtrar.
 */
export async function getSchedulesByZoneId(
  zoneId: string
): Promise<ScheduleWithZone[]> {
  return prisma.schedule.findMany({
    where: {
      zoneId,
      isActive: true,
    },
    include: scheduleWithZoneInclude,
    orderBy: { startTime: 'asc' },
  })
}

/**
 * Busca horarios que correspondan a un nombre de calle.
 * La búsqueda es parcial y case-insensitive (usando `contains` + `mode: insensitive`).
 *
 * @param streetName - Texto parcial del nombre de calle.
 */
export async function getSchedulesByStreet(
  streetName: string
): Promise<ScheduleWithZone[]> {
  return prisma.schedule.findMany({
    where: {
      isActive: true,
      streetName: {
        contains: streetName,
        mode: 'insensitive',
      },
    },
    include: scheduleWithZoneInclude,
    orderBy: { startTime: 'asc' },
  })
}

/**
 * Query combinada: filtra horarios por zona y/o nombre de calle.
 * Es el método principal consumido por el endpoint público (PR2).
 *
 * Lógica:
 * - Si se provee `streetName`, busca por calle (ignora `zoneId`).
 * - Si se provee `zoneId`, filtra por zona.
 * - Si ambos están vacíos, retorna todos los activos.
 * - `wasteType` es un filtro adicional opcional.
 * - `includeInactive` permite al admin ver horarios desactivados.
 */
export async function getSchedulesByZoneOrStreet(
  filter: ScheduleFilterInput
): Promise<ScheduleWithZone[]> {
  const { zoneId, streetName, wasteType, includeInactive } = filter

  return prisma.schedule.findMany({
    where: {
      // Solo activos a menos que se pida explícitamente incluir inactivos
      ...(includeInactive ? {} : { isActive: true }),

      // Búsqueda por calle tiene prioridad sobre zona
      ...(streetName
        ? {
            streetName: {
              contains: streetName,
              mode: 'insensitive' as const,
            },
          }
        : zoneId
          ? { zoneId }
          : {}),

      // Filtro adicional por tipo de residuo
      ...(wasteType ? { wasteType } : {}),
    },
    include: scheduleWithZoneInclude,
    orderBy: [
      { zone: { name: 'asc' } },
      { startTime: 'asc' },
    ],
  })
}

/**
 * Retorna un horario por su ID con la zona anidada.
 * Devuelve null si no existe.
 */
export async function getScheduleById(
  id: string
): Promise<ScheduleWithZone | null> {
  return prisma.schedule.findUnique({
    where: { id },
    include: scheduleWithZoneInclude,
  })
}

/**
 * Crea un nuevo horario en la base de datos.
 */
export async function createSchedule(
  data: CreateScheduleInput
): Promise<ScheduleWithZone> {
  return prisma.schedule.create({
    data,
    include: scheduleWithZoneInclude,
  })
}
