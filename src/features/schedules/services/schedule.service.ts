import { Day } from '@/app/generated/prisma/client'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'
import { prisma } from '@/lib/prisma'

const sampleZone = {
  id: 999,
  name: 'Wanchaq',
  geometry: {
    type: 'Point',
    coordinates: [-71.978, -13.52],
  },
}

export const sampleSchedules: ScheduleWithZone[] = [
  {
    id: 9001,
    zoneId: sampleZone.id,
    day: Day.LUNES,
    startTime: '06:30',
    endTime: '07:10',
    createdAt: new Date('2026-05-21T08:00:00.000Z'),
    zone: sampleZone,
    referenceStreet: 'Av. de la Cultura',
    referencePoint: 'Tramo Coliseo Cerrado - UNSAAC',
    serviceLabel: 'Recojo matutino',
    mapPosition: { x: 62, y: 32 },
    mapPoint: { lat: -13.5212, lng: -71.9634 },
  },
  {
    id: 9002,
    zoneId: sampleZone.id,
    day: Day.MARTES,
    startTime: '07:15',
    endTime: '07:50',
    createdAt: new Date('2026-05-21T08:00:00.000Z'),
    zone: sampleZone,
    referenceStreet: 'Av. Garcilaso',
    referencePoint: 'Tramo Estacion Wanchaq - Av. La Cultura',
    serviceLabel: 'Paso por avenida principal',
    mapPosition: { x: 45, y: 52 },
    mapPoint: { lat: -13.5258, lng: -71.9722 },
  },
  {
    id: 9003,
    zoneId: sampleZone.id,
    day: Day.MIERCOLES,
    startTime: '08:00',
    endTime: '08:40',
    createdAt: new Date('2026-05-21T08:00:00.000Z'),
    zone: sampleZone,
    referenceStreet: 'Av. Huayruropata',
    referencePoint: 'Tramo mercado - parque principal',
    serviceLabel: 'Recojo en zona comercial',
    mapPosition: { x: 58, y: 65 },
    mapPoint: { lat: -13.5276, lng: -71.9667 },
  },
  {
    id: 9004,
    zoneId: sampleZone.id,
    day: Day.JUEVES,
    startTime: '09:00',
    endTime: '09:35',
    createdAt: new Date('2026-05-21T08:00:00.000Z'),
    zone: sampleZone,
    referenceStreet: 'Jr. Tullumayo',
    referencePoint: 'Calles interiores hacia el centro de Wanchaq',
    serviceLabel: 'Recojo en calles interiores',
    mapPosition: { x: 35, y: 42 },
    mapPoint: { lat: -13.5226, lng: -71.9747 },
  },
  {
    id: 9005,
    zoneId: sampleZone.id,
    day: Day.VIERNES,
    startTime: '18:00',
    endTime: '18:40',
    createdAt: new Date('2026-05-21T08:00:00.000Z'),
    zone: sampleZone,
    referenceStreet: 'Av. Los Incas',
    referencePoint: 'Tramo residencial cercano a colegios',
    serviceLabel: 'Recojo vespertino',
    mapPosition: { x: 70, y: 52 },
    mapPoint: { lat: -13.5314, lng: -71.9589 },
  },
]

export async function getAllSchedules(): Promise<ScheduleWithZone[]> {
  const schedules = await prisma.schedule.findMany({
    include: {
      zone: {
        select: {
          id: true,
          name: true,
          geometry: true,
        },
      },
    },
    orderBy: [
      { zoneId: 'asc' },
      { day: 'asc' },
      { startTime: 'asc' },
    ],
  })

  return schedules.length > 0 ? schedules : sampleSchedules
}
