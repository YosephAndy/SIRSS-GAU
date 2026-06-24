import { NextRequest, NextResponse } from 'next/server'
import { getAllSchedules } from '@/features/schedules/services/schedule.service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.toLowerCase().trim()

    if (!q || q.length < 2) {
      return NextResponse.json([])
    }

    const allSchedules = await getAllSchedules()

    // Extraer calles únicas que coincidan
    const streets = new Set<string>()
    for (const s of allSchedules) {
      if (s.originPoint.toLowerCase().includes(q)) streets.add(s.originPoint)
      if (s.destinationPoint.toLowerCase().includes(q)) streets.add(s.destinationPoint)
    }

    if (streets.size === 0) {
      return NextResponse.json(
        { message: 'No se encontraron calles con ese nombre' },
        { status: 404 }
      )
    }

    return NextResponse.json(Array.from(streets).slice(0, 8))
  } catch (error) {
    console.error('Error en GET /api/streets/search:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}