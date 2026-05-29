import { prisma } from '@/lib/prisma'
import {
  getMultiPointRoute,
  getPointToPointRoute,
  timeToMinutes,
  minutesToTime,
} from './mapbox-routing.service'
import type {
  Coordinate,
  OptimizedRoute,
  RoutePoint,
  RouteSegment,
  RouteWaypoint,
  RouteOptimizationParams,
} from '../types/routing.types'
import { getRouteColor } from '../types/routing.types'

export interface GenerateRouteOptions {
  zoneId?: number
  day?: string
  shift?: 'MANANA' | 'TARDE' | 'FURGON'
  date?: string
  params?: RouteOptimizationParams
}

export async function generateOptimizedRoute(options: GenerateRouteOptions): Promise<OptimizedRoute> {
  const {
    zoneId,
    day,
    shift,
    date = new Date().toISOString().split('T')[0],
    params = {},
  } = options

  const maxDurationMinutes = params.maxDurationMinutes ?? 480
  const maxDistanceMeters = params.maxDistanceMeters ?? 50000

  const whereClause: Record<string, unknown> = { isActive: true }
  if (zoneId) whereClause.zoneId = zoneId

  const routes = await prisma.route.findMany({
    where: whereClause,
    include: {
      zone: true,
      waypoints: {
        orderBy: { order: 'asc' },
      },
    },
  })

  if (routes.length === 0) {
    throw new Error('No routes found')
  }

  const route = routes[0]
  const waypoints = route.waypoints

  if (waypoints.length < 2) {
    throw new Error('Route needs at least 2 waypoints')
  }

  const coordinates: Coordinate[] = waypoints.map(wp => ({
    lat: wp.lat,
    lng: wp.lng,
  }))

  const { distance, duration, polyline, segments } = await getMultiPointRoute(coordinates)

  if (distance > maxDistanceMeters) {
    console.warn(`Route distance ${distance}m exceeds max ${maxDistanceMeters}m`)
  }

  const scheduleWhere: Record<string, unknown> = {}
  if (zoneId) scheduleWhere.zoneId = zoneId
  if (day) scheduleWhere.day = day
  if (shift) scheduleWhere.shift = shift

  const schedule = await prisma.schedule.findFirst({
    where: scheduleWhere,
  })

  const shiftStartMinutes = schedule ? timeToMinutes(schedule.startTime) : 360
  const baseDate = new Date(`${date}T00:00:00`)

  const routePoints: RoutePoint[] = waypoints.map((wp, idx) => {
    const segmentBefore = segments[idx - 1]
    const travelTimeBefore = segmentBefore ? segmentBefore.durationSeconds : 0
    const serviceTimeBefore = 120
    const estimatedArrivalMinutes = idx === 0
      ? shiftStartMinutes
      : shiftStartMinutes + Math.floor(travelTimeBefore / 60) + (idx * serviceTimeBefore / 60)

    return {
      id: wp.id.toString(),
      lat: wp.lat,
      lng: wp.lng,
      address: wp.address ?? `Punto ${idx + 1}`,
      estimatedArrivalMinutes: Math.round(estimatedArrivalMinutes),
      estimatedDepartureMinutes: Math.round(estimatedArrivalMinutes + 2),
    }
  })

  const totalDurationMinutes = Math.round(duration / 60)
  const estimatedStartTime = minutesToTime(shiftStartMinutes)
  const estimatedEndTime = minutesToTime(shiftStartMinutes + totalDurationMinutes)

  const existingSchedule = await prisma.schedule.findFirst({
    where: { zoneId: route.zoneId },
  })

  return {
    id: `route-${route.id}-${date}`,
    name: route.name,
    zoneId: route.zoneId,
    zoneName: route.zone.name,
    date,
    shift: (shift as 'MANANA' | 'TARDE' | 'FURGON') ?? 'MANANA',
    waypoints: routePoints,
    segments,
    totalDistanceMeters: distance,
    totalDurationSeconds: duration,
    estimatedStartTime,
    estimatedEndTime,
    status: 'pending',
    polyline,
    color: getRouteColor(0),
  }
}

export async function getRoutePolylineFromWaypoints(
  waypoints: RouteWaypoint[]
): Promise<[number, number][]> {
  if (waypoints.length < 2) {
    return waypoints.map(wp => [wp.lng, wp.lat] as [number, number])
  }

  const coordinates: Coordinate[] = waypoints.map(wp => ({
    lat: wp.lat,
    lng: wp.lng,
  }))

  const result = await getMultiPointRoute(coordinates)
  return result.polyline
}

export async function getSegmentPolyline(
  from: Coordinate,
  to: Coordinate
): Promise<[number, number][]> {
  const result = await getPointToPointRoute(from, to)
  return result.polyline
}

export async function getAllRoutesForZone(
  zoneId: number,
  day?: string,
  shift?: string
): Promise<OptimizedRoute[]> {
  const whereClause: Record<string, unknown> = { zoneId, isActive: true }
  if (shift) whereClause.description = { contains: shift }

  const routes = await prisma.route.findMany({
    where: { zone: { id: zoneId }, isActive: true },
    include: {
      zone: true,
      waypoints: {
        orderBy: { order: 'asc' },
      },
    },
  })

  const results: OptimizedRoute[] = []

  for (let i = 0; i < routes.length; i++) {
    const route = routes[i]
    const waypoints = route.waypoints

    if (waypoints.length < 2) continue

    const coordinates: Coordinate[] = waypoints.map(wp => ({
      lat: wp.lat,
      lng: wp.lng,
    }))

    try {
      const { distance, duration, polyline } = await getMultiPointRoute(coordinates)

      const schedule = await prisma.schedule.findFirst({
        where: { zoneId: route.zoneId },
      })

      const shiftStartMinutes = schedule ? timeToMinutes(schedule.startTime) : 360 + (i * 60)
      const estimatedStartTime = minutesToTime(shiftStartMinutes)
      const estimatedEndTime = minutesToTime(shiftStartMinutes + Math.round(duration / 60))

      const routePoints: RoutePoint[] = waypoints.map((wp, idx) => ({
        id: wp.id.toString(),
        lat: wp.lat,
        lng: wp.lng,
        address: wp.address ?? `Punto ${idx + 1}`,
        estimatedArrivalMinutes: shiftStartMinutes + (idx * 5),
        estimatedDepartureMinutes: shiftStartMinutes + (idx * 5) + 2,
      }))

      results.push({
        id: `route-${route.id}`,
        name: route.name,
        zoneId: route.zoneId,
        zoneName: route.zone.name,
        date: new Date().toISOString().split('T')[0],
        shift: (shift as 'MANANA' | 'TARDE' | 'FURGON') ?? 'MANANA',
        waypoints: routePoints,
        segments: [],
        totalDistanceMeters: distance,
        totalDurationSeconds: duration,
        estimatedStartTime,
        estimatedEndTime,
        status: 'pending',
        polyline,
        color: getRouteColor(i),
      })
    } catch (error) {
      console.error(`Error generating route ${route.id}:`, error)
    }
  }

  return results
}