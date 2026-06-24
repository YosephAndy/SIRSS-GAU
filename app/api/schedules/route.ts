import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * Resultado de búsqueda por calle: muestra exactamente qué rutas
 * pasan por la calle buscada, con sus días y horarios.
 */
export interface StreetSearchResult {
  waypointId: number
  /** Segmento completo: "PUNTO A → AV. TUPAC AMARU" o "AV. TUPAC AMARU → PUNTO B" */
  matchedAddress: string
  order: number
  routeId: number
  routeName: string
  zoneId: number
  zoneName: string
  shift: string
  /** Días en que opera esta ruta, ej: ["LUNES","MIERCOLES","VIERNES"] */
  days: string[]
  /** Hora de inicio del turno completo */
  startTime: string | null
  /** Hora de fin del turno completo */
  endTime: string | null
  description: string | null
}

/**
 * FlatSchedule: usado solo cuando no hay búsqueda activa (lista general).
 */
export interface FlatSchedule {
  id: number
  zoneId: number
  zoneName: string
  day: string
  days: string[]
  shift: string
  startTime: string | null
  endTime: string | null
  originPoint: string | null
  destinationPoint: string | null
  serviceLabel: string | null
  waypointDepartureTime: string | null
  waypointArrivalTime: string | null
}

const ALL_DAYS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

/** Extrae los días codificados en el nombre/descripción de la ruta */
function extractDays(routeName: string, description: string | null): string[] {
  // Intentar desde el nombre: "ZONA 01 · MANANA · LUNES,MIERCOLES,VIERNES"
  const parts = routeName.split('·').map((p) => p.trim())
  const lastPart = parts[parts.length - 1] ?? ''

  if (/LUNES\s+A\s+DOMINGO/i.test(lastPart)) return ALL_DAYS
  if (/DOMINGO\s+Y\s+LUNES/i.test(lastPart)) return ['DOMINGO', 'LUNES']

  const fromName = lastPart
    .split(',')
    .map((d) => d.trim())
    .filter((d) => ALL_DAYS.includes(d))
  if (fromName.length > 0) return fromName

  // Intentar desde description: "Turno: MAÑANA | Días: LUNES,MIERCOLES,VIERNES"
  const match = description?.match(/Días:\s*([^|]+)/i)
  if (match) {
    if (/LUNES\s+A\s+DOMINGO/i.test(match[1])) return ALL_DAYS
    if (/DOMINGO\s+Y\s+LUNES/i.test(match[1])) return ['DOMINGO', 'LUNES']
    const fromDesc = match[1]
      .split(',')
      .map((d) => d.trim())
      .filter((d) => ALL_DAYS.includes(d))
    if (fromDesc.length > 0) return fromDesc
  }

  return []
}

const include = {
  zone: { select: { id: true, name: true, geometry: true } },
} as const

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const zoneIdParam = searchParams.get('zoneId')
    const query = (searchParams.get('search') ?? searchParams.get('streetName') ?? '').trim()

    // ── Por zoneId ──────────────────────────────────────────────────────────
    if (zoneIdParam) {
      const zoneId = parseInt(zoneIdParam, 10)
      const schedules = await prisma.schedule.findMany({
        where: { zoneId },
        include,
      })
      return NextResponse.json(schedules)
    }

    // ── Búsqueda por calle: solo rutas de ZONA 01 a ZONA 05 ─────────────────
    if (query) {
      const waypoints = await prisma.waypoint.findMany({
        where: {
          address: { contains: query, mode: 'insensitive' },
          route: {
            zone: {
              name: { in: ['ZONA 01', 'ZONA 02', 'ZONA 03', 'ZONA 04', 'ZONA 05'] },
            },
          },
        },
        include: {
          route: { include: { zone: true } },
        },
        orderBy: [{ route: { zoneId: 'asc' } }, { order: 'asc' }],
      })

      if (waypoints.length === 0) {
        return NextResponse.json([])
      }

      // Para cada ruta única encontrada, buscar su Schedule y construir el resultado
      const routesSeen = new Set<number>()
      const results: StreetSearchResult[] = []

      for (const wp of waypoints) {
        const route = wp.route

        // Determinar el shift de la ruta desde su nombre
        const routeNameUpper = route.name.toUpperCase()
        let shift = 'MANANA'
        if (routeNameUpper.includes('TARDE')) shift = 'TARDE'
        else if (routeNameUpper.includes('NOCHE')) shift = 'NOCHE'
        else if (routeNameUpper.includes('FURGON')) shift = 'FURGON'
        else if (routeNameUpper.includes('DOMINGO')) shift = 'DOMINGO'

        // Buscar el Schedule de esta zona + shift para obtener horarios
        const schedules = await prisma.schedule.findMany({
          where: { zoneId: route.zoneId, shift },
          take: 1,
        })
        const schedule = schedules[0] ?? null

        const days = extractDays(route.name, route.description)

        // Evitar duplicar la misma ruta si aparece varias veces (e.g., dos waypoints de la misma ruta)
        const resultKey = `${route.id}-${wp.id}`
        if (routesSeen.has(wp.id)) continue
        routesSeen.add(wp.id)

        results.push({
          waypointId: wp.id,
          matchedAddress: wp.address ?? '',
          order: wp.order,
          routeId: route.id,
          routeName: route.name,
          zoneId: route.zoneId,
          zoneName: route.zone.name,
          shift,
          days,
          startTime: schedule?.startTime ?? null,
          endTime: schedule?.endTime ?? null,
          description: route.description,
        })
      }

      return NextResponse.json(results)
    }

    // ── Sin filtros: todos los schedules (para uso general) ─────────────────
    const schedules = await prisma.schedule.findMany({
      include,
      orderBy: [{ zoneId: 'asc' }, { day: 'asc' }],
    })
    return NextResponse.json(schedules)
  } catch (error) {
    console.error('[API_SCHEDULES_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { zoneId, day, shift, startTime, endTime } = body

    if (!zoneId || !day || !shift || !startTime || !endTime) {
      return new NextResponse('Missing fields', { status: 400 })
    }

    const schedule = await prisma.schedule.create({
      data: { zoneId: Number(zoneId), day, shift, startTime, endTime },
      include,
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('[API_SCHEDULES_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const idParam = searchParams.get('id')

    if (!idParam) {
      return new NextResponse('Schedule ID is required', { status: 400 })
    }

    await prisma.schedule.delete({ where: { id: parseInt(idParam, 10) } })
    return new NextResponse('Schedule deleted successfully', { status: 200 })
  } catch (error) {
    console.error('[API_SCHEDULES_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
