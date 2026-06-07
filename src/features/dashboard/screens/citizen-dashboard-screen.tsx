'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import dynamic from 'next/dynamic'
import { fetcher } from '@/lib/utils/fetcher'
import { PublicIncidentReportForm } from '@/features/incidents/components/public-incident-report-form'
import { AlertTriangle, Clock, Bell, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map').then(mod => mod.default),
  { ssr: false, loading: () => <div className="h-full bg-slate-200 rounded-xl animate-pulse" /> }
)

export function CitizenDashboardScreen() {
  const [incidentFormVisible, setIncidentFormVisible] = useState(false)
  const { data: announcements } = useSWR<Array<{ id: number; title: string; content: string; priority: string }>>('/api/announcements?active=true', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Portal Ciudadano</h1>
            <p className="text-xs text-slate-500">Monitoreo ambiental Cusco</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<AlertTriangle size={14} />}
            onClick={() => setIncidentFormVisible(true)}
          >
            Reportar Incidencia
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-4">
            <Card variant="glass" className="mb-4">
              <CardContent className="p-4">
                <h2 className="text-sm font-semibold text-slate-800 mb-3">Próxima Recolección</h2>
                <div className="p-3 rounded-lg bg-emerald-50/80 border border-emerald-100/50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-medium text-emerald-700">Hoy: 08:00 PM - 10:00 PM</span>
                  </div>
                  <p className="text-xs text-slate-600">Ruta Regular - Sector Histórico Central</p>
                </div>
              </CardContent>
            </Card>

            <Card variant="glass">
              <CardContent className="p-4">
                <h2 className="text-sm font-semibold text-slate-800 mb-3">Horario por Día</h2>
                <div className="space-y-2">
                  {['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map((day, i) => (
                    <div key={day} className="flex items-center justify-between p-2 rounded-lg bg-slate-50/50">
                      <span className="text-xs font-medium text-slate-700">{day}</span>
                      <span className="text-xs text-slate-500">{i < 2 ? '08:00 - 10:00' : '19:00 - 21:00'}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-8">
            <Card variant="glass" className="h-full">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-800">Mapa de Rutas</h2>
                  <span className="text-xs text-slate-500">Zonas de recolección</span>
                </div>
                <div className="h-[320px] bg-slate-100/80 rounded-xl border border-dashed border-slate-300 overflow-hidden">
                  <MonitoringMap />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12">
            {incidentFormVisible && (
              <Card variant="glass" className="mb-4">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-800">Reportar Incidencia</h2>
                    <button
                      onClick={() => setIncidentFormVisible(false)}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Cerrar
                    </button>
                  </div>
                  <PublicIncidentReportForm />
                </CardContent>
              </Card>
            )}

            {announcements && announcements.length > 0 && (
              <Card variant="glass">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-800">Avisos Recientes</h2>
                    <Bell size={16} className="text-slate-400" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {announcements.slice(0, 3).map((ann) => (
                      <div key={ann.id} className="p-3 rounded-lg bg-slate-50/50 border border-slate-100/50">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          ann.priority === 'URGENT' ? 'bg-red-100 text-red-700' :
                          ann.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {ann.priority}
                        </span>
                        <p className="text-sm font-semibold mt-2">{ann.title}</p>
                        <p className="text-xs text-slate-500 mt-1 truncate">{ann.content}</p>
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