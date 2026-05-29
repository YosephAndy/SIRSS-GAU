import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zonaParam = searchParams.get('zona') || searchParams.get('zoneId')
    const search = searchParams.get('search')
    
    // 1. Filter by zona directly
    if (zonaParam) {
      const schedules = await prisma.dataset.findMany({
        where: { zona: zonaParam },
        orderBy: { id: 'asc' },
      })
      return NextResponse.json(schedules)
    }

    // 2. Filter by search term
    if (search) {
      const schedules = await prisma.dataset.findMany({
        where: {
          OR: [
            { zona: { contains: search, mode: 'insensitive' } },
            { punto_salida: { contains: search, mode: 'insensitive' } },
            { punto_llegada: { contains: search, mode: 'insensitive' } },
            { observaciones: { contains: search, mode: 'insensitive' } },
          ],
        },
        orderBy: { id: 'asc' },
      })
      return NextResponse.json(schedules)
    }

    // Default: return all schedules
    const schedules = await prisma.dataset.findMany({
      orderBy: [
        { id: 'asc' },
      ],
    })
    return NextResponse.json(schedules)
  } catch (error) {
    console.error('Error en GET /api/schedules:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
