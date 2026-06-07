'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Map, MapPin, Clock, Route } from 'lucide-react'

type ZoneData = {
  id: number
  name: string
  geometry: unknown | null
  schedules: Array<{ id: number; day: string; shift: string; startTime: string; endTime: string }>
  routes: Array<{ id: number; name: string }>
  incidents: Array<{ id: number; status: string }>
}

export default function AdminZonesPage() {
  const { data: zones, isLoading } = useSWR<ZoneData[]>('/api/zones', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Zonas</h1>
            <p className="text-xs text-slate-500">Gestión de zonas y sectores</p>
          </div>
          <Button size="sm" leftIcon={<MapPin size={14} />}>
            Nueva Zona
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full text-center py-8 text-slate-500">Cargando...</div>
          ) : zones && zones.length > 0 ? (
            zones.map((zone) => (
              <Card key={zone.id} variant="glass" className="hover:scale-[1.01] transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-lg bg-cyan-100 flex items-center justify-center text-cyan-600">
                      <Map size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{zone.name}</p>
                      <p className="text-xs text-slate-500">
                        {zone.routes.length} rutas · {zone.schedules.length} horarios
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Route size={12} className="text-slate-400" />
                      <span>{zone.routes.length} rutas activas</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Clock size={12} className="text-slate-400" />
                      <span>{zone.schedules.length} horarios</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <MapPin size={12} className="text-slate-400" />
                      <span>{zone.incidents.length} incidencias</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-slate-500">No hay zonas registradas</div>
          )}
        </div>
      </main>
    </div>
  )
}