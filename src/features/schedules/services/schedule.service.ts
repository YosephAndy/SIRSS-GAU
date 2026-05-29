import { prisma } from '@/lib/prisma'

export async function getAllSchedules() {
  return prisma.dataset.findMany({
    orderBy: [
      { id: 'asc' },
    ],
  })
}

export async function getSchedulesByZone(zona: string) {
  return prisma.dataset.findMany({
    where: { zona },
    orderBy: {
      id: 'asc',
    },
  })
}

export async function createSchedule(data: {
  zona: string
  turno: string
  dias: string
  orden: number
  punto_salida: string
  punto_llegada: string
  hora_salida: string
  hora_llegada: string
  campaneo: number
  observaciones?: string | null
}) {
  return prisma.dataset.create({
    data,
  })
}

export async function deleteSchedule(id: number) {
  return prisma.dataset.delete({
    where: { id },
  })
}

export async function updateSchedule(id: number, data: {
  zona?: string
  turno?: string
  dias?: string
  orden?: number
  punto_salida?: string
  punto_llegada?: string
  hora_salida?: string
  hora_llegada?: string
  campaneo?: number
  observaciones?: string | null
}) {
  return prisma.dataset.update({
    where: { id },
    data,
  })
}
