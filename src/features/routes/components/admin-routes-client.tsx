'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import useSWR from 'swr'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { fetcher } from '@/lib/utils/fetcher'
import { Loader2, Plus, Trash2, Save, MapPin, Clock, ChevronDown, X, Route as RouteIcon, Calendar, User as UserIcon } from 'lucide-react'
import { getMultiPointRoute, type MultiPointRouteResult } from '@/features/routing/services/osrm.service'

const MAP_CENTER = { lat: -13.5250, lng: -71.9700 }
const MAP_ZOOM = 13

type Zone = { id: number; name: string; geometry?: any }
type Waypoint = { id?: number; lat: number; lng: number; address: string; order: number; estimatedTime?: string }
type Route = { id: number; name: string; zone: Zone; waypoints: Waypoint[]; isActive: boolean }
type UserType = { id: string; name: string; email: string; role: { name: string } }
type AssignedRoute = { id: number; route: { id: number; name: string; zone: { name: string } }; driver: { id: string; name: string }; date: string; status: string }

const DAYS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'] as const
const SHIFTS = ['MANANA', 'TARDE', 'FURGON'] as const

export function AdminRoutesClient() {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)

  const { data: zones, mutate: mutateZones } = useSWR<Zone[]>('/api/zones', fetcher)
  const { data: routes, mutate: mutateRoutes } = useSWR<Route[]>('/api/routes', fetcher)
  const { data: users } = useSWR<UserType[]>('/api/users', fetcher)
  const { data: assignedRoutes, mutate: mutateAssignedRoutes } = useSWR<AssignedRoute[]>('/api/assigned-routes', fetcher)

  const [activeTab, setActiveTab] = useState<'routes' | 'assignments'>('routes')
  
  const [assignmentDate, setAssignmentDate] = useState('')
  const [assignmentDriverId, setAssignmentDriverId] = useState('')
  const [assignmentRouteId, setAssignmentRouteId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const drivers = users?.filter(u => u.role.name === 'DRIVER') || []

  const [showZoneModal, setShowZoneModal] = useState(false)
  const [newZoneName, setNewZoneName] = useState('')
  const [creatingZone, setCreatingZone] = useState(false)

  const [selectedZone, setSelectedZone] = useState<string>('')
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null)
  const [routeName, setRouteName] = useState('')
  const [routeDescription, setRouteDescription] = useState('')
  const [routeShift, setRouteShift] = useState<string>('MANANA')
  const [routeDays, setRouteDays] = useState<string[]>([])
  const [routeStartTime, setRouteStartTime] = useState('04:00')
  const [routeEndTime, setRouteEndTime] = useState('12:00')

  const [waypoints, setWaypoints] = useState<Waypoint[]>([])
  const [isAddingWaypoint, setIsAddingWaypoint] = useState(false)
  const [pendingWaypoint, setPendingWaypoint] = useState<{ lat: number; lng: number; address?: string } | null>(null)
  const [newWaypointAddress, setNewWaypointAddress] = useState('')
  const [newWaypointTime, setNewWaypointTime] = useState('')
  const [geocoding, setGeocoding] = useState(false)

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [routeResult, setRouteResult] = useState<MultiPointRouteResult | null>(null)
  const [calculatingRoute, setCalculatingRoute] = useState(false)
  const [editingRouteId, setEditingRouteId] = useState<number | null>(null)

  const handleCreateZone = async () => {
    if (!newZoneName.trim()) {
      setMessage({ type: 'error', text: 'El nombre de la zona es requerido' })
      return
    }

    setCreatingZone(true)
    try {
      const res = await fetch('/api/zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newZoneName }),
      })
      const data = await res.json()

      if (!data.success) {
        setMessage({ type: 'error', text: data.error || 'Error al crear zona' })
        return
      }

      setMessage({ type: 'success', text: 'Zona creada exitosamente' })
      setNewZoneName('')
      setShowZoneModal(false)
      mutateZones()

      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      setMessage({ type: 'error', text: 'Error al crear zona' })
    } finally {
      setCreatingZone(false)
    }
  }

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: mapContainerRef.current!,
      center: [MAP_CENTER.lng, MAP_CENTER.lat],
      zoom: MAP_ZOOM,
      minZoom: 10,
      maxZoom: 18,
      attributionControl: false,
    })

    map.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.addSource('osm', {
      type: 'raster',
      tiles: ['https://a.tile.openstreetmap.org/{z}/{x}/{y}.png', 'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png', 'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors',
      maxzoom: 18,
    })

    map.addLayer({ id: 'osm-layer', type: 'raster', source: 'osm' })

    map.on('load', () => setMapLoaded(true))

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !mapLoaded || !zones) return

    const map = mapRef.current

    zones.forEach(zone => {
      if (zone.geometry) {
        const sourceId = `zone-${zone.id}-boundary`
        if (!map.getSource(sourceId)) {
          map.addSource(sourceId, { type: 'geojson', data: zone.geometry as GeoJSON.Feature })
          map.addLayer({ id: `${sourceId}-fill`, type: 'fill', source: sourceId, paint: { 'fill-color': '#0891b2', 'fill-opacity': 0.08 } })
          map.addLayer({ id: `${sourceId}-line`, type: 'line', source: sourceId, paint: { 'line-color': '#0891b2', 'line-width': 2, 'line-opacity': 0.6, 'line-dasharray': [2, 2] } })
        }
      }
    })
  }, [mapLoaded, zones])

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      const response = await fetch(url, {
        headers: { 'User-Agent': 'SIRSS-GAU/1.0' }
      })
      const data = await response.json()

      if (data.error) return ''

      const addr = data.address || {}
      const parts = []

      if (addr.road) parts.push(addr.road)
      if (addr.street) parts.push(addr.street)
      if (addr.amenity) parts.push(addr.amenity)
      if (addr.shop) parts.push(addr.shop)
      if (addr.building) parts.push(addr.building)
      if (addr.neighbourhood) parts.push(addr.neighbourhood)
      if (addr.suburb) parts.push(addr.suburb)

      if (parts.length === 0 && data.display_name) {
        const nameParts = data.display_name.split(',')
        return nameParts.slice(0, 2).join(',')
      }

      return parts.slice(0, 3).join(', ')
    } catch (error) {
      console.error('Geocoding error:', error)
      return ''
    }
  }

  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return

    const map = mapRef.current

    const handleClick = async (e: maplibregl.MapMouseEvent) => {
      if (!isAddingWaypoint) return

      const lat = e.lngLat.lat
      const lng = e.lngLat.lng

      setGeocoding(true)
      setPendingWaypoint({ lat, lng })

      const address = await reverseGeocode(lat, lng)
      setNewWaypointAddress(address)
      setGeocoding(false)
    }

    map.on('click', handleClick)

    return () => {
      map.off('click', handleClick)
    }
  }, [isAddingWaypoint, mapLoaded])

  const updateWaypointMarkers = useCallback(async () => {
    if (!mapRef.current || !mapLoaded) return

    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    const map = mapRef.current

    if (waypoints.length >= 2) {
      const sourceId = 'route-line'
      const layerId = 'route-line-layer'

      if (map.getLayer(layerId)) map.removeLayer(layerId)
      if (map.getSource(sourceId)) map.removeSource(sourceId)

      setCalculatingRoute(true)
      try {
        const coords = waypoints.map(wp => ({ lat: wp.lat, lng: wp.lng }))
        const result = await getMultiPointRoute(coords)
        setRouteResult(result)

        map.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: result.polyline
            }
          }
        })

        map.addLayer({
          id: layerId,
          type: 'line',
          source: sourceId,
          paint: {
            'line-color': '#0891b2',
            'line-width': 4,
            'line-opacity': 0.8
          }
        })

        const wpWithETA = result.waypointsWithETA
        setWaypoints(prev => prev.map((wp, idx) => ({
          ...wp,
          estimatedTime: wpWithETA[idx]?.estimatedArrivalTime || wp.estimatedTime
        })))
      } catch (err) {
        console.error('OSRM route error:', err)
      } finally {
        setCalculatingRoute(false)
      }
    } else {
      setRouteResult(null)
    }

    waypoints.forEach((wp, idx) => {
      const el = document.createElement('div')
      el.style.width = '32px'
      el.style.height = '32px'
      el.style.borderRadius = '50%'
      el.style.border = '3px solid white'
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)'
      el.style.display = 'flex'
      el.style.alignItems = 'center'
      el.style.justifyContent = 'center'
      el.style.fontSize = '14px'
      el.style.fontWeight = 'bold'
      el.style.color = 'white'
      el.style.cursor = 'pointer'
      el.style.transition = 'transform 0.2s'
      el.style.zIndex = '10'

      if (idx === 0) {
        el.style.backgroundColor = '#22c55e'
        el.textContent = '1'
      } else if (idx === waypoints.length - 1) {
        el.style.backgroundColor = '#ef4444'
        el.textContent = String(waypoints.length)
      } else {
        el.style.backgroundColor = '#0891b2'
        el.textContent = String(idx + 1)
      }

      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)'
      })
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)'
      })

      const popup = new maplibregl.Popup({ offset: 25, closeButton: false })
        .setHTML(`
          <div style="padding: 8px; font-family: system-ui, sans-serif;">
            <strong style="font-size: 13px;">${wp.address}</strong>
            ${wp.estimatedTime ? `<div style="font-size: 11px; color: #666; margin-top: 2px;">Hora: ${wp.estimatedTime}</div>` : ''}
            <div style="font-size: 10px; color: #999; margin-top: 4px;">Click para eliminar</div>
          </div>
        `)

      el.addEventListener('click', (e) => {
        e.stopPropagation()
        setWaypoints(prev => prev.filter((_, i) => i !== idx))
      })

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([wp.lng, wp.lat])
        .setPopup(popup)
        .addTo(map)

      markersRef.current.push(marker)
    })

    if (waypoints.length > 0) {
      const lastWp = waypoints[waypoints.length - 1]
      map.flyTo({
        center: [lastWp.lng, lastWp.lat],
        zoom: 15,
        duration: 500
      })
    }
  }, [waypoints, mapLoaded])

  useEffect(() => {
    updateWaypointMarkers()
  }, [updateWaypointMarkers])

  const handleCreateRoute = async () => {
    if (!routeName.trim() || !selectedZone) {
      setMessage({ type: 'error', text: 'Nombre y zona son requeridos' })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: routeName,
          zoneId: parseInt(selectedZone),
          description: routeDescription,
          shift: routeShift,
          days: routeDays,
          startTime: routeStartTime,
          endTime: routeEndTime,
        }),
      })

      const data = await res.json()
      if (!data.success) throw new Error(data.error)

      const routeId = data.data.id

      for (let i = 0; i < waypoints.length; i++) {
        const wp = waypoints[i]
        await fetch('/api/waypoints', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            routeId: routeId,
            lat: wp.lat,
            lng: wp.lng,
            address: wp.address,
            order: i + 1,
          }),
        })
      }

      setMessage({ type: 'success', text: 'Ruta creada exitosamente' })
      setRouteName('')
      setRouteDescription('')
      setWaypoints([])
      setRouteResult(null)
      mutateRoutes()

      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      setMessage({ type: 'error', text: `Error: ${err instanceof Error ? err.message : 'Unknown error'}` })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRoute = async (routeId: number) => {
    if (!confirm('¿Eliminar esta ruta?')) return
    try {
      const res = await fetch(`/api/routes/${routeId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Error al eliminar')
      setMessage({ type: 'success', text: 'Ruta eliminada' })
      mutateRoutes()
    } catch(err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al eliminar' })
    }
  }

  const handleAssignRoute = async () => {
    if (!assignmentDate || !assignmentDriverId || !assignmentRouteId) {
      setMessage({ type: 'error', text: 'Todos los campos son requeridos' })
      return
    }

    setAssigning(true)
    try {
      const dateObj = new Date(assignmentDate + 'T12:00:00')
      const res = await fetch('/api/assigned-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routeId: parseInt(assignmentRouteId),
          driverId: assignmentDriverId,
          date: dateObj.toISOString(),
        })
      })
      const data = await res.json()
      if (!data.success) {
        // Mapear error de Zod si es necesario, o mostrar mensaje
        const errMsg = Array.isArray(data.error) ? data.error[0].message : data.error
        throw new Error(errMsg || 'Error al asignar')
      }
      
      setMessage({ type: 'success', text: 'Ruta asignada exitosamente' })
      setAssignmentDate('')
      setAssignmentDriverId('')
      setAssignmentRouteId('')
      mutateAssignedRoutes()
      setTimeout(() => setMessage(null), 3000)
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setAssigning(false)
    }
  }

  const handleAddWaypoint = () => {
    if (!pendingWaypoint || !newWaypointAddress.trim()) {
      setMessage({ type: 'error', text: 'Direccion es requerida' })
      return
    }

    setWaypoints(prev => [...prev, {
      lat: pendingWaypoint.lat,
      lng: pendingWaypoint.lng,
      address: newWaypointAddress,
      order: prev.length + 1,
      estimatedTime: newWaypointTime || undefined,
    }])

    setPendingWaypoint(null)
    setNewWaypointAddress('')
    setNewWaypointTime('')
  }

  const handleAddWaypointAndContinue = () => {
    handleAddWaypoint()
  }

  const handleCancelWaypoint = () => {
    setPendingWaypoint(null)
    setNewWaypointAddress('')
    setNewWaypointTime('')
    setIsAddingWaypoint(false)
  }

  const toggleDay = (day: string) => {
    setRouteDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] w-full">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 glass-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Gestión de Rutas y Asignaciones</h1>
              <p className="mt-2 text-sm text-slate-600">
                Administra rutas de recolección y asigna choferes
              </p>
            </div>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('routes')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'routes' ? 'bg-white shadow-sm text-cyan-700' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Gestión de Rutas
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'assignments' ? 'bg-white shadow-sm text-cyan-700' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Asignaciones
              </button>
            </div>
          </div>
        </div>

        {message && (
          <div className={`mb-4 rounded-lg px-4 py-3 text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        {activeTab === 'routes' && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            <div className="glass-card p-4">
              <h2 className="mb-4 text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5" /> Nueva Ruta
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Nombre de Ruta</label>
                  <input
                    type="text"
                    value={routeName}
                    onChange={(e) => setRouteName(e.target.value)}
                    placeholder="Ej: ZONA 01 - Lun/Mié/Vie"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-slate-700">Zona</label>
                    <button
                      onClick={() => setShowZoneModal(true)}
                      className="text-xs text-cyan-600 hover:text-cyan-800 font-medium flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Nueva zona
                    </button>
                  </div>
                  <select
                    value={selectedZone}
                    onChange={(e) => setSelectedZone(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  >
                    <option value="">Seleccionar zona...</option>
                    {zones?.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Turno</label>
                  <select
                    value={routeShift}
                    onChange={(e) => setRouteShift(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-urban-500 focus:ring-2 focus:ring-cyan-100"
                  >
                    {SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Dias</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map(day => (
                      <button
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${routeDays.includes(day) ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {day.substring(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Hora Inicio</label>
                    <input
                      type="time"
                      value={routeStartTime}
                      onChange={(e) => setRouteStartTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Hora Fin</label>
                    <input
                      type="time"
                      value={routeEndTime}
                      onChange={(e) => setRouteEndTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Descripcion (opcional)</label>
                  <textarea
                    value={routeDescription}
                    onChange={(e) => setRouteDescription(e.target.value)}
                    placeholder="Descripcion de la ruta..."
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </div>
              </div>
            </div>

            {routeResult && (
              <div className="glass-card p-4 border border-green-200/50">
                <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                  <RouteIcon className="h-4 w-4" /> Informacion de Ruta
                </h3>
                <div className="space-y-1 text-sm text-green-700">
                  <p>Distancia total: {(routeResult.distance / 1000).toFixed(2)} km</p>
                  <p>Duracion estimada: {Math.floor(routeResult.duration / 60)} min</p>
                  {routeResult.waypointsWithETA.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-green-200/30">
                      <p className="font-medium mb-1">Horarios estimados:</p>
                      {routeResult.waypointsWithETA.map((wp, idx) => (
                        <p key={idx} className="text-xs">
                          Punto {idx + 1}: {wp.estimatedArrivalTime} ({(wp.cumulativeDistanceMeters / 1000).toFixed(2)} km)
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="glass-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <MapPin className="h-5 w-5" /> Puntos de Recorrido
                </h2>
                <span className="text-xs text-slate-500">{waypoints.length} puntos</span>
              </div>

              {waypoints.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">Usa el mapa para añadir puntos</p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {waypoints.map((wp, idx) => (
                    <li key={idx} className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-white text-xs font-bold">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-700 truncate">{wp.address}</p>
                        <p className="text-xs text-slate-500">
                          {wp.lat.toFixed(5)}, {wp.lng.toFixed(5)}
                          {wp.estimatedTime && ` - ETA: ${wp.estimatedTime}`}
                        </p>
                      </div>
                      <button
                        onClick={() => setWaypoints(prev => prev.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <button
                onClick={() => setIsAddingWaypoint(true)}
                disabled={!routeName || !selectedZone}
                className="mt-3 w-full rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <MapPin className="h-4 w-4" /> {isAddingWaypoint ? 'Click en el mapa...' : 'Añadir Punto'}
              </button>
            </div>

            {pendingWaypoint && (
              <div className="rounded-xl border border-cyan-300 bg-cyan-50 p-4 shadow-sm">
                <h3 className="font-semibold text-cyan-800 mb-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Nuevo Punto #{waypoints.length + 1}
                </h3>
                <p className="text-sm text-cyan-700 mb-2">
                  Lat: {pendingWaypoint.lat.toFixed(6)} | Lng: {pendingWaypoint.lng.toFixed(6)}
                </p>
                <div className="relative">
                  <input
                    type="text"
                    value={newWaypointAddress}
                    onChange={(e) => setNewWaypointAddress(e.target.value)}
                    placeholder={geocoding ? "Buscando direccion..." : "Nombre de la calle/punto"}
                    className="mb-2 w-full rounded-lg border border-cyan-300 px-3 py-2 text-sm outline-none"
                    disabled={geocoding}
                    autoFocus
                  />
                  {geocoding && (
                    <Loader2 className="absolute right-3 top-2 h-4 w-4 animate-spin text-cyan-600" />
                  )}
                </div>
                <input
                  type="time"
                  value={newWaypointTime}
                  onChange={(e) => setNewWaypointTime(e.target.value)}
                  className="mb-3 w-full rounded-lg border border-cyan-300 px-3 py-2 text-sm outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddWaypointAndContinue}
                    disabled={!newWaypointAddress.trim() || geocoding}
                    className="flex-1 rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:bg-slate-300 flex items-center justify-center gap-1"
                  >
                    <Plus className="h-4 w-4" /> Añadir y Continuar
                  </button>
                  <button
                    onClick={handleAddWaypoint}
                    disabled={!newWaypointAddress.trim() || geocoding}
                    className="flex-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:bg-slate-300 flex items-center justify-center gap-1"
                  >
                    <Save className="h-4 w-4" /> Guardar Punto
                  </button>
                  <button
                    onClick={handleCancelWaypoint}
                    className="rounded-lg bg-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleCreateRoute}
              disabled={saving || !routeName || !selectedZone || waypoints.length === 0}
              className="w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Guardando...' : 'Guardar Ruta Completa'}
            </button>
          </div>

          <div className="lg:col-span-2">
            <div className="glass-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/20 px-4 py-3">
                <h2 className="font-semibold text-slate-900">Mapa Interactivo</h2>
                {isAddingWaypoint && (
                  <span className="text-sm text-cyan-600 font-medium">Click en el mapa para añadir un punto</span>
                )}
                {calculatingRoute && (
                  <span className="text-sm text-cyan-600 font-medium flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" /> Calculando ruta...
                  </span>
                )}
              </div>
              <div className="relative h-[600px] bg-slate-100">
                <div ref={mapContainerRef} className="w-full h-full" />
                {!mapLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                    <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 glass-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Rutas Existentes</h2>
          {routes && routes.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {routes.map(route => (
                <div key={route.id} className="glass-card-solid p-4 hover:border-cyan-300/50 transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">{route.name}</h3>
                      <p className="text-sm text-slate-500">{route.zone.name}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${route.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {route.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{route.waypoints.length} puntos de recojo</p>
                  <div className="mt-3 flex gap-2">
                    <button className="text-sm text-cyan-600 hover:text-cyan-800 font-medium">Editar</button>
                    <button onClick={() => handleDeleteRoute(route.id)} className="text-sm text-red-600 hover:text-red-800 font-medium">Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4 text-center">No hay rutas creadas todavía</p>
          )}
        </div>
          </>
        )}

        {activeTab === 'assignments' && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5" /> Nueva Asignación
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Fecha</label>
                  <input
                    type="date"
                    value={assignmentDate}
                    onChange={(e) => setAssignmentDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Chofer</label>
                  <select
                    value={assignmentDriverId}
                    onChange={(e) => setAssignmentDriverId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                  >
                    <option value="">Seleccionar chofer...</option>
                    {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Ruta</label>
                  <select
                    value={assignmentRouteId}
                    onChange={(e) => setAssignmentRouteId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                  >
                    <option value="">Seleccionar ruta...</option>
                    {routes?.map(r => <option key={r.id} value={r.id}>{r.name} ({r.zone.name})</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleAssignRoute}
                  disabled={assigning || !assignmentDate || !assignmentDriverId || !assignmentRouteId}
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-700 disabled:bg-slate-300 flex items-center gap-2"
                >
                  {assigning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {assigning ? 'Asignando...' : 'Asignar Ruta'}
                </button>
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">Asignaciones Recientes</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-700">
                    <tr>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Ruta</th>
                      <th className="px-4 py-3">Zona</th>
                      <th className="px-4 py-3">Chofer</th>
                      <th className="px-4 py-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignedRoutes && assignedRoutes.length > 0 ? (
                      assignedRoutes.map(ar => (
                        <tr key={ar.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {new Date(ar.date).toLocaleDateString('es-ES', { timeZone: 'UTC' })}
                          </td>
                          <td className="px-4 py-3">{ar.route.name}</td>
                          <td className="px-4 py-3">{ar.route.zone.name}</td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <UserIcon className="h-4 w-4 text-slate-400" />
                            {ar.driver.name}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                              ar.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                              ar.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {ar.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                          No hay asignaciones registradas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {showZoneModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-2xl glass-card-solid shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-slate-900">Crear Nueva Zona</h3>
                <button
                  onClick={() => { setShowZoneModal(false); setNewZoneName('') }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Nombre de la Zona
                  </label>
                  <input
                    type="text"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    placeholder="Ej: ZONA 01"
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCreateZone}
                    disabled={creatingZone}
                    className="flex-1 rounded-lg bg-cyan-600 px-4 py-3 text-sm font-medium text-white hover:bg-cyan-700 disabled:bg-slate-300 flex items-center justify-center gap-2"
                  >
                    {creatingZone ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {creatingZone ? 'Creando...' : 'Crear Zona'}
                  </button>
                  <button
                    onClick={() => { setShowZoneModal(false); setNewZoneName('') }}
                    className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}