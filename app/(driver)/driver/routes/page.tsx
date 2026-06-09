'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Navigation, Play, CheckCircle } from 'lucide-react'
import { useSession } from 'next-auth/react'
import useSWR from 'swr'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function DriverRoutesPage() {
  const { data: session } = useSession()
  const driverId = session?.user?.id

  const { data: assignedRoute, mutate, isLoading } = useSWR(
    driverId ? `/api/assigned-routes?today=true&driverId=${driverId}` : null,
    fetcher
  )

  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [isEndingModalOpen, setIsEndingModalOpen] = useState(false)
  const [collectedWeight, setCollectedWeight] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    if (!assignedRoute || !mapContainerRef.current) return

    if (!mapRef.current) {
      mapRef.current = new maplibregl.Map({
        container: mapContainerRef.current,
        style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
        center: [-63.18, -17.78], // Santa Cruz defaults
        zoom: 13
      })
      mapRef.current.addControl(new maplibregl.NavigationControl(), 'top-right')
    }

    const map = mapRef.current

    map.on('load', () => {
      if (!assignedRoute.route?.waypoints || assignedRoute.route.waypoints.length === 0) return

      const waypoints = assignedRoute.route.waypoints
      const coordinates = waypoints.map((wp: any) => [wp.lng, wp.lat])

      // Center map on first waypoint
      if (coordinates.length > 0) {
        map.setCenter(coordinates[0])
      }

      if (map.getSource('route-path')) {
        ;(map.getSource('route-path') as maplibregl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates
          }
        })
      } else {
        map.addSource('route-path', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates
            }
          }
        })

        map.addLayer({
          id: 'route-path-layer',
          type: 'line',
          source: 'route-path',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': '#3b82f6',
            'line-width': 4
          }
        })
      }

      // Add markers
      waypoints.forEach((wp: any) => {
        new maplibregl.Marker()
          .setLngLat([wp.lng, wp.lat])
          .addTo(map)
      })
    })

    return () => {
      // Cleanup? If we unmount, maplibre does it or we can map.remove()
      // But StrictMode makes it double-render, so let's keep it simple
    }
  }, [assignedRoute])

  const handleStartRoute = async () => {
    if (!assignedRoute) return
    setIsUpdating(true)
    try {
      await fetch(`/api/assigned-routes/${assignedRoute.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'IN_PROGRESS',
          startedAt: new Date().toISOString()
        })
      })
      mutate()
    } catch (error) {
      console.error(error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleEndRoute = async () => {
    if (!assignedRoute) return
    setIsUpdating(true)
    try {
      await fetch(`/api/assigned-routes/${assignedRoute.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'COMPLETED',
          endedAt: new Date().toISOString(),
          collectedWeight: parseFloat(collectedWeight)
        })
      })
      mutate()
      setIsEndingModalOpen(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return <div className="p-6 text-center text-slate-500">Cargando...</div>
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Mi Ruta</h1>
            <p className="text-xs text-slate-500">Gestión de ruta diaria</p>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col p-6 min-h-0">
        {!assignedRoute ? (
          <Card variant="glass" className="flex-shrink-0">
            <CardContent className="p-6 text-center">
              <Navigation size={48} className="mx-auto text-slate-300 mb-4" />
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Sin ruta asignada</h2>
              <p className="text-sm text-slate-500">No tienes ninguna ruta asignada para el día de hoy.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-6 h-full">
            <div className="flex flex-col gap-4 flex-shrink-0">
              <div className="flex justify-between items-center bg-blue-50 p-4 rounded-xl border border-blue-100">
                <div>
                  <h2 className="text-lg font-bold text-blue-900">{assignedRoute.route?.name}</h2>
                  <p className="text-sm text-blue-700">Zona: {assignedRoute.route?.zone?.name || 'Desconocida'}</p>
                  <p className="text-xs text-blue-500 mt-1">
                    Estado: <span className="font-semibold">{assignedRoute.status}</span>
                  </p>
                </div>
                <div>
                  {assignedRoute.status === 'PENDING' && (
                    <Button onClick={handleStartRoute} disabled={isUpdating} className="gap-2">
                      <Play size={18} />
                      Iniciar Jornada
                    </Button>
                  )}
                  {assignedRoute.status === 'IN_PROGRESS' && (
                    <Button 
                      variant="primary" 
                      onClick={() => setIsEndingModalOpen(true)} 
                      disabled={isUpdating}
                      className="bg-green-600 hover:bg-green-700 text-white gap-2"
                    >
                      <CheckCircle size={18} />
                      Finalizar Jornada
                    </Button>
                  )}
                  {assignedRoute.status === 'COMPLETED' && (
                    <div className="text-green-600 font-bold flex items-center gap-2">
                      <CheckCircle size={20} />
                      Jornada Completada
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 rounded-xl overflow-hidden relative border border-slate-200">
              <div ref={mapContainerRef} className="absolute inset-0" />
            </div>
          </div>
        )}
      </main>

      <Modal 
        isOpen={isEndingModalOpen} 
        onClose={() => setIsEndingModalOpen(false)}
        title="Finalizar Jornada"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <Button variant="outline" onClick={() => setIsEndingModalOpen(false)}>Cancelar</Button>
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white" 
              onClick={handleEndRoute}
              disabled={isUpdating || !collectedWeight}
            >
              Confirmar
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Ingresa la cantidad de peso recolectado durante esta jornada para finalizarla.
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Peso recolectado (Toneladas)
            </label>
            <Input 
              type="number" 
              step="0.01"
              placeholder="Ej. 2.5" 
              value={collectedWeight} 
              onChange={(e) => setCollectedWeight(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}