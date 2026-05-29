import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const datasets = await prisma.dataset.findMany({
      select: { zona: true },
      distinct: ['zona'],
    })
    
    // Map to the shape expected by the frontend if possible, though id is missing
    const zones = datasets.map((d, index) => ({
      id: index + 1,
      name: d.zona,
      geometry: null,
    }))
    
    return NextResponse.json(zones)
  } catch (error) {
    console.error('Error en GET /api/zones:', error)
    return NextResponse.json(
      { error: 'Error interno al obtener las zonas' },
      { status: 500 }
    )
  }
}
