'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Map, MapPin, Clock, Route, Edit, Trash, AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'

type ZoneData = {
  id: number
  name: string
  geometry: unknown | null
  schedules: Array<{ id: number; day: string; shift: string; startTime: string; endTime: string }>
  routes: Array<{ id: number; name: string }>
  incidents: Array<{ id: number; status: string }>
}

export default function AdminZonesPage() {
  const { data: zones, isLoading, mutate } = useSWR<ZoneData[]>('/api/zones', fetcher)

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  
  const [selectedZone, setSelectedZone] = useState<ZoneData | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const handleOpenCreate = () => {
    setSelectedZone(null)
    setName('')
    setFormError('')
    setIsFormModalOpen(true)
  }

  const handleOpenEdit = (zone: ZoneData) => {
    setSelectedZone(zone)
    setName(zone.name)
    setFormError('')
    setIsFormModalOpen(true)
  }

  const handleOpenDelete = (zone: ZoneData) => {
    setSelectedZone(zone)
    setIsDeleteModalOpen(true)
  }

  const handleSubmit = async () => {
    if (!name.trim()) {
      setFormError('El nombre es requerido')
      return
    }

    setIsSubmitting(true)
    setFormError('')

    try {
      const url = selectedZone ? `/api/zones/${selectedZone.id}` : '/api/zones'
      const method = selectedZone ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Ocurrió un error')
      }

      mutate()
      setIsFormModalOpen(false)
    } catch (error: any) {
      setFormError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedZone) return
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/zones/${selectedZone.id}`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Error al eliminar')
      }
      mutate()
      setIsDeleteModalOpen(false)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Zonas</h1>
            <p className="text-xs text-slate-500">Gestión de zonas y sectores</p>
          </div>
          <Button size="sm" leftIcon={<MapPin size={14} />} onClick={handleOpenCreate}>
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
              <Card key={zone.id} variant="glass" className="hover:scale-[1.01] transition-all relative group">
                <CardContent className="p-4">
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleOpenEdit(zone)}>
                      <Edit size={14} />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleOpenDelete(zone)}>
                      <Trash size={14} />
                    </Button>
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-lg bg-cyan-100 flex items-center justify-center text-cyan-600">
                      <Map size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 pr-16">{zone.name}</p>
                      <p className="text-xs text-slate-500">
                        {zone.routes?.length || 0} rutas · {zone.schedules?.length || 0} horarios
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Route size={12} className="text-slate-400" />
                      <span>{zone.routes?.length || 0} rutas activas</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Clock size={12} className="text-slate-400" />
                      <span>{zone.schedules?.length || 0} horarios</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <AlertTriangle size={12} className="text-slate-400" />
                      <span>{zone.incidents?.length || 0} incidencias</span>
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

      <Modal
        isOpen={isFormModalOpen}
        onClose={() => !isSubmitting && setIsFormModalOpen(false)}
        title={selectedZone ? "Editar Zona" : "Nueva Zona"}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsFormModalOpen(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} isLoading={isSubmitting}>
              {selectedZone ? "Guardar Cambios" : "Crear Zona"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nombre de la zona"
            placeholder="Ej. Zona Norte"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            error={formError}
            leftIcon={<MapPin size={16} />}
          />
        </div>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => !isSubmitting && setIsDeleteModalOpen(false)}
        title="Eliminar Zona"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isSubmitting} className="bg-red-500 hover:bg-red-600 text-white border-none">
              Eliminar
            </Button>
          </div>
        }
      >
        <div className="py-2">
          <p className="text-slate-600">
            ¿Estás seguro de que deseas eliminar la zona <strong className="text-slate-900">{selectedZone?.name}</strong>? Esta acción no se puede deshacer.
          </p>
        </div>
      </Modal>
    </div>
  )
}