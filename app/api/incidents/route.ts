import { NextRequest, NextResponse } from 'next/server'
import { incidentReportSchema } from '@/features/incidents/schemas/incident-report.schema'
import { createIncidentReport } from '@/features/incidents/services/incident.service'
import type { ApiResponse } from '@/types/api-response'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { IncidentStatus } from '@/app/generated/prisma/client'

type IncidentData = {
  id: number
  type: string
  location: string
  description: string
  trackingCode?: string | null
  createdAt: string | null
  updatedAt: string | null
}
type IncidentResponse = ApiResponse<IncidentData>

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const userRole = session.user?.role?.toUpperCase()
    if (userRole !== 'ADMIN' && userRole !== 'DRIVER') {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') as IncidentStatus | null
    const limitParam = searchParams.get('limit')
    const limit = limitParam ? parseInt(limitParam, 10) : 50

    const incidents = await prisma.incident.findMany({
      where: status ? { status } : undefined,
      include: {
        zone: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return NextResponse.json(incidents)
  } catch (error) {
    console.error('[API_INCIDENTS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<IncidentResponse | any>> {
  try {
    const body = await request.json()

    // Handle driver incidents
    if (body.driverId) {
      const trackingCode = `INC-DRV-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
      const incident = await prisma.incident.create({
        data: {
          title: `Reporte de conductor: ${body.type}`,
          description: body.description ?? '',
          type: body.type, // e.g. VEHICLE_BREAKDOWN
          driverId: body.driverId,
          trackingCode,
        }
      })
      
      return NextResponse.json({
        success: true,
        data: {
          id: incident.id,
          type: String(incident.type),
          description: incident.description,
          trackingCode: incident.trackingCode,
        }
      })
    }

    const validation = incidentReportSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de formulario invalidos',
          statusCode: 400,
        },
        { status: 400 }
      )
    }

    const incident = await createIncidentReport(validation.data)

    return NextResponse.json({
      success: true,
      data: {
        id: incident.id,
        type: String(incident.type),
        location: validation.data.location,
        description: incident.description ?? '',
        trackingCode: incident.trackingCode,
        createdAt: incident.createdAt instanceof Date ? incident.createdAt.toISOString() : null,
        updatedAt: incident.resolvedAt instanceof Date ? incident.resolvedAt.toISOString() : null,
      },
    })
  } catch (error) {
    console.error('Error en /api/incidents POST:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Error interno al guardar el incidente',
        statusCode: 500,
      },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role?.toUpperCase() !== 'ADMIN') {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const body = await req.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'Faltan campos requeridos' }, { status: 400 })
    }

    const resolvedAt = status === 'RESOLVED' ? new Date() : null

    const incident = await prisma.incident.update({
      where: { id },
      data: { status, resolvedAt },
    })

    return NextResponse.json({ success: true, data: incident })
  } catch (error) {
    console.error('[API_INCIDENTS_PATCH]', error)
    return NextResponse.json({ success: false, error: 'Error interno' }, { status: 500 })
  }
}