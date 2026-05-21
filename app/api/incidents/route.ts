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
  title: string
  type: string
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
        images: {
          select: {
            id: true,
            mimeType: true,
            size: true,
            createdAt: true,
          },
        },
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
    let body: Record<string, unknown> = {}
    let imageBuffer: Buffer | undefined
    let imageMimeType: string | undefined
    let imageSize: number | undefined

    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const photo = formData.get('photo')
      const latitude = formData.get('latitude')
      const longitude = formData.get('longitude')

      body = {
        type: formData.get('type'),
        location: formData.get('location'),
        description: formData.get('description'),
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined,
      }

      if (photo instanceof File) {
        if (photo.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            {
              success: false,
              error: 'La imagen debe pesar menos de 5 MB',
              statusCode: 400,
            },
            { status: 400 }
          )
        }

        imageBuffer = Buffer.from(await photo.arrayBuffer())
        imageMimeType = photo.type
        imageSize = photo.size
      }
    } else {
      body = await request.json()
    }

    if (typeof body.driverId === 'string') {
      const trackingCode = `INC-DRV-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
      const incident = await prisma.incident.create({
        data: {
          title: `Reporte de conductor: ${String(body.type)}`,
          description: String(body.description ?? ''),
          type: String(body.type) as any,
          driverId: String(body.driverId),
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

    const incident = await prisma.$transaction(async (tx) => {
      const created = await createIncidentReport(validation.data, tx)
      if (imageBuffer && imageMimeType && imageSize !== undefined) {
        await tx.incidentImage.create({
          data: {
            incidentId: created.id,
            data: imageBuffer,
            mimeType: imageMimeType,
            size: imageSize,
          },
        })
        console.log(`[UPLOAD] Imagen binaria guardada en BD (${imageSize} bytes)`)
      }
      return created
    })

    return NextResponse.json({
      success: true,
      data: {
        id: incident.id,
        title: incident.title ?? validation.data.type,
        type: String(incident.type),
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