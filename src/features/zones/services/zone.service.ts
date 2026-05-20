import { prisma } from '@/lib/prisma'

export async function getAllZones() {
  return prisma.zone.findMany({
    orderBy: {
      name: 'asc',
    },
  })
}

export async function getZoneById(id: number) {
  return prisma.zone.findUnique({
    where: { id },
  })
}
