import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zoneIdParam = searchParams.get('zoneId')
    const zoneName = searchParams.get('zone')
    const street = searchParams.get('street')

    // 1. Filter by zoneId directly
    if (zoneIdParam) {
      const zoneId = parseInt(zoneIdParam, 10)
      if (isNaN(zoneId)) {
        return NextResponse.json({ error: 'zoneId inválido' }, { status: 400 })
      }
      const schedules = await prisma.schedule.findMany({
        where: { zoneId },
        include: { zone: true },
        orderBy: { startTime: 'asc' },
      })
      return NextResponse.json(schedules)
    }

    // 2. Filter by zone name
    if (zoneName) {
      const schedules = await prisma.schedule.findMany({
        where: {
          zone: {
            name: {
              contains: zoneName,
              mode: 'insensitive',
            },
          },
        },
        include: { zone: true },
        orderBy: { startTime: 'asc' },
      })
      return NextResponse.json(schedules)
    }

    // 3. Filter by street (waypoints matching the address)
    if (street) {
      // Find all zones associated with routes that have waypoints matching the street name
      const matchingWaypoints = await prisma.waypoint.findMany({
        where: {
          address: {
            contains: street,
            mode: 'insensitive',
          },
        },
        select: {
          route: {
            select: {
              zoneId: true,
            },
          },
        },
      })

      // Extract unique zone IDs
      const zoneIds = Array.from(
        new Set(
          matchingWaypoints
            .map((wp) => wp.route?.zoneId)
            .filter((id): id is number => typeof id === 'number')
        )
      )

      if (zoneIds.length === 0) {
        return NextResponse.json([])
      }

      const schedules = await prisma.schedule.findMany({
        where: {
          zoneId: {
            in: zoneIds,
          },
        },
        include: { zone: true },
        orderBy: { startTime: 'asc' },
      })
      return NextResponse.json(schedules)
    }

    // Default: return all schedules
    const schedules = await prisma.schedule.findMany({
      include: { zone: true },
      orderBy: [
        { day: 'asc' },
        { startTime: 'asc' },
      ],
    })
    return NextResponse.json(schedules)
  } catch (error) {
    console.error('Error en GET /api/schedules:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
