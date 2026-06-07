import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createRouteSchema = z.object({
  name: z.string().min(1).max(255),
  zoneId: z.number().int().positive(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  shift: z.enum(['MANANA', 'TARDE', 'FURGON']).optional(),
  days: z.array(z.enum(['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'])).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
})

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
        zone: { select: { id: true, name: true } },
        waypoints: {
          orderBy: { order: 'asc' },
        },
      },
    })

    if (data.days && data.days.length > 0 && data.shift && data.startTime) {
      for (const day of data.days) {
        await prisma.schedule.create({
          data: {
            zoneId: data.zoneId,
            day: day as 'LUNES' | 'MARTES' | 'MIERCOLES' | 'JUEVES' | 'VIERNES' | 'SABADO' | 'DOMINGO',
            shift: data.shift,
            startTime: data.startTime,
            endTime: data.endTime || '23:59',
          },
        })
      }
    }

    return NextResponse.json({ success: true, data: route }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_ROUTES_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}