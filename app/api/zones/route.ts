import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/zones
 * Returns all available zones ordered by name.
 * Used by the public monitoring map to populate the zone selector.
 */
export async function GET() {
  try {
    const zones = await prisma.zone.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        geometry: true,
      },
    })

    return NextResponse.json(zones)
  } catch (error) {
    console.error('Error en GET /api/zones:', error)
    return NextResponse.json(
      { error: 'Error interno al obtener las zonas' },
      { status: 500 }
    )
  }
}
