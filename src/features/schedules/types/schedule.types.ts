import type { Schedule, Zone } from '@/app/generated/prisma/client'

export type ScheduleWithZone = Schedule & {
  zone: Pick<Zone, 'id' | 'name' | 'geometry'>
}
