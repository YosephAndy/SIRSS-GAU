import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const routes = await prisma.route.findMany({
      where: { isActive: true },
      include: {
        zone: { select: { id: true, name: true } },
        waypoints: { orderBy: { order: 'asc' } },
      },
    })

    const zones = await prisma.zone.findMany({
      include: {
        schedules: true,
        routes: { where: { isActive: true }, include: { waypoints: true } },
      },
    })

    // GeoJSON FeatureCollection for routes
    const routeFeatures = routes
      .filter(r => r.waypoints.length >= 2)
      .map((route, idx) => ({
        type: 'Feature' as const,
        properties: {
          id: route.id,
          name: route.name,
          zone: route.zone.name,
          zoneId: route.zone.id,
          description: route.description,
          waypointsCount: route.waypoints.length,
          color: ['#3b82f6', '#22c55e', '#f97316', '#ef4444', '#8b5cf6', '#06b6d4'][idx % 6],
        },
        geometry: {
          type: 'LineString' as const,
          coordinates: route.waypoints.map(wp => [wp.lng, wp.lat]),
        },
      }))

    // GeoJSON FeatureCollection for zones
    const zoneFeatures = zones.map(zone => {
      const allWaypoints = zone.routes.flatMap(r => r.waypoints)
      const lngs = allWaypoints.map((w: any) => w.lng)
      const lats = allWaypoints.map((w: any) => w.lat)

      const centerLng = lngs.length > 0 ? lngs.reduce((a, b) => a + b, 0) / lngs.length : -71.97
      const centerLat = lats.length > 0 ? lats.reduce((a, b) => a + b, 0) / lats.length : -13.525

      const minLng = lngs.length > 0 ? Math.min(...lngs) - 0.003 : centerLng - 0.01
      const maxLng = lngs.length > 0 ? Math.max(...lngs) + 0.003 : centerLng + 0.01
      const minLat = lats.length > 0 ? Math.min(...lats) - 0.003 : centerLat - 0.01
      const maxLat = lats.length > 0 ? Math.max(...lats) + 0.003 : centerLat + 0.01

      const colors = [
        { fill: 'rgba(59, 130, 246, 0.15)', stroke: '#3b82f6' },
        { fill: 'rgba(34, 197, 94, 0.15)', stroke: '#22c55e' },
        { fill: 'rgba(249, 115, 22, 0.15)', stroke: '#f97316' },
        { fill: 'rgba(239, 68, 68, 0.15)', stroke: '#ef4444' },
      ]
      const colorIdx = zone.id % colors.length

      return {
        type: 'Feature' as const,
        properties: {
          id: zone.id,
          name: zone.name,
          routeCount: zone.routes.length,
          scheduleCount: zone.schedules.length,
          fill: colors[colorIdx].fill,
          stroke: colors[colorIdx].stroke,
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [[
            [minLng, minLat],
            [maxLng, minLat],
            [maxLng, maxLat],
            [minLng, maxLat],
            [minLng, minLat],
          ]],
        },
      }
    })

    // GeoJSON FeatureCollection for schedule points
    const scheduleFeatures = zones
      .flatMap(zone => zone.schedules)
      .filter(s => s.mapLat && s.mapLng)
      .map(schedule => ({
        type: 'Feature' as const,
        properties: {
          id: schedule.id,
          day: schedule.day,
          shift: schedule.shift,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          street: schedule.referenceStreet,
          zone: zones.find(z => z.id === schedule.zoneId)?.name || 'Unknown',
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [schedule.mapLng, schedule.mapLat],
        },
      }))

    return NextResponse.json({
      routes: { type: 'FeatureCollection', features: routeFeatures },
      zones: { type: 'FeatureCollection', features: zoneFeatures },
      schedules: { type: 'FeatureCollection', features: scheduleFeatures },
    })
  } catch (error) {
    console.error('[API_GEOJSON_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}