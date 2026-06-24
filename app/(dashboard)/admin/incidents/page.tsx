'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  Filter,
  Image as ImageIcon,
  Hash,
  FileText,
  Eye,
} from 'lucide-react'

type IncidentImageMeta = {
  id: number
  mimeType: string
  size: number
  createdAt: string | Date
}

type IncidentData = {
  id: number
  title: string
  description: string
  type: string
  status: string
  lat: number | null
  lng: number | null
  trackingCode: string | null
  createdAt: string
  resolvedAt: string | null
  zone: { id: number; name: string } | null
  images: IncidentImageMeta[]
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-200',
  RESOLVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En proceso',
  RESOLVED: 'Resuelta',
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
  const [selectedId, setSelectedId] = useState<number | null>(null)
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

  const selected = incidents?.find((i) => i.id === selectedId) || null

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
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedId(incident.id)}
                      className="flex items-start gap-3 flex-1 text-left"
                    >
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                        incident.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-600' :
                        incident.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-600' :
                        'bg-yellow-100 text-yellow-600'
                      }`}>
                        <AlertTriangle size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-sm font-semibold text-slate-800">{incident.title}</p>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[incident.status]}`}>
                            {STATUS_LABELS[incident.status] || incident.status}
                          </span>
                          {incident.images.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border bg-slate-100 text-slate-600 border-slate-200">
                              <ImageIcon size={12} />
                              {incident.images.length}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mb-2 line-clamp-2">{incident.description}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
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
                          {incident.trackingCode && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Hash size={12} />
                              {incident.trackingCode}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Eye size={14} />}
                        onClick={() => setSelectedId(incident.id)}
                      >
                        Ver detalle
                      </Button>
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
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-slate-500">No hay incidencias registradas</div>
          )}
        </div>
      </main>

      <IncidentDetailModal incident={selected} onClose={() => setSelectedId(null)} />
    </div>
  )
}

function IncidentDetailModal({
  incident,
  onClose,
}: {
  incident: IncidentData | null
  onClose: () => void
}) {
  if (!incident) return null

  return (
    <Modal isOpen={!!incident} onClose={onClose} title="Detalle de la incidencia" size="2xl">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
              {incident.title}
            </h3>
            <p className="text-xs font-semibold bg-gradient-to-r from-cyan-600 to-indigo-600 bg-clip-text text-transparent mt-1">
              Reportado el {new Date(incident.createdAt).toLocaleString('es-PE')}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[incident.status]}`}>
            {STATUS_LABELS[incident.status] || incident.status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <DetailItem
            icon={<AlertTriangle size={14} />}
            label="Tipo"
            value={TYPE_LABELS[incident.type] || incident.type}
            accent="from-cyan-500 to-sky-500"
          />
          {incident.trackingCode && (
            <DetailItem
              icon={<Hash size={14} />}
              label="Código de seguimiento"
              value={incident.trackingCode}
              mono
              accent="from-sky-500 to-indigo-500"
            />
          )}
          <DetailItem
            icon={<MapPin size={14} />}
            label="Zona"
            value={incident.zone?.name || 'Sin zona asignada'}
            accent="from-indigo-500 to-fuchsia-500"
          />
          <DetailItem
            icon={<MapPin size={14} />}
            label="Coordenadas"
            value={
              incident.lat !== null && incident.lng !== null
                ? `${incident.lat.toFixed(5)}, ${incident.lng.toFixed(5)}`
                : 'No registradas'
            }
            mono
            accent="from-cyan-500 to-indigo-500"
          />
          {incident.resolvedAt && (
            <DetailItem
              icon={<CheckCircle size={14} />}
              label="Resuelto el"
              value={new Date(incident.resolvedAt).toLocaleString('es-PE')}
              accent="from-sky-500 to-cyan-500"
            />
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2 text-sm font-bold bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
            <FileText size={14} className="text-sky-600" />
            Descripción completa
          </div>
          <p className="text-sm font-medium text-slate-800 whitespace-pre-wrap rounded-2xl bg-gradient-to-br from-cyan-50 via-sky-50 to-indigo-50 p-4 border-2 border-sky-200">
            {incident.description}
          </p>
        </div>

        {incident.images.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-sm font-bold bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
              <ImageIcon size={14} className="text-sky-600" />
              Evidencia fotográfica ({incident.images.length})
            </div>
            <div className="flex justify-center">
            <div className="grid grid-cols-1 gap-5 w-full">
              {incident.images.map((img) => (
                <a
                  key={img.id}
                  href={`/api/incidents/${incident.id}/images/${img.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block group flex justify-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/incidents/${incident.id}/images/${img.id}`}
                    alt={`Evidencia ${img.id}`}
                    className="max-h-[80vh] w-full max-w-full object-contain rounded-2xl border border-slate-200 group-hover:opacity-90 transition bg-slate-50"
                  />
                </a>
              ))}
            </div>
          </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

function DetailItem({
  icon,
  label,
  value,
  mono,
  accent = 'from-cyan-500 to-indigo-500',
}: {
  icon: React.ReactNode
  label: string
  value: string
  mono?: boolean
  accent?: string
}) {
  return (
    <div className="rounded-2xl bg-white border-2 border-slate-200 px-3 py-2.5 shadow-sm">
      <div className={`flex items-center gap-1.5 text-[11px] uppercase tracking-wide font-bold mb-1 bg-gradient-to-r ${accent} bg-clip-text text-transparent`}>
        <span className="text-current">{icon}</span>
        {label}
      </div>
      <div className={`text-sm font-bold text-slate-900 ${mono ? 'font-mono' : ''}`}>{value}</div>
    </div>
  )
}