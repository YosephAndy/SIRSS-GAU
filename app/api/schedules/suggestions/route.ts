import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/schedules/suggestions?q=av+huayr
 * Devuelve hasta 8 sugerencias de calles/puntos extraídas de los Waypoints reales.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') ?? '').trim()

    if (q.length < 2) {
      return NextResponse.json([])
    }

    // Buscar en waypoints solo de ZONA 01-05
    const waypoints = await prisma.waypoint.findMany({
      where: {
        address: { contains: q, mode: 'insensitive' },
        route: {
          zone: {
            name: { in: ['ZONA 01', 'ZONA 02', 'ZONA 03', 'ZONA 04', 'ZONA 05'] },
          },
        },
      },
      select: { address: true },
      take: 50,
    })

    // Buscar en nombres de zona
    const zones = await prisma.zone.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      select: { name: true },
      take: 10,
    })

    // Extraer tokens únicos de las direcciones
    const suggestions = new Set<string>()

    zones.forEach((z) => suggestions.add(z.name))

    waypoints.forEach((w) => {
      if (!w.address) return
      // El campo tiene formato "PUNTO A → PUNTO B"
      const parts = w.address.split('→').map((p) => p.trim())
      parts.forEach((p) => {
        if (p && p.toLowerCase().includes(q.toLowerCase())) {
          suggestions.add(p)
        }
      })
    })

    return NextResponse.json([...suggestions].slice(0, 8))
  } catch (error) {
    console.error('[API_SCHEDULES_SUGGESTIONS]', error)
    return NextResponse.json([])
  }
}
