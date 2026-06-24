import { prisma } from '@/lib/prisma'

export async function getAllZones() {
  const zones = await prisma.zone.findMany({
    orderBy: { name: 'asc' },
  })

  return zones.map((z) => ({
    id: z.id,
    name: z.name,
  }))
}

export async function getZoneById(id: number) {
  return prisma.zone.findUnique({
    where: { id },
  })
}

export async function getZoneByName(name: string) {
  return prisma.zone.findUnique({
    where: { name },
  })
}