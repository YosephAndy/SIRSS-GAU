import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createRouteSchema = z.object({
  name: z.string().min(1).max(255),
  zoneId: z.number().int().positive(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zoneId = searchParams.get('zoneId')

    const routes = await prisma.route.findMany({
      where: zoneId ? { zoneId: Number(zoneId) } : undefined,
      include: {
        zone: true,
        waypoints: {
          orderBy: { order: 'asc' },
        },
        assignments: true,
      },
      orderBy: { id: 'asc' },
    })

    if (zoneId && routes.length === 0) {
      return NextResponse.json(
        { message: 'No hay rutas disponibles para esta zona' },
        { status: 404 }
      )
    }

    return NextResponse.json(routes)
  } catch (error) {
    console.error('Error en GET /api/routes:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createRouteSchema.parse(body)

    const route = await prisma.route.create({
      data: {
        name: data.name,
        zoneId: data.zoneId,
        description: data.description,
        isActive: data.isActive,
      },
      include: {
        zone: true,
        waypoints: true,
      },
    })

    return NextResponse.json({ success: true, data: route }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_ROUTES_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}