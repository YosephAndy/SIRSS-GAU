import type {
  Coordinate,
  MapboxRouteResponse,
  MapboxMatrixResponse,
  RouteSegment,
  RouteWaypoint,
} from '../types/routing.types'

const MAPBOX_API_BASE = 'https://api.mapbox.com/directions/v5/mapbox'
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ''

export interface PointToPointRouteResult {
  distance: number
  duration: number
  polyline: [number, number][]
  instructions: string[]
}

export async function getPointToPointRoute(
  start: Coordinate,
  end: Coordinate
): Promise<PointToPointRouteResult> {
  const coordinates = `${start.lng},${start.lat};${end.lng},${end.lat}`
  const url = `${MAPBOX_API_BASE}/driving-traffic/${coordinates}?access_token=${MAPBOX_TOKEN}&steps=true&banner=true&geometries=geojson`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Mapbox API error: ${response.status}`)
  }

  const data: MapboxRouteResponse = await response.json()

  if (!data.routes || data.routes.length === 0) {
    throw new Error('No route found')
  }

  const route = data.routes[0]

  const instructions: string[] = []
  for (const leg of route.legs) {
    for (const step of leg.steps) {
      if (step.maneuver.instruction) {
        instructions.push(`${step.maneuver.instruction} en ${step.name}`)
      }
    }
  }

  return {
    distance: route.distance,
    duration: route.duration,
    polyline: route.geometry.coordinates,
    instructions,
  }
}

function isValidCoordinate(coordinate: number): boolean {
  return typeof coordinate === 'number' && !isNaN(coordinate) && isFinite(coordinate)
}

function validateWaypoints(waypoints: Coordinate[]): void {
  for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i]
    if (!isValidCoordinate(wp.lat) || !isValidCoordinate(wp.lng)) {
      throw new Error(`Invalid coordinate at index ${i}: lat=${wp.lat}, lng=${wp.lng}`)
    }
    if (wp.lat < -90 || wp.lat > 90) {
      throw new Error(`Latitude out of range at index ${i}: ${wp.lat} (must be between -90 and 90)`)
    }
    if (wp.lng < -180 || wp.lng > 180) {
      throw new Error(`Longitude out of range at index ${i}: ${wp.lng} (must be between -180 and 180)`)
    }
  }
}

export async function getMultiPointRoute(
  waypoints: Coordinate[]
): Promise<{
  distance: number
  duration: number
  polyline: [number, number][]
  segments: RouteSegment[]
}> {
  if (waypoints.length < 2) {
    throw new Error('At least 2 waypoints required')
  }

  validateWaypoints(waypoints)

  const coordinates = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';')
  const url = `${MAPBOX_API_BASE}/driving-traffic/${coordinates}?access_token=${MAPBOX_TOKEN}&steps=true&banner=true&geometries=geojson&overview=full`

  console.log('[Mapbox] Requesting multi-point route with', waypoints.length, 'waypoints')
  console.log('[Mapbox] Coordinates string:', coordinates.substring(0, 300))

  const response = await fetch(url)

  if (!response.ok) {
    const text = await response.text()
    console.error('[Mapbox] API error:', response.status, '- Response body:', text)
    throw new Error(`Mapbox API error ${response.status}: ${text.substring(0, 200)}`)
  }

  const data: MapboxRouteResponse = await response.json()

  if (!data.routes || data.routes.length === 0) {
    console.error('[Mapbox] No routes in response:', data)
    throw new Error('No route found')
  }

  const route = data.routes[0]
  console.log('[Mapbox] Route received:', { distance: route.distance, duration: route.duration, coordsCount: route.geometry.coordinates.length })

  const segments: RouteSegment[] = []
  for (let i = 0; i < waypoints.length - 1; i++) {
    const leg = route.legs?.[i] || { distance: 0, duration: 0, steps: [] }
    const instructions: string[] = []

    for (const step of leg.steps || []) {
      if (step.maneuver?.instruction) {
        instructions.push(step.maneuver.instruction)
      }
    }

    segments.push({
      fromPointId: i,
      toPointId: i + 1,
      distanceMeters: leg.distance,
      durationSeconds: leg.duration,
      polyline: [],
      instructions,
    })
  }

  return {
    distance: route.distance,
    duration: route.duration,
    polyline: route.geometry.coordinates,
    segments,
  }
}

export async function getDistanceMatrix(
  waypoints: Coordinate[]
): Promise<{
  distances: number[][]
  durations: number[][]
}> {
  if (waypoints.length < 2) {
    return { distances: [[0]], durations: [[0]] }
  }

  const coordinates = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';')
  const url = `${MAPBOX_API_BASE}/driving-traffic/${coordinates}?access_token=${MAPBOX_TOKEN}&matrix=1`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Mapbox API error: ${response.status}`)
  }

  const data: MapboxMatrixResponse = await response.json()

  return {
    distances: data.distances,
    durations: data.durations,
  }
}

export function buildRouteGeoJSON(
  polyline: [number, number][]
): GeoJSON.Feature<GeoJSON.LineString> {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: polyline,
    },
  }
}

export function buildWaypointsGeoJSON(
  waypoints: RouteWaypoint[]
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: waypoints.map((wp, idx) => ({
      type: 'Feature' as const,
      properties: {
        id: wp.id,
        order: wp.order,
        address: wp.address,
        sequence: idx + 1,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [wp.lng, wp.lat],
      },
    })),
  }
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

export function minutesToTimeWithSeconds(seconds: number): string {
  const totalMinutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export async function getWalkingRoute(
  start: Coordinate,
  end: Coordinate
): Promise<PointToPointRouteResult> {
  const coordinates = `${start.lng},${start.lat};${end.lng},${end.lat}`
  const url = `${MAPBOX_API_BASE}/walking/${coordinates}?access_token=${MAPBOX_TOKEN}&steps=true&banner=true&geometries=geojson`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Mapbox API error: ${response.status}`)
  }

  const data: MapboxRouteResponse = await response.json()

  if (!data.routes || data.routes.length === 0) {
    throw new Error('No route found')
  }

  const route = data.routes[0]

  const instructions: string[] = []
  for (const leg of route.legs) {
    for (const step of leg.steps) {
      if (step.maneuver.instruction) {
        instructions.push(`${step.maneuver.instruction} en ${step.name}`)
      }
    }
  }

  return {
    distance: route.distance,
    duration: route.duration,
    polyline: route.geometry.coordinates,
    instructions,
  }
}