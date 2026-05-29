import { prisma } from '@/lib/prisma'

export async function getAllZones() {
  const datasets = await prisma.dataset.findMany({
    select: { zona: true },
    distinct: ['zona'],
  })
  
  return datasets.map((d, i) => ({
    id: i + 1,
    name: d.zona,
    geometry: null,
  }))
}

export async function getZoneById(id: number) {
  // Since we don't have real Zone IDs anymore, just return a dummy if needed
  // or you could look up the 'zona' by some index. 
  // It's better to use 'getZoneByName' if the app needs it.
  return null
}

export async function getZoneByName(name: string) {
  const dataset = await prisma.dataset.findFirst({
    where: { zona: name },
  })
  if (!dataset) return null
  return {
    id: 1, // Dummy ID
    name: dataset.zona,
    geometry: null,
  }
}
