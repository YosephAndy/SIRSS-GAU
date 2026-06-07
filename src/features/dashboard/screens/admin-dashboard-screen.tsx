'use client'

import React, { useState } from 'react'
import { Truck, Trash2, CheckCircle, AlertTriangle, Plus, Bell, Search } from 'lucide-react'
import { CreateAnnouncementModal } from '@/features/announcements/components/create-announcement-modal'
import dynamic from 'next/dynamic'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map').then(mod => mod.default),
  { ssr: false, loading: () => <div className="h-full bg-slate-200 rounded-xl animate-pulse" /> }
)

export function AdminDashboardScreen() {
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
<div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Panel Administrativo</h1>
            <p className="text-xs text-slate-500">Gestión de Residuos Sólidos - Cusco</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Buscar..."
                className="pl-9 pr-3 py-1.5 rounded-lg bg-slate-100 border-none focus:ring-2 focus:ring-emerald-500 text-sm w-48 outline-none"
              />
            </div>
            <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
              <Bell size={18} className="text-slate-600" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">1</span>
            </button>
            <Button
              size="sm"
              leftIcon={<Plus size={16} />}
              onClick={() => setIsAnnouncementModalOpen(true)}
            >
              Publicar Aviso
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
            <Card variant="glass" className="p-4">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Unidades</span>
                  <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <Truck size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900">12</span>
                  <span className="text-sm text-slate-400">/ 15</span>
                  <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '80%' }}></div>
                </div>
                <span className="text-xs text-emerald-600 mt-1 block">92% flota</span>
              </CardContent>
            </Card>

            <Card variant="glass" className="p-4">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Residuos</span>
                  <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <Trash2 size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900">24.8</span>
                  <span className="text-sm text-slate-400">Ton</span>
                </div>
                <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '83%' }}></div>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Meta: 30 Ton</span>
              </CardContent>
            </Card>

            <Card variant="glass" className="p-4">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Eficiencia</span>
                  <div className="h-8 w-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                    <CheckCircle size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900">85.4</span>
                  <span className="text-sm text-slate-400">%</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full mt-2">
                  ↑ +2.1%
                </span>
              </CardContent>
            </Card>

            <Card variant="glass" className="p-4">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Incidencias</span>
                  <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
                    <AlertTriangle size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-red-600">1</span>
                  <span className="text-sm text-slate-500">activa</span>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Zona histórica</span>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-9 xl:col-span-10">
            <Card variant="glass" className="min-h-[500px] h-[calc(100vh-180px)]">
              <CardContent className="p-4 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-800">Monitoreo en Tiempo Real</h2>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs text-slate-500">3 activos</span>
                  </div>
                </div>
                <div className="h-[calc(100%-40px)] bg-slate-100/80 rounded-xl border border-dashed border-slate-300 overflow-hidden">
                  <MonitoringMap />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-3 xl:col-span-2 flex flex-col gap-4">
            <Card variant="glass" className="flex-1">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-800">Alertas</h2>
                  <Button variant="ghost" size="sm" className="text-xs h-6 px-2">Ver todas</Button>
                </div>
                <div className="space-y-2">
                  <div className="flex gap-2 p-2 rounded-lg bg-red-50/80 border border-red-100/50">
                    <div className="h-6 w-6 rounded-md bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                      <AlertTriangle size={12} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">Obstrucción de ruta</p>
                      <p className="text-xs text-slate-500 truncate">Hace 10 mins</p>
                    </div>
                  </div>
                  <div className="flex gap-2 p-2 rounded-lg bg-orange-50/80 border border-orange-100/50">
                    <div className="h-6 w-6 rounded-md bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                      <AlertTriangle size={12} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">Retraso ruta 04</p>
                      <p className="text-xs text-slate-500 truncate">Hace 25 mins</p>
                    </div>
                  </div>
                  <div className="flex gap-2 p-2 rounded-lg bg-slate-50/80 border border-slate-100/50">
                    <div className="h-6 w-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                      <Truck size={12} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">ZONA-01 completada</p>
                      <p className="text-xs text-slate-500 truncate">Hace 1 hora</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="glass" className="flex-1">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-800">Rutas del Día</h2>
                </div>
                <div className="space-y-2">
                  {[
                    { name: 'ZONA-01', progress: 100, status: 'Completada' },
                    { name: 'ZONA-02', progress: 65, status: 'En progreso' },
                    { name: 'ZONA-03', progress: 30, status: 'En progreso' },
                    { name: 'ZONA-04', progress: 0, status: 'Pendiente' },
                  ].map((route, i) => (
                    <div key={i} className="p-2 rounded-lg bg-slate-50/50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-slate-700">{route.name}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                          route.status === 'Completada' ? 'bg-emerald-100 text-emerald-700' :
                          route.status === 'En progreso' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>{route.status}</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            route.status === 'Completada' ? 'bg-emerald-500' :
                            route.status === 'En progreso' ? 'bg-blue-500' :
                            'bg-slate-400'
                          }`}
                          style={{ width: `${route.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <CreateAnnouncementModal
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
      />
    </div>
  )
}