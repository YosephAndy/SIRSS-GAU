import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createWaypointSchema = z.object({
  routeId: z.number().int().positive(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(1).max(500),
  order: z.number().int().positive().optional(),
  estimatedTime: z.string().optional(),
})

const updateWaypointSchema = createWaypointSchema.partial().extend({
  id: z.number().int().positive(),
})

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const routeId = searchParams.get('routeId')

    const where: Record<string, unknown> = {}
    if (routeId) where.routeId = parseInt(routeId)

    const waypoints = await prisma.waypoint.findMany({
      where,
      orderBy: { order: 'asc' },
    })

    return NextResponse.json(waypoints)
  } catch (error) {
    console.error('[API_WAYPOINTS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createWaypointSchema.parse(body)

    const lastWaypoint = await prisma.waypoint.findFirst({
      where: { routeId: data.routeId },
      orderBy: { order: 'desc' },
    })

    const order = data.order || (lastWaypoint ? lastWaypoint.order + 1 : 1)

    const waypoint = await prisma.waypoint.create({
      data: {
        routeId: data.routeId,
        lat: data.lat,
        lng: data.lng,
        address: data.address,
        order: order,
      },
    })

    return NextResponse.json({ success: true, data: waypoint }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_WAYPOINTS_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const data = updateWaypointSchema.parse(body)

    const { id, ...updateData } = data

    const waypoint = await prisma.waypoint.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: waypoint })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_WAYPOINTS_PUT]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, error: 'Waypoint ID required' }, { status: 400 })
    }

    await prisma.waypoint.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API_WAYPOINTS_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
