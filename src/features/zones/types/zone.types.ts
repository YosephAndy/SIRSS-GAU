import type { Zone } from '@/app/generated/prisma/client'

export type ZoneRecord = Pick<Zone, 'id' | 'name' | 'geometry'>
