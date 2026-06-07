import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const drivers = await prisma.user.findMany({
      where: {
        role: { name: 'DRIVER' }
      },
      include: {
        role: true,
        driverProfile: true,
        assignedRoutes: {
          include: { route: true },
          orderBy: { date: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(drivers)
  } catch (error) {
    console.error('[API_DRIVERS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}