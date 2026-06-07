import { NextRequest, NextResponse } from 'next/server'
import { sampleZones } from '@/features/zones/services/zone.service'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createZoneSchema = z.object({
  name: z.string().min(1).max(255),
})

export async function GET(req: Request) {
  try {
    const zones = await prisma.zone.findMany({
      include: {
        schedules: { select: { id: true, day: true, shift: true, startTime: true, endTime: true } },
        routes: { select: { id: true, name: true, isActive: true } },
        incidents: { select: { id: true, status: true } },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(zones.length > 0 ? zones : sampleZones)
  } catch (error) {
    console.error('[API_ZONES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createZoneSchema.parse(body)

    const existingZone = await prisma.zone.findUnique({
      where: { name: data.name },
    })

    if (existingZone) {
      return NextResponse.json({ success: false, error: 'La zona ya existe' }, { status: 400 })
    }

    const zone = await prisma.zone.create({
      data: {
        name: data.name,
        geometry: {
          type: 'Polygon',
          coordinates: [[]],
        },
      },
      select: {
        id: true,
        name: true,
        geometry: true,
      },
    })

    return NextResponse.json({ success: true, data: zone }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_ZONES_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
