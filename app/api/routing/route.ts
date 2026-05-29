import { NextRequest, NextResponse } from 'next/server'
import { generateOptimizedRoute, getAllRoutesForZone } from '@/features/routing/services/routing.service'
import { getPointToPointRoute, getMultiPointRoute, getDistanceMatrix } from '@/features/routing/services/mapbox-routing.service'
import type { Coordinate } from '@/features/routing/types/routing.types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const action = searchParams.get('action') ?? 'route'
    const zoneId = searchParams.get('zoneId')
    const day = searchParams.get('day')
    const shift = searchParams.get('shift') as 'MANANA' | 'TARDE' | 'FURGON' | null
    const date = searchParams.get('date')

    if (action === 'zone-routes' && zoneId) {
      const routes = await getAllRoutesForZone(
        parseInt(zoneId),
        day ?? undefined,
        shift ?? undefined
      )
      return NextResponse.json(routes)
    }

    const route = await generateOptimizedRoute({
      zoneId: zoneId ? parseInt(zoneId) : undefined,
      day: day ?? undefined,
      shift: shift ?? undefined,
      date: date ?? undefined,
    })

    return NextResponse.json(route)
  } catch (error) {
    console.error('[API_ROUTING_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate route' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, data } = body

    console.log('[API_ROUTING_POST] Action:', action, 'Data:', JSON.stringify(data)?.substring(0, 200))

    if (action === 'point-to-point') {
      const { start, end } = data as { start: Coordinate; end: Coordinate }
      const route = await getPointToPointRoute(start, end)
      return NextResponse.json({ success: true, data: route })
    }

    if (action === 'multi-point') {
      const { waypoints } = data as { waypoints: Coordinate[] }
      console.log('[API_ROUTING_POST] Calling getMultiPointRoute with', waypoints.length, 'waypoints')
      const route = await getMultiPointRoute(waypoints)
      console.log('[API_ROUTING_POST] Got route:', { distance: route.distance, polylineLength: route.polyline.length })
      return NextResponse.json({ success: true, data: route })
    }

    if (action === 'distance-matrix') {
      const { waypoints } = data as { waypoints: Coordinate[] }
      const matrix = await getDistanceMatrix(waypoints)
      return NextResponse.json({ success: true, data: matrix })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('[API_ROUTING_POST] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process routing request', details: String(error) },
      { status: 500 }
    )
  }
}