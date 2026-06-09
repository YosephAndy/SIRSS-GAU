import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const routeId = parseInt(resolvedParams.id)

    if (isNaN(routeId)) {
      return NextResponse.json({ success: false, error: 'Invalid route ID' }, { status: 400 })
    }

    const route = await prisma.route.findUnique({
      where: { id: routeId }
    })

    if (!route) {
      return NextResponse.json({ success: false, error: 'Route not found' }, { status: 404 })
    }

    // Delete associated Waypoints
    await prisma.waypoint.deleteMany({
      where: { routeId }
    })

    // Delete associated AssignedRoutes
    await prisma.assignedRoute.deleteMany({
      where: { routeId }
    })

    await prisma.route.delete({
      where: { id: routeId }
    })

    return NextResponse.json({ success: true, message: 'Route deleted successfully' })
  } catch (error) {
    console.error('[API_ROUTE_DELETE]', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
