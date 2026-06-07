'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, CheckCircle, Clock, MapPin, Filter } from 'lucide-react'

type IncidentData = {
  id: number
  title: string
  description: string
  type: string
  status: string
  lat: number | null
  lng: number | null
  createdAt: string
  zone: { id: number; name: string } | null
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-200',
  RESOLVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
}

const TYPE_LABELS: Record<string, string> = {
  MISSED_COLLECTION: 'Recolección perdida',
  SPILL: 'Derrame',
  BLOCKED_ROAD: 'Vía bloqueada',
  VEHICLE_BREAKDOWN: 'Falla vehicular',
  OTHER: 'Otro',
}

export default function AdminIncidentsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const { data: incidents, isLoading, mutate } = useSWR<IncidentData[]>(
    statusFilter === 'all' ? '/api/incidents' : `/api/incidents?status=${statusFilter}`,
    fetcher
  )

  const handleResolve = async (id: number) => {
    try {
      await fetch('/api/incidents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'RESOLVED' }),
      })
      mutate()
    } catch (error) {
      console.error('Error resolving incident:', error)
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Incidencias</h1>
            <p className="text-xs text-slate-500">Centro de gestión de incidencias</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border-none text-sm outline-none"
            >
              <option value="all">Todos</option>
              <option value="PENDING">Pendientes</option>
              <option value="IN_PROGRESS">En proceso</option>
              <option value="RESOLVED">Resueltas</option>
            </select>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Cargando...</div>
          ) : incidents && incidents.length > 0 ? (
            incidents.map((incident) => (
              <Card key={incident.id} variant="glass" className="hover:bg-slate-50/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                        incident.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-600' :
                        incident.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-600' :
                        'bg-yellow-100 text-yellow-600'
                      }`}>
                        <AlertTriangle size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-slate-800">{incident.title}</p>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[incident.status]}`}>
                            {incident.status === 'PENDING' ? 'Pendiente' :
                             incident.status === 'IN_PROGRESS' ? 'En proceso' : 'Resuelta'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-2">{incident.description}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {new Date(incident.createdAt).toLocaleString('es-PE')}
                          </span>
                          {incident.zone && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} />
                              {incident.zone.name}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {TYPE_LABELS[incident.type] || incident.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    {incident.status !== 'RESOLVED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<CheckCircle size={14} />}
                        onClick={() => handleResolve(incident.id)}
                      >
                        Resolver
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-slate-500">No hay incidencias registradas</div>
          )}
        </div>
      </main>
    </div>
  )
}