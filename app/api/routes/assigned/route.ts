import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const userRole = session.user?.role?.toUpperCase()
    if (userRole !== 'DRIVER') {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const driverId = session.user?.id
    if (!driverId) {
      return new NextResponse('Usuario no encontrado', { status: 404 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const assignedRoutes = await prisma.assignedRoute.findMany({
      where: {
        driverId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        route: {
          select: {
            id: true,
            name: true,
            description: true,
            waypoints: {
              select: {
                id: true,
              },
            },
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    })

    const result = assignedRoutes.map((ar) => ({
      id: ar.id,
      route: {
        id: ar.route.id,
        name: ar.route.name,
        description: ar.route.description,
      },
      status: ar.status,
      date: ar.date.toISOString(),
      waypointsCount: ar.route.waypoints.length,
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('[API_ROUTES_ASSIGNED_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}