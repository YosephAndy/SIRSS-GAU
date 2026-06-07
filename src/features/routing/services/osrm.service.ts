import type {
  Coordinate,
  OSRMRouteResponse,
  OSRMTableResponse,
  RouteSegment,
  RouteWaypoint,
} from '../types/routing.types'

const OSRM_API_BASE = process.env.NEXT_PUBLIC_OSRM_URL ?? 'https://router.project-osrm.org'

const SERVICE_DURATION_SECONDS = 120

export interface WaypointWithETA {
  id: number
  lat: number
  lng: number
  address: string | null
  estimatedArrivalSeconds: number
  estimatedArrivalTime: string
  cumulativeDistanceMeters: number
}

export interface PointToPointRouteResult {
  distance: number
  duration: number
  polyline: [number, number][]
  instructions: string[]
  estimatedArrivalSeconds?: number
  estimatedArrivalTime?: string
}

export interface MultiPointRouteResult {
  distance: number
  duration: number
  polyline: [number, number][]
  segments: RouteSegment[]
  waypointsWithETA: WaypointWithETA[]
  totalDurationSeconds: number
}

export async function getPointToPointRoute(
  start: Coordinate,
  end: Coordinate,
  startTimeSeconds = 0
): Promise<PointToPointRouteResult> {
  const coordinates = `${start.lng},${start.lat};${end.lng},${end.lat}`
  const url = `${OSRM_API_BASE}/route/v1/driving/${coordinates}?steps=true&geometries=geojson&overview=full`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`OSRM API error: ${response.status}`)
  }

  const data: OSRMRouteResponse = await response.json()

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error(`OSRM error: ${data.code}`)
  }

  const route = data.routes[0]
  const arrivalSeconds = startTimeSeconds + route.duration

  const instructions: string[] = []
  for (const leg of route.legs) {
    for (const step of leg.steps) {
      if (step.maneuver.instruction) {
        const direction = getDirectionText(step.maneuver.type, step.maneuver.modifier)
        instructions.push(`${direction} en ${step.name}`)
      }
    }
  }

  return {
    distance: route.distance,
    duration: route.duration,
    polyline: route.geometry.coordinates,
    instructions,
    estimatedArrivalSeconds: arrivalSeconds,
    estimatedArrivalTime: secondsToTimeString(arrivalSeconds),
  }
}

function getDirectionText(type: string, modifier?: string): string {
  const directionMap: Record<string, string> = {
    depart: 'Iniciar',
    turn: `Girar ${modifier ?? ''}`.trim(),
    merge: 'Fusionar',
    ramp: 'Tomar rampa',
    'roundabout': 'Glorieta',
    'rotary': 'Rotonda',
    'roundabout_turn': 'En glorieta',
    'exit_roundabout': 'Salir de glorieta',
    end: 'Finalizar',
    new: 'Nueva ruta',
    continue: 'Continuar',
    suggestion: 'Sugerencia',
  }
  return directionMap[type] ?? type
}

function secondsToTimeString(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.round(totalSeconds % 60)
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function formatTimeFromSeconds(totalSeconds: number, baseTime = '06:00'): string {
  const [baseHours, baseMinutes] = baseTime.split(':').map(Number)
  const baseTotalMinutes = baseHours * 60 + baseMinutes
  const arrivalTotalMinutes = baseTotalMinutes + Math.floor(totalSeconds / 60)
  const hours = Math.floor(arrivalTotalMinutes / 60) % 24
  const minutes = arrivalTotalMinutes % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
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
): Promise<MultiPointRouteResult> {
  if (waypoints.length < 2) {
    throw new Error('At least 2 waypoints required')
  }

  validateWaypoints(waypoints)

  const coordinates = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';')
  const url = `${OSRM_API_BASE}/route/v1/driving/${coordinates}?steps=true&geometries=geojson&overview=full`

  console.log('[OSRM] Requesting multi-point route with', waypoints.length, 'waypoints')
  console.log('[OSRM] Coordinates string:', coordinates.substring(0, 300))

  const response = await fetch(url)

  if (!response.ok) {
    const text = await response.text()
    console.error('[OSRM] API error:', response.status, '- Response body:', text)
    throw new Error(`OSRM API error ${response.status}: ${text.substring(0, 200)}`)
  }

  const data: OSRMRouteResponse = await response.json()

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    console.error('[OSRM] No routes in response:', data)
    throw new Error(`OSRM error: ${data.code}`)
  }

  const route = data.routes[0]
  console.log('[OSRM] Route received:', { distance: route.distance, duration: route.duration, coordsCount: route.geometry.coordinates.length })

  const segments: RouteSegment[] = []
  let cumulativeDurationSeconds = 0
  let cumulativeDistanceMeters = 0

  for (let i = 0; i < waypoints.length - 1; i++) {
    const leg = route.legs?.[i] || { distance: 0, duration: 0, steps: [], summary: '' }
    const instructions: string[] = []

    for (const step of leg.steps || []) {
      if (step.maneuver?.instruction) {
        instructions.push(step.maneuver.instruction)
      }
    }

    cumulativeDistanceMeters += leg.distance

    segments.push({
      fromPointId: i,
      toPointId: i + 1,
      distanceMeters: leg.distance,
      durationSeconds: leg.duration,
      polyline: stepToPolyline(leg.steps || []),
      instructions,
    })
  }

  cumulativeDurationSeconds = route.duration

  const waypointsWithETA: WaypointWithETA[] = []
  let elapsedSeconds = 0
  let distanceSoFar = 0

  for (let i = 0; i < waypoints.length; i++) {
    if (i === 0) {
      waypointsWithETA.push({
        id: i,
        lat: waypoints[i].lat,
        lng: waypoints[i].lng,
        address: null,
        estimatedArrivalSeconds: 0,
        estimatedArrivalTime: formatTimeFromSeconds(0),
        cumulativeDistanceMeters: 0,
      })
    } else {
      const segment = segments[i - 1]
      elapsedSeconds += segment.durationSeconds
      distanceSoFar += segment.distanceMeters
      elapsedSeconds += SERVICE_DURATION_SECONDS

      waypointsWithETA.push({
        id: i,
        lat: waypoints[i].lat,
        lng: waypoints[i].lng,
        address: null,
        estimatedArrivalSeconds: elapsedSeconds,
        estimatedArrivalTime: formatTimeFromSeconds(elapsedSeconds),
        cumulativeDistanceMeters: distanceSoFar,
      })
    }
  }

  return {
    distance: route.distance,
    duration: route.duration,
    polyline: route.geometry.coordinates,
    segments,
    waypointsWithETA,
    totalDurationSeconds: elapsedSeconds,
  }
}

function stepToPolyline(steps: OSRMRouteResponse['routes'][0]['legs'][0]['steps']): [number, number][] {
  const coords: [number, number][] = []
  for (const step of steps) {
    if (step.geometry.coordinates) {
      coords.push(...step.geometry.coordinates)
    }
  }
  return coords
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
  const url = `${OSRM_API_BASE}/table/v1/driving/${coordinates}?annotations=duration,distance`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`OSRM API error: ${response.status}`)
  }

  const data: OSRMTableResponse = await response.json()

  if (data.code !== 'Ok') {
    throw new Error(`OSRM table error: ${data.code}`)
  }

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
  const url = `${OSRM_API_BASE}/route/v1/foot/${coordinates}?steps=true&geometries=geojson&overview=full`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`OSRM API error: ${response.status}`)
  }

  const data: OSRMRouteResponse = await response.json()

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error(`OSRM error: ${data.code}`)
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