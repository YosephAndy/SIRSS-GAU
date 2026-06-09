'use client'

import { useState, useEffect, useRef } from 'react'
import useSWR from 'swr'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { fetcher } from '@/lib/utils/fetcher'
import { Navigation, RefreshCw, MapPin, Layers, Pencil, MousePointer } from 'lucide-react'

type GeoJSONFeature = {
  type: 'Feature'
  properties: {
    id: number
    name: string
    zone?: string
    color?: string
    waypointsCount?: number
    description?: string
    routeCount?: number
    scheduleCount?: number
    stroke?: string
    fill?: string
  }
  geometry: {
    type: 'LineString' | 'Polygon' | 'Point'
    coordinates: number[][] | number[]
  }
}

type GeoJSONResponse = {
  routes: { type: 'FeatureCollection'; features: GeoJSONFeature[] }
  zones: { type: 'FeatureCollection'; features: GeoJSONFeature[] }
  schedules: { type: 'FeatureCollection'; features: GeoJSONFeature[] }
}

export default function MonitoringMap() {
  const [activeTab, setActiveTab] = useState<'routes' | 'zones'>('routes')
  const [drawMode, setDrawMode] = useState(false)
  const [hiddenRouteIds, setHiddenRouteIds] = useState<number[]>([])
  const [hiddenZoneIds, setHiddenZoneIds] = useState<number[]>([])

  const { data, isLoading, mutate } = useSWR<GeoJSONResponse>('/api/geojson', fetcher, {
    refreshInterval: 30000,
  })

  const counts = {
    routes: data?.routes?.features?.length || 0,
    zones: data?.zones?.features?.length || 0,
  }

  const routeColors = ['#3b82f6', '#22c55e', '#f97316', '#ef4444', '#8b5cf6', '#06b6d4']
  const centerLat = -13.5250
  const centerLng = -71.9700

  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      center: [centerLng, centerLat],
      zoom: 13,
      minZoom: 10,
      maxZoom: 18,
      attributionControl: false,
    })

    map.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.addSource('osm', {
      type: 'raster',
      tiles: [
        'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
      ],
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
    if (!mapRef.current || !mapLoaded || !data) return

    const map = mapRef.current
    
    const filteredRoutes = {
      ...data.routes,
      features: data.routes.features.filter(f => !hiddenRouteIds.includes(f.properties.id))
    }
    const filteredZones = {
      ...data.zones,
      features: data.zones.features.filter(f => !hiddenZoneIds.includes(f.properties.id))
    }

    // Routes Source & Layer
    if (!map.getSource('routes-source')) {
      map.addSource('routes-source', { type: 'geojson', data: filteredRoutes as any })
      map.addLayer({
        id: 'routes-layer',
        type: 'line',
        source: 'routes-source',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 4,
          'line-opacity': 0.8
        }
      })
    } else {
      (map.getSource('routes-source') as maplibregl.GeoJSONSource).setData(filteredRoutes as any)
    }

    // Zones Source & Layer
    if (!map.getSource('zones-source')) {
      map.addSource('zones-source', { type: 'geojson', data: filteredZones as any })
      map.addLayer({
        id: 'zones-fill-layer',
        type: 'fill',
        source: 'zones-source',
        paint: {
          'fill-color': ['get', 'fill'],
          'fill-opacity': 0.5
        }
      })
      map.addLayer({
        id: 'zones-line-layer',
        type: 'line',
        source: 'zones-source',
        paint: {
          'line-color': ['get', 'stroke'],
          'line-width': 2,
          'line-dasharray': [2, 2]
        }
      })
    } else {
      (map.getSource('zones-source') as maplibregl.GeoJSONSource).setData(filteredZones as any)
    }

  }, [data, mapLoaded, hiddenRouteIds, hiddenZoneIds])

  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return
    const map = mapRef.current

    if (activeTab === 'routes') {
      if (map.getLayer('routes-layer')) map.setLayoutProperty('routes-layer', 'visibility', 'visible')
      if (map.getLayer('zones-fill-layer')) map.setLayoutProperty('zones-fill-layer', 'visibility', 'none')
      if (map.getLayer('zones-line-layer')) map.setLayoutProperty('zones-line-layer', 'visibility', 'none')
    } else {
      if (map.getLayer('routes-layer')) map.setLayoutProperty('routes-layer', 'visibility', 'none')
      if (map.getLayer('zones-fill-layer')) map.setLayoutProperty('zones-fill-layer', 'visibility', 'visible')
      if (map.getLayer('zones-line-layer')) map.setLayoutProperty('zones-line-layer', 'visibility', 'visible')
    }
  }, [activeTab, mapLoaded])

  const handleRouteDrawn = (coordinates: [number, number][]) => {
    console.log('Ruta dibujada:', coordinates)
    setDrawMode(false)
  }

  const toggleRoute = (id: number) => {
    setHiddenRouteIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }
  const toggleZone = (id: number) => {
    setHiddenZoneIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  return (
    <div className="relative w-full h-full bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full border-0" />

      <div className="absolute left-3 top-3 rounded-xl bg-white/95 px-4 py-3 shadow-lg z-[1000] max-w-[260px]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Navigation size={14} className="text-white" />
            </div>
            <span className="font-bold text-slate-800 text-xs">Monitoreo - Cusco</span>
          </div>
          <button onClick={() => mutate()} className="p-1 rounded hover:bg-slate-100">
            <RefreshCw size={12} className="text-slate-500" />
          </button>
        </div>

        <div className="flex gap-1 mb-2">
          {([
            { id: 'routes' as const, label: 'Rutas', icon: MapPin },
            { id: 'zones' as const, label: 'Zonas', icon: Layers },
          ]).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition ${
                activeTab === tab.id ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <tab.icon size={10} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setDrawMode(!drawMode)}
          className={`w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition ${
            drawMode ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white hover:bg-emerald-600'
          }`}
        >
          {drawMode ? <MousePointer size={10} /> : <Pencil size={10} />}
          <span>{drawMode ? 'Cancelar' : 'Dibujar Ruta'}</span>
        </button>
      </div>

      <div className="absolute bottom-3 left-3 rounded-xl bg-slate-900/90 px-3 py-2 shadow-lg z-[1000] max-w-[300px] border border-slate-700">
        <p className="text-[10px] font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
          {activeTab === 'routes' ? 'Rutas' : 'Zonas'}
        </p>
        <div className="flex flex-wrap gap-2">
          {activeTab === 'routes' && data?.routes?.features?.map((f) => (
            <button 
              key={f.properties.id} 
              onClick={() => toggleRoute(f.properties.id)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded transition-colors ${hiddenRouteIds.includes(f.properties.id) ? 'opacity-40 grayscale' : 'hover:bg-white/10'}`}
            >
              <div className="w-3 h-0.5 rounded" style={{ backgroundColor: f.properties?.color }} />
              <span className="text-[10px] text-white">{f.properties?.name}</span>
            </button>
          ))}
          {activeTab === 'zones' && data?.zones?.features?.map((f) => (
            <button 
              key={f.properties.id} 
              onClick={() => toggleZone(f.properties.id)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded transition-colors ${hiddenZoneIds.includes(f.properties.id) ? 'opacity-40 grayscale' : 'hover:bg-white/10'}`}
            >
              <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: f.properties?.stroke, opacity: 0.8 }} />
              <span className="text-[10px] text-white">{f.properties?.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="absolute bottom-3 right-3 rounded-lg bg-emerald-500 px-2 py-1 shadow z-[1000]">
        <span className="flex items-center gap-1 text-white text-[10px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          En Vivo
        </span>
      </div>

      <div className="absolute top-3 right-3 rounded-lg bg-black/70 px-2 py-1 z-[1000]">
        <p className="text-white text-[10px]">{counts.routes} rutas · {counts.zones} zonas</p>
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-[1001]">
          <div className="text-center">
            <div className="w-8 h-8 border-3 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-600">Sincronizando...</p>
          </div>
        </div>
      )}

      {drawMode && (
        <div className="absolute inset-0 bg-cyan-500/10 z-[999]" />
      )}

      {drawMode && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-6 py-4 rounded-xl shadow-xl z-[1001] text-center max-w-xs">
          <Pencil size={24} className="mx-auto mb-2 text-cyan-600" />
          <p className="text-sm font-medium text-slate-800 mb-1">Modo Público</p>
          <p className="text-xs text-slate-500 mb-3">La creación de rutas está reservada para los administradores en el panel de control.</p>
          <button
            onClick={() => setDrawMode(false)}
            className="px-4 py-1.5 bg-cyan-600 text-white text-xs rounded-lg hover:bg-cyan-700"
          >
            Entendido
          </button>
        </div>
      )}
    </div>
  )
}