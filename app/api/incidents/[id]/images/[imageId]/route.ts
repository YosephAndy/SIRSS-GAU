import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

type RouteParams = { params: Promise<{ id: string; imageId: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  try {
    const { id, imageId } = await params

    const session = await getServerSession(authOptions)
    if (!session) {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const userRole = session.user?.role?.toUpperCase()
    if (userRole !== 'ADMIN' && userRole !== 'DRIVER') {
      return new NextResponse('No autorizado', { status: 401 })
    }

    const incidentId = Number.parseInt(id, 10)
    const imgId = Number.parseInt(imageId, 10)

    if (!Number.isFinite(incidentId) || !Number.isFinite(imgId)) {
      return new NextResponse('Identificador invalido', { status: 400 })
    }

    const image = await prisma.incidentImage.findFirst({
      where: { id: imgId, incidentId },
      select: { data: true, mimeType: true },
    })

    if (!image) {
      return new NextResponse('Imagen no encontrada', { status: 404 })
    }

    const buffer = Buffer.isBuffer(image.data)
      ? image.data
      : Buffer.from(image.data as Uint8Array)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': image.mimeType || 'application/octet-stream',
        'Content-Length': String(buffer.length),
        'Cache-Control': 'private, max-age=3600',
      },
    })
  } catch (error) {
    console.error('[API_INCIDENT_IMAGE_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}