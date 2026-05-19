import { prisma } from '@/lib/prisma'
import type { ZoneRecord, ZoneWithSchedules } from '@/features/zones/types/zone.types'

/**
 * Retorna todas las zonas ordenadas alfabéticamente.
 * Se usa en selects, filtros y la página pública de horarios.
 */
export async function getAllZones(): Promise<ZoneRecord[]> {
  return prisma.zone.findMany({
    orderBy: { name: 'asc' },
  })
}

/**
 * Retorna una zona por su ID, incluyendo sus horarios activos anidados.
 * Devuelve null si la zona no existe.
 */
export async function getZoneById(id: string): Promise<ZoneWithSchedules | null> {
  return prisma.zone.findUnique({
    where: { id },
    include: {
      schedules: {
        where: { isActive: true },
        orderBy: { startTime: 'asc' },
      },
    },
  })
}

/**
 * Retorna todas las zonas con sus horarios activos anidados.
 * Útil para la vista pública de "Horarios por Zona".
 */
export async function getAllZonesWithSchedules(): Promise<ZoneWithSchedules[]> {
  return prisma.zone.findMany({
    orderBy: { name: 'asc' },
    include: {
      schedules: {
        where: { isActive: true },
        orderBy: { startTime: 'asc' },
      },
    },
  })
}
