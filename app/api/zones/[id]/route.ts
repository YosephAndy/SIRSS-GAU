import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateZoneSchema = z.object({
  name: z.string().min(1).max(255).optional(),
})

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params
    const id = parseInt(paramId, 10)
    if (isNaN(id)) return new NextResponse('Invalid ID', { status: 400 })

    const body = await req.json()
    const data = updateZoneSchema.parse(body)

    if (data.name) {
      const existingZone = await prisma.zone.findFirst({
        where: { name: data.name, id: { not: id } },
      })
      if (existingZone) {
        return NextResponse.json({ success: false, error: 'La zona ya existe' }, { status: 400 })
      }
    }

    const zone = await prisma.zone.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
      },
    })

    return NextResponse.json({ success: true, data: zone })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.issues }, { status: 400 })
    }
    console.error('[API_ZONES_ID_PUT]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params
    const id = parseInt(paramId, 10)
    if (isNaN(id)) return new NextResponse('Invalid ID', { status: 400 })

    await prisma.zone.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API_ZONES_ID_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
