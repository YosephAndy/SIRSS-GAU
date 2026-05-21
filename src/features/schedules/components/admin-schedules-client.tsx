'use client'

import React, { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PlusCircle, Trash2, Clock, MapPin, Calendar, X, AlertCircle, CheckCircle2, Edit2 } from 'lucide-react'
import { scheduleFormSchema, type ScheduleFormValues } from '../schemas/schedule.schema'
import { createScheduleAction, deleteScheduleAction, updateScheduleAction } from '../actions/schedule.actions'

type Zone = { id: number; name: string }
type Schedule = {
  id: number
  zoneId: number
  zone: Zone
  day: string
  startTime: string
  endTime: string
  createdAt: Date
}

interface AdminSchedulesClientProps {
  initialSchedules: Schedule[]
  zones: Zone[]
}

const DAY_LABELS: Record<string, string> = {
  LUNES: 'Lunes',
  MARTES: 'Martes',
  MIERCOLES: 'Miércoles',
  JUEVES: 'Jueves',
  VIERNES: 'Viernes',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo',
}

const DAY_COLORS: Record<string, string> = {
  LUNES: 'bg-blue-100 text-blue-700',
  MARTES: 'bg-violet-100 text-violet-700',
  MIERCOLES: 'bg-emerald-100 text-emerald-700',
  JUEVES: 'bg-amber-100 text-amber-700',
  VIERNES: 'bg-rose-100 text-rose-700',
  SABADO: 'bg-sky-100 text-sky-700',
  DOMINGO: 'bg-orange-100 text-orange-700',
}

