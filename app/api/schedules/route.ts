import { NextResponse } from 'next/server'
import { sampleSchedules } from '@/features/schedules/services/schedule.service'
import { prisma } from '@/lib/prisma'

function filterSampleSchedules(streetName?: string | null) {
  const query = streetName?.trim().toLowerCase()
  if (!query) return sampleSchedules

  return sampleSchedules.filter((schedule) => {
    const searchableText = [
      schedule.zone.name,
      schedule.referenceStreet,
      schedule.referencePoint,
      schedule.serviceLabel,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const zoneIdParam = searchParams.get('zoneId')
    const streetName = searchParams.get('streetName')
    const fallbackSchedules = filterSampleSchedules(streetName)

    if (zoneIdParam) {
      const zoneId = parseInt(zoneIdParam, 10)
      const schedules = await prisma.schedule.findMany({
        where: { zoneId },
        include: { zone: true },
      })

      if (schedules.length > 0) {
        return NextResponse.json(schedules)
      }

      return NextResponse.json(
        fallbackSchedules.filter(schedule => schedule.zoneId === zoneId)
      )
    }

    if (streetName?.trim()) {
      const waypoints = await prisma.waypoint.findMany({
        where: { address: { contains: streetName.trim(), mode: 'insensitive' } },
        include: { route: { include: { zone: true } } },
      })

      const zoneIds = Array.from(new Set(waypoints.map(w => w.route.zoneId)))

      if (zoneIds.length > 0) {
        const schedules = await prisma.schedule.findMany({
          where: { zoneId: { in: zoneIds } },
          include: { zone: true },
        })

        return NextResponse.json(schedules.length > 0 ? schedules : fallbackSchedules)
      }

      const zones = await prisma.zone.findMany({
        where: { name: { contains: streetName.trim(), mode: 'insensitive' } },
      })
      const fallbackZoneIds = zones.map(z => z.id)

      if (fallbackZoneIds.length > 0) {
        const schedules = await prisma.schedule.findMany({
          where: { zoneId: { in: fallbackZoneIds } },
          include: { zone: true },
        })

        return NextResponse.json(schedules.length > 0 ? schedules : fallbackSchedules)
      }

      return NextResponse.json(fallbackSchedules)
    }

    const schedules = await prisma.schedule.findMany({ include: { zone: true } })
    return NextResponse.json(schedules.length > 0 ? schedules : sampleSchedules)
  } catch (error) {
    console.error('[API_SCHEDULES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { zoneId, day, shift, startTime, endTime } = body

    if (!zoneId || !day || !shift || !startTime || !endTime) {
      return new NextResponse('Missing fields', { status: 400 })
    }

    const schedule = await prisma.schedule.create({
      data: {
        zoneId: Number(zoneId),
        day,
        shift,
        startTime,
        endTime,
      },
      include: { zone: true },
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('[API_SCHEDULES_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const idParam = searchParams.get('id')

    if (!idParam) {
      return new NextResponse('Schedule ID is required', { status: 400 })
    }

    const id = parseInt(idParam, 10)
    await prisma.schedule.delete({
      where: { id },
    })

    return new NextResponse('Schedule deleted successfully', { status: 200 })
  } catch (error) {
    console.error('[API_SCHEDULES_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
