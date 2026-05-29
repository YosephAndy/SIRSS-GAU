import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const zoneId = searchParams.get('zoneId')
    const activeOnly = searchParams.get('active') === 'true'

    const where: Record<string, unknown> = {}
    if (zoneId) where.zoneId = parseInt(zoneId)
    if (activeOnly) where.isActive = true

    const routes = await prisma.route.findMany({
      where,
      include: {
        zone: { select: { id: true, name: true } },
        waypoints: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(routes)
  } catch (error) {
    console.error('[API_ROUTES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}