export function AdminSchedulesClient({ initialSchedules, zones }: AdminSchedulesClientProps) {
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterZone, setFilterZone] = useState<string>('')
  const [isPending, startTransition] = useTransition()
  const [serverMessage, setServerMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ScheduleFormValues, unknown, ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema) as any,
    defaultValues: {
      startTime: '06:00',
      endTime: '08:00',
    },
  })

  const onSubmit = async (data: ScheduleFormValues) => {
    setServerMessage(null)
    startTransition(async () => {
      let result;
      if (editingId) {
        result = await updateScheduleAction(editingId, data);
      } else {
        result = await createScheduleAction(data);
      }

      if (result.success && result.data) {
        if (editingId) {
          setSchedules((prev) => prev.map((s) => s.id === editingId ? result.data as Schedule : s))
          setServerMessage({ type: 'success', text: result.message || 'Horario actualizado exitosamente.' })
        } else {
          setSchedules((prev) => [...prev, result.data as Schedule])
          setServerMessage({ type: 'success', text: result.message || 'Horario registrado exitosamente.' })
        }
        reset()
        setTimeout(() => {
          setServerMessage(null)
          setIsModalOpen(false)
          setEditingId(null)
        }, 2000)
      } else {
        setServerMessage({ type: 'error', text: result.message || 'Error al guardar el horario.' })
      }
    })
  }

  const handleEdit = (schedule: Schedule) => {
    setEditingId(schedule.id)
    reset({
      zoneId: schedule.zoneId,
      day: schedule.day as any,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    })
    setIsModalOpen(true)
    setServerMessage(null)
  }

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    startTransition(async () => {
      const result = await deleteScheduleAction(id)
      if (result.success) {
        setSchedules((prev) => prev.filter((s) => s.id !== id))
      } else {
        setServerMessage({ type: 'error', text: result.message || 'Error al eliminar el horario.' })
      }
      setDeletingId(null)
    })
  }

  const filteredSchedules = filterZone
    ? schedules.filter((s) => s.zone.name.toLowerCase().includes(filterZone.toLowerCase()))
    : schedules

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Gestión de Horarios</h1>
            <p className="text-slate-500 text-sm mt-0.5">Administra los horarios de recolección por zona</p>
          </div>
          <button
            id="add-schedule-btn"
            onClick={() => { setIsModalOpen(true); setServerMessage(null); reset(); setEditingId(null); }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
          >
            <PlusCircle size={18} />
            Nuevo Horario
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <p className="text-sm text-slate-500 font-medium">Total Horarios</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{schedules.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <p className="text-sm text-slate-500 font-medium">Zonas Cubiertas</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">
              {new Set(schedules.map((s) => s.zoneId)).size}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 col-span-2 sm:col-span-1">
            <p className="text-sm text-slate-500 font-medium">Zonas Disponibles</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{zones.length}</p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-6 flex items-center gap-3">
          <MapPin size={18} className="text-slate-400 shrink-0" />
          <input
            id="filter-zone-input"
            type="text"
            placeholder="Filtrar por zona..."
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          {filterZone && (
            <button onClick={() => setFilterZone('')} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Schedules Grid */}
        {filteredSchedules.length === 0 ? (
          <div className="text-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
            <Calendar size={40} className="mx-auto mb-3 opacity-40" />
            <p className="font-medium">No se encontraron horarios</p>
            <p className="text-sm mt-1">Registra el primero haciendo clic en &quot;Nuevo Horario&quot;</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSchedules.map((schedule) => (
              <div
                key={schedule.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow group relative"
              >
                {/* Day Badge */}
                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold mb-3 ${DAY_COLORS[schedule.day] ?? 'bg-slate-100 text-slate-700'}`}>
                  {DAY_LABELS[schedule.day] ?? schedule.day}
                </span>

                {/* Zone */}
                <div className="flex items-center gap-2 text-slate-700 mb-2">
                  <MapPin size={14} className="text-slate-400 shrink-0" />
                  <span className="font-semibold text-sm">{schedule.zone.name}</span>
                </div>

                {/* Time */}
                <div className="flex items-center gap-2 text-slate-500">
                  <Clock size={14} className="shrink-0" />
                  <span className="text-sm">{schedule.startTime} – {schedule.endTime}</span>
                </div>

                {/* Edit and Delete buttons */}
                <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(schedule)}
                    disabled={deletingId === schedule.id || isPending}
                    className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
                    title="Editar horario"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    id={`delete-schedule-${schedule.id}`}
                    onClick={() => handleDelete(schedule.id)}
                    disabled={deletingId === schedule.id || isPending}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                    title="Eliminar horario"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                  <Clock size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">{editingId ? 'Editar Horario' : 'Nuevo Horario'}</h2>
                  <p className="text-xs text-slate-500">{editingId ? 'Modifica el horario de recolección' : 'Registra un horario de recolección'}</p>
                </div>
              </div>
              <button
                onClick={() => { setIsModalOpen(false); setServerMessage(null); reset(); setEditingId(null); }}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto">
              {serverMessage && (
                <div className={`flex items-start gap-2 p-3 mb-5 rounded-xl text-sm font-medium ${serverMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {serverMessage.type === 'success'
                    ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                    : <AlertCircle size={16} className="mt-0.5 shrink-0" />}
                  {serverMessage.text}
                </div>
              )}

              <form id="schedule-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Zone */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Zona</label>
                  <select
                    {...register('zoneId')}
                    id="schedule-zone-select"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="">Selecciona una zona...</option>
                    {zones.map((zone) => (
                      <option key={zone.id} value={zone.id}>{zone.name}</option>
                    ))}
                  </select>
                  {errors.zoneId && <p className="text-red-500 text-xs mt-1">{errors.zoneId.message}</p>}
                </div>

                {/* Day */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Día de la semana</label>
                  <select
                    {...register('day')}
                    id="schedule-day-select"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="">Selecciona un día...</option>
                    {Object.entries(DAY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  {errors.day && <p className="text-red-500 text-xs mt-1">{errors.day.message}</p>}
                </div>

                {/* Times */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hora inicio</label>
                    <input
                      type="time"
                      {...register('startTime')}
                      id="schedule-start-time"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    {errors.startTime && <p className="text-red-500 text-xs mt-1">{errors.startTime.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hora fin</label>
                    <input
                      type="time"
                      {...register('endTime')}
                      id="schedule-end-time"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    {errors.endTime && <p className="text-red-500 text-xs mt-1">{errors.endTime.message}</p>}
                  </div>
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsModalOpen(false); setServerMessage(null); reset(); setEditingId(null); }}
                className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="schedule-form"
                id="schedule-submit-btn"
                disabled={isSubmitting || isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting || isPending ? 'Guardando...' : (editingId ? 'Actualizar Horario' : 'Registrar Horario')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
