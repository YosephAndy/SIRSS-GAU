'use client'

import React from 'react'
import useSWR from 'swr'
import dynamic from 'next/dynamic'
import { fetcher } from '@/lib/utils/fetcher'
import { Truck, Navigation, AlertTriangle, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map').then(mod => mod.default),
  { ssr: false, loading: () => <div className="h-full bg-slate-200 rounded-xl animate-pulse" /> }
)

type AssignedRoute = {
  id: number
  route: { id: number; name: string; description?: string }
  status: string
  date: string
  waypointsCount?: number
}

export function DriverDashboardScreen() {
  const { data: routes } = useSWR<AssignedRoute[]>('/api/routes/assigned', fetcher)
  const { data: incidents } = useSWR<Array<{ id: number; type: string; description: string; status: string; createdAt: string }>>('/api/incidents?limit=5', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Portal del Conductor</h1>
            <p className="text-xs text-slate-500">Gestión de ruta diaria</p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-600 px-3 py-1.5 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-medium">GPS Activo</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-8">
            <Card variant="glass" className="h-full">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-800">Ruta Asignada</h2>
                  {routes && routes.length > 0 && (
                    <span className="text-xs text-slate-500">{routes[0].route.name}</span>
                  )}
                </div>
                {routes && routes.length > 0 ? (
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-slate-50/50 mb-4">
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 uppercase">Estado</p>
                      <p className="text-sm font-semibold capitalize">{routes[0].status.toLowerCase()}</p>
                    </div>
                    <Button size="sm" leftIcon={<Navigation size={14} />}>
                      Iniciar Navegación
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-slate-50/50 text-center mb-4">
                    <p className="text-sm text-slate-500">No hay rutas asignadas hoy</p>
                  </div>
                )}
                <div className="h-[280px] bg-slate-100/80 rounded-xl border border-dashed border-slate-300 overflow-hidden">
                  <MonitoringMap />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
            <Card variant="glass">
              <CardContent className="p-4">
                <h2 className="text-sm font-semibold text-slate-800 mb-3">Acciones Rápidas</h2>
                <div className="space-y-2">
                  <button className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                    <AlertTriangle size={14} />
                    Reportar Obstrucción
                  </button>
                  <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                    <Truck size={14} />
                    Reportar Falla
                  </button>
                  <button className="w-full border border-slate-300 hover:bg-slate-50 text-slate-700 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                    <MapPin size={14} />
                    Reportar Tránsito
                  </button>
                </div>
              </CardContent>
            </Card>

            {incidents && incidents.length > 0 && (
              <Card variant="glass" className="flex-1">
                <CardContent className="p-4">
                  <h2 className="text-sm font-semibold text-slate-800 mb-3">Incidencias Recientes</h2>
                  <div className="space-y-2">
                    {incidents.slice(0, 3).map((inc) => (
                      <div key={inc.id} className="p-2 rounded-lg bg-red-50/80 border border-red-100/50">
                        <p className="text-xs font-semibold text-red-700">{inc.type}</p>
                        <p className="text-xs text-red-600 mt-0.5 truncate">{inc.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}