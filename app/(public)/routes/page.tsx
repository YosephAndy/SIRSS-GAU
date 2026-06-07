'use client'

import React from 'react'
import useSWR from 'swr'
import dynamic from 'next/dynamic'
import { fetcher } from '@/lib/utils/fetcher'
import { MapPin, Truck } from 'lucide-react'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map').then(mod => mod.default),
  { ssr: false, loading: () => <div className="aspect-[21/9] bg-slate-100 rounded-xl animate-pulse" /> }
)

export default function RoutesPage() {
  const { data: routes } = useSWR<Array<{ id: number; name: string; schedule?: string; days?: string; coverage?: string }>>('/api/routes', fetcher)

  return (
    <div className="py-16 px-4 bg-[#f8fafc] min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Rutas de Recoleccion</h1>
        <p className="text-slate-600 mb-8">Conoce las rutas establecidas para la recoleccion de residuos en la ciudad.</p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {(routes && routes.length > 0 ? routes : [
            { id: 1, name: "Ruta 01 - Centro Historico", schedule: "06:00 AM - 08:00 AM", days: "Lun, Mie, Vie", coverage: "Plaza de Armas, Av. Sol, San Blas" },
            { id: 2, name: "Ruta 02 - Wanchaq", schedule: "08:00 AM - 10:00 AM", days: "Mar, Jue, Sab", coverage: "Av. de la Cultura, Urb. Marcavalle" },
            { id: 3, name: "Ruta 03 - San Sebastian", schedule: "10:00 AM - 12:00 PM", days: "Lun, Mie, Vie", coverage: "Urb. Santa Rosa, Enaco" },
            { id: 4, name: "Ruta 04 - Santiago", schedule: "02:00 PM - 04:00 PM", days: "Mar, Jue, Sab", coverage: "Av. Ejercito, Almudena" },
          ]).map((route: { id: number; name: string; schedule?: string; days?: string; coverage?: string }) => (
            <div key={route.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-[#dbeafe] flex items-center justify-center text-[#3b82f6]">
                  <Truck size={20} />
                </div>
                <h3 className="font-bold text-slate-800">{route.name}</h3>
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-slate-400" />
                  <span>{route.schedule || 'Horario no disponible'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-cyan-600">{route.days || 'Dias no definidos'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>{route.coverage || 'Cobertura no disponible'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Mapa de Rutas</h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm overflow-hidden">
            <MonitoringMap />
          </div>
        </div>
      </div>
    </div>
  )
}