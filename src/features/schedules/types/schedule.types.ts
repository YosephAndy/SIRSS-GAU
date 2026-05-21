import type { Schedule, Zone } from '@/app/generated/prisma/client'

export type ScheduleWithZone = Schedule & {
  zone: Pick<Zone, 'id' | 'name' | 'geometry'>
  referenceStreet?: string
  referencePoint?: string
  serviceLabel?: string
  mapPosition?: {
    x: number
    y: number
  }
  mapPoint?: {
    lat: number
    lng: number
  }
}
