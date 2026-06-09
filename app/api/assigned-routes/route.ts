import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createAssignedRouteSchema = z.object({
  routeId: z.number().int().positive(),
  driverId: z.string().cuid(),
  date: z.string(), // ISO date string
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const today = searchParams.get('today')
    const driverIdParam = searchParams.get('driverId')

    const whereClause: any = {}

    if (today === 'true') {
      const startOfDay = new Date()
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)
      whereClause.date = {
        gte: startOfDay,
        lte: endOfDay,
      }
    }

    if (driverIdParam) {
      whereClause.driverId = driverIdParam
    }

    const assignedRoutes = await prisma.assignedRoute.findMany({
      where: whereClause,
      include: {
        route: { 
          include: { 
            zone: true,
            waypoints: { orderBy: { order: 'asc' } }
          } 
        },
        driver: { select: { id: true, name: true, email: true } }
      },
      orderBy: { date: 'desc' }
    })
    
    if (today === 'true' && driverIdParam) {
      return NextResponse.json(assignedRoutes[0] || null)
    }
    
    return NextResponse.json(assignedRoutes)
  } catch (error) {
    console.error('[API_ASSIGNED_ROUTES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createAssignedRouteSchema.parse(body)

    const date = new Date(data.date)

    // Check if route is already assigned for this date
    const existing = await prisma.assignedRoute.findUnique({
      where: {
        routeId_date: {
          routeId: data.routeId,
          date: date,
        }
      }
    })

    if (existing) {
      return NextResponse.json({ success: false, error: 'Route is already assigned for this date' }, { status: 400 })
    }

    const assignedRoute = await prisma.assignedRoute.create({
      data: {
        routeId: data.routeId,
        driverId: data.driverId,
        date: date,
        status: 'PENDING',
      },
      include: {
        route: { select: { id: true, name: true } },
        driver: { select: { id: true, name: true } }
      }
    })

    return NextResponse.json({ success: true, data: assignedRoute }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_ASSIGNED_ROUTES_POST]', error)
    return NextResponse.json({ success: false, error: 'Internal Error' }, { status: 500 })
  }
}
