'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Route, MapPin, Waypoints, Plus } from 'lucide-react'

type RouteData = {
  id: number
  name: string
  description: string | null
  isActive: boolean
  zone: { id: number; name: string }
  waypoints: Array<{ id: number; lat: number; lng: number; address: string | null; order: number }>
}

export default function AdminRoutesPage() {
  const { data: routes, isLoading } = useSWR<RouteData[]>('/api/routes', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Rutas</h1>
            <p className="text-xs text-slate-500">Gestión de rutas de recolección</p>
          </div>
          <Button size="sm" leftIcon={<Plus size={14} />}>
            Nueva Ruta
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full text-center py-8 text-slate-500">Cargando...</div>
          ) : routes && routes.length > 0 ? (
            routes.map((route) => (
              <Card key={route.id} variant="glass" className="hover:scale-[1.01] transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                        <Route size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{route.name}</p>
                        <p className="text-xs text-slate-500">{route.zone.name}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      route.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {route.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>

                  {route.description && (
                    <p className="text-xs text-slate-600 mb-3">{route.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <Waypoints size={12} />
                      <span>{route.waypoints.length} puntos</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={12} />
                      <span>
                        {route.waypoints.length > 0
                          ? `${Math.round(route.waypoints.length * 0.5)} km`
                          : '0 km'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-slate-500">No hay rutas registradas</div>
          )}
        </div>
      </main>
    </div>
  )
}