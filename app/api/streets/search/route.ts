import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.toLowerCase().trim()

    if (!q || q.length < 2) {
      return NextResponse.json([])
    }

    const schedules = await prisma.schedule.findMany({
      where: {
        referenceStreet: {
          contains: q,
          mode: 'insensitive',
        },
      },
      include: {
        zone: { select: { id: true, name: true } },
      },
      distinct: ['referenceStreet'],
      take: 8,
    })

    if (schedules.length === 0) {
      return NextResponse.json(
        { message: 'No se encontraron calles con ese nombre' },
        { status: 404 }
      )
    }

    const streets = schedules.map(s => ({
      street: s.referenceStreet,
      zone: s.zone?.name,
      zoneId: s.zoneId,
      day: s.day,
      shift: s.shift,
      startTime: s.startTime,
      endTime: s.endTime,
    }))

    return NextResponse.json(streets)
  } catch (error) {
    console.error('Error en GET /api/streets/search:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}