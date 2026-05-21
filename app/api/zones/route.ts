import { NextResponse } from 'next/server'
import { sampleZones } from '@/features/zones/services/zone.service'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const zones = await prisma.zone.findMany({
      select: {
        id: true,
        name: true,
        geometry: true,
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(zones.length > 0 ? zones : sampleZones)
  } catch (error) {
    console.error('[API_ZONES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
