import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ trackingCode: string }> }
) {
  try {
    const resolvedParams = await params
    const { trackingCode } = resolvedParams
    if (!trackingCode) {
      return NextResponse.json({ success: false, error: 'Código requerido' }, { status: 400 })
    }

    const incident = await prisma.incident.findUnique({
      where: { trackingCode: trackingCode.toUpperCase() },
      select: {
        id: true,
        type: true,
        status: true,
        description: true,
        createdAt: true,
        resolvedAt: true,
        trackingCode: true,
      }
    })

    if (!incident) {
      return NextResponse.json({ success: false, error: 'Incidencia no encontrada' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: incident })
  } catch (error) {
    console.error('[API_INCIDENT_TRACKING_GET]', error)
    return NextResponse.json({ success: false, error: 'Error interno del servidor' }, { status: 500 })
  }
}
