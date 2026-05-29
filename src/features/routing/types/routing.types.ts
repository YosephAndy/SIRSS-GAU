export interface Coordinate {
  lat: number
  lng: number
}

export interface RouteWaypoint {
  id: number
  order: number
  lat: number
  lng: number
  address: string | null
}

export interface RoutePoint {
  id: string
  lat: number
  lng: number
  address: string
  estimatedArrivalMinutes?: number
  estimatedDepartureMinutes?: number
}

export interface RouteSegment {
  fromPointId: number
  toPointId: number
  distanceMeters: number
  durationSeconds: number
  polyline: [number, number][]
  instructions: string[]
}

export interface OptimizedRoute {
  id: string
  name: string
  zoneId: number
  zoneName: string
  date: string
  shift: 'MANANA' | 'TARDE' | 'FURGON'
  waypoints: RoutePoint[]
  segments: RouteSegment[]
  totalDistanceMeters: number
  totalDurationSeconds: number
  estimatedStartTime: string
  estimatedEndTime: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  polyline: [number, number][]
  color: string
}

export interface RouteExecutionStatus {
  pointId: string
  status: 'pending' | 'completed' | 'skipped' | 'failed'
  actualArrival?: string
  actualDeparture?: string
  notes?: string
}

export interface RouteOptimizationParams {
  maxDurationMinutes?: number
  maxDistanceMeters?: number
  prioritizeBy?: 'distance' | 'time_window' | 'volume'
  allowSkip?: boolean
}

export interface MapboxRouteResponse {
  routes: Array<{
    distance: number
    duration: number
    geometry: {
      coordinates: [number, number][]
      type: 'LineString'
    }
    legs: Array<{
      distance: number
      duration: number
      steps: Array<{
        distance: number
        duration: number
        maneuver: {
          instruction: string
          type: string
          modifier?: string
        }
        name: string
      }>
    }>
  }>
}

export interface MapboxMatrixResponse {
  distances: number[][]
  durations: number[][]
}

export const ROUTE_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#6366f1',
  '#14b8a6',
  '#f59e0b',
  '#84cc16',
] as const

export function getRouteColor(index: number): string {
  return ROUTE_COLORS[index % ROUTE_COLORS.length]
}