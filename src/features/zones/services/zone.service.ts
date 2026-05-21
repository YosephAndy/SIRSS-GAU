import { prisma } from '@/lib/prisma'
import type { ZoneRecord } from '@/features/zones/types/zone.types'

export const sampleZones: ZoneRecord[] = [
  {
    id: 999,
    name: 'Wanchaq',
    geometry: {
      type: 'Point',
      coordinates: [-71.978, -13.52],
    },
  },
]

export async function getAllZones(): Promise<ZoneRecord[]> {
  const zones = await prisma.zone.findMany({
    select: {
      id: true,
      name: true,
      geometry: true,
    },
    orderBy: { name: 'asc' },
  })

  return zones.length > 0 ? zones : sampleZones
}
