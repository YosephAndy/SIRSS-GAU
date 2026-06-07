'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { BarChart3, TrendingUp, Package, AlertTriangle } from 'lucide-react'

type AnalyticsData = {
  totalRoutes: number
  activeRoutes: number
  totalIncidents: number
  resolvedIncidents: number
  totalTons: number
  efficiency: number
}

export default function AdminAnalyticsPage() {
  const { data: routes } = useSWR('/api/routes', fetcher)
  const { data: incidents } = useSWR('/api/incidents', fetcher)
  const { data: zones } = useSWR('/api/zones', fetcher)

  const totalRoutes = routes?.length || 0
  const activeRoutes = routes?.filter((r: { isActive: boolean }) => r.isActive).length || 0
  const totalIncidents = incidents?.length || 0
  const resolvedIncidents = incidents?.filter((i: { status: string }) => i.status === 'RESOLVED').length || 0
  const totalZones = zones?.length || 0
  const efficiency = totalIncidents > 0 ? Math.round((resolvedIncidents / totalIncidents) * 100) : 0

  const stats = [
    { label: 'Total Rutas', value: totalRoutes, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Rutas Activas', value: activeRoutes, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Zonas', value: totalZones, icon: Package, color: 'text-cyan-600', bg: 'bg-cyan-100' },
    { label: 'Incidencias', value: totalIncidents, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
  ]

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Analíticas</h1>
          <p className="text-xs text-slate-500">Estadísticas y métricas del sistema</p>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => (
            <Card key={i} variant="glass">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                  <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <stat.icon size={16} className={stat.color} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="glass">
            <CardContent className="p-4">
              <h2 className="text-sm font-semibold text-slate-800 mb-4">Eficiencia General</h2>
              <div className="flex items-center justify-center h-40">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="12"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeDasharray={`${efficiency * 3.52} 352`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-slate-900">{efficiency}%</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-slate-500 mt-2">
                {resolvedIncidents} de {totalIncidents} incidencias resueltas
</p>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4">
              <h2 className="text-sm font-semibold text-slate-800 mb-4">Resumen</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 rounded-lg bg-slate-50/50">
                  <span className="text-sm text-slate-600">Rutas activas</span>
                  <span className="text-sm font-semibold text-slate-800">{activeRoutes} / {totalRoutes}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-slate-50/50">
                  <span className="text-sm text-slate-600">Incidencias pendientes</span>
                  <span className="text-sm font-semibold text-yellow-600">{totalIncidents - resolvedIncidents}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-slate-50/50">
                  <span className="text-sm text-slate-600">Zonas registradas</span>
                  <span className="text-sm font-semibold text-slate-800">{totalZones}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}