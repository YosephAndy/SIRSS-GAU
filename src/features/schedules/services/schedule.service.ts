import { prisma } from '@/lib/prisma'
import { Day } from '@/generated/prisma/enums'

export async function getAllSchedules() {
  return prisma.schedule.findMany({
    include: {
      zone: true,
    },
    orderBy: [
      { day: 'asc' },
      { startTime: 'asc' },
    ],
  })
}

export async function getSchedulesByZoneId(zoneId: number) {
  return prisma.schedule.findMany({
    where: { zoneId },
    include: {
      zone: true,
    },
    orderBy: {
      startTime: 'asc',
    },
  })
}

export async function createSchedule(data: {
  zoneId: number
  day: Day
  startTime: string
  endTime: string
}) {
  return prisma.schedule.create({
    data,
    include: {
      zone: true,
    },
  })
}

export async function deleteSchedule(id: number) {
  return prisma.schedule.delete({
    where: { id },
  })
}

export async function updateSchedule(id: number, data: {
  zoneId: number
  day: Day
  startTime: string
  endTime: string
}) {
  return prisma.schedule.update({
    where: { id },
    data,
    include: {
      zone: true,
    },
  })
}
