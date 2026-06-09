'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Map, Plus, Sun, Moon, SunMoon, Trash2, X } from 'lucide-react'

type ZoneData = {
  id: number
  name: string
}

type ScheduleData = {
  id: number
  day: string
  shift: string
  startTime: string
  endTime: string
  referenceStreet: string | null
  zone: { id: number; name: string }
}

const SHIFT_ICONS: Record<string, React.ReactNode> = {
  MANANA: <Sun size={14} className="text-yellow-500" />,
  TARDE: <Moon size={14} className="text-orange-500" />,
  FURGON: <SunMoon size={14} className="text-blue-500" />,
}

const SHIFT_COLORS: Record<string, string> = {
  MANANA: 'bg-yellow-100 text-yellow-700',
  TARDE: 'bg-orange-100 text-orange-700',
  FURGON: 'bg-blue-100 text-blue-700',
}

const DAY_ORDER = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

export default function AdminSchedulesPage() {
  const { data: schedules, isLoading, mutate } = useSWR<ScheduleData[]>('/api/schedules', fetcher)
  const { data: zones } = useSWR<ZoneData[]>('/api/zones', fetcher)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    zoneId: '',
    day: 'LUNES',
    shift: 'MANANA',
    startTime: '',
    endTime: '',
  })

  const groupedByZone = React.useMemo(() => {
    if (!schedules) return {}
    return schedules.reduce((acc, schedule) => {
      const zoneName = schedule.zone.name
      if (!acc[zoneName]) acc[zoneName] = []
      acc[zoneName].push(schedule)
      return acc
    }, {} as Record<string, ScheduleData[]>)
  }, [schedules])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        setIsModalOpen(false)
        setFormData({ zoneId: '', day: 'LUNES', shift: 'MANANA', startTime: '', endTime: '' })
        mutate()
      } else {
        alert('Error al crear horario')
      }
    } catch (error) {
      console.error(error)
      alert('Error de red')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar este horario?')) return
    try {
      const res = await fetch(`/api/schedules?id=${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        mutate()
      } else {
        alert('Error al eliminar horario')
      }
    } catch (error) {
      console.error(error)
      alert('Error de red')
    }
  }

  return (
    <div className="flex-1 flex flex-col relative">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Horarios</h1>
            <p className="text-xs text-slate-500">Cronograma de recolección por zona</p>
          </div>
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setIsModalOpen(true)}>
            Nuevo Horario
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Cargando...</div>
        ) : Object.keys(groupedByZone).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedByZone).map(([zoneName, zoneSchedules]) => (
              <Card key={zoneName} variant="glass">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Map size={16} className="text-cyan-600" />
                    <h2 className="text-sm font-semibold text-slate-800">{zoneName}</h2>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {DAY_ORDER.map((day) => {
                      const daySchedules = zoneSchedules.filter(s => s.day === day)
                      return (
                        <div key={day} className="text-center">
                          <p className="text-xs font-medium text-slate-500 mb-2">{day.substring(0, 3)}</p>
                          <div className="space-y-1">
                            {daySchedules.length > 0 ? (
                              daySchedules.map((schedule) => (
                                <div
                                  key={schedule.id}
                                  className={`group relative px-2 py-1.5 rounded-lg text-xs font-medium ${SHIFT_COLORS[schedule.shift] || 'bg-slate-100 text-slate-700'}`}
                                >
                                  <div className="flex items-center justify-center gap-1">
                                    {SHIFT_ICONS[schedule.shift]}
                                  </div>
                                  <p>{schedule.startTime}</p>
                                  <button
                                    onClick={() => handleDelete(schedule.id)}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Trash2 size={10} />
                                  </button>
                                </div>
                              ))
                            ) : (
                              <div className="px-2 py-1.5 rounded-lg bg-slate-50 text-xs text-slate-400">
                                -
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">No hay horarios registrados</div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-800">Nuevo Horario</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 flex-1 overflow-y-auto space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Zona</label>
                <select
                  required
                  className="w-full rounded-lg border-slate-200 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.zoneId}
                  onChange={(e) => setFormData({ ...formData, zoneId: e.target.value })}
                >
                  <option value="">Seleccione una zona</option>
                  {zones?.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Día</label>
                <select
                  required
                  className="w-full rounded-lg border-slate-200 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.day}
                  onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                >
                  {DAY_ORDER.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Turno</label>
                <select
                  required
                  className="w-full rounded-lg border-slate-200 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.shift}
                  onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                >
                  <option value="MANANA">Mañana</option>
                  <option value="TARDE">Tarde</option>
                  <option value="FURGON">Furgón</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    required
                    className="w-full rounded-lg border-slate-200 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Hora Fin</label>
                  <input
                    type="time"
                    required
                    className="w-full rounded-lg border-slate-200 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Guardando...' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}