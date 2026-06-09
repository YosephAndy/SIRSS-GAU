'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Truck, MapPin, Phone, CheckCircle, XCircle, Trash2, Mail, Lock, User as UserIcon } from 'lucide-react'

type DriverData = {
  id: string
  name: string
  email: string
  driverProfile?: {
    licensePlate: string
    phone: string
    isActive: boolean
  }
  assignedRoutes: Array<{
    id: number
    date: string
    status: string
    route: { name: string }
  }>
}

export default function AdminDriversPage() {
  const { data: drivers, isLoading, mutate } = useSWR<DriverData[]>('/api/drivers', fetcher)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    licensePlate: '',
    phone: '',
  })
  const [formError, setFormError] = useState('')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const errorText = await res.text()
        throw new Error(errorText || 'Error al crear conductor')
      }

      await mutate()
      setIsModalOpen(false)
      setFormData({ name: '', email: '', password: '', licensePlate: '', phone: '' })
    } catch (err: any) {
      setFormError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este conductor?')) return

    try {
      const res = await fetch(`/api/drivers?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error al eliminar')
      mutate()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Conductores</h1>
            <p className="text-xs text-slate-500">Gestión de conductores y flota</p>
          </div>
          <Button size="sm" leftIcon={<Truck size={14} />} onClick={() => setIsModalOpen(true)}>
            Agregar Conductor
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full text-center py-8 text-slate-500">Cargando...</div>
          ) : drivers && drivers.length > 0 ? (
            drivers.map((driver) => (
              <Card key={driver.id} variant="glass" className="hover:scale-[1.01] transition-all relative group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {driver.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{driver.name}</p>
                        <p className="text-xs text-slate-500">{driver.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        driver.driverProfile?.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {driver.driverProfile?.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        {driver.driverProfile?.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                      <button
                        onClick={() => handleDelete(driver.id)}
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        title="Eliminar conductor"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Truck size={14} className="text-slate-400" />
                      <span>{driver.driverProfile?.licensePlate || 'Sin placa'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone size={14} className="text-slate-400" />
                      <span>{driver.driverProfile?.phone || 'Sin teléfono'}</span>
                    </div>
                  </div>

                  {driver.assignedRoutes.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-500 mb-2">Últimas rutas:</p>
                      <div className="space-y-1">
                        {driver.assignedRoutes.slice(0, 3).map((route) => (
                          <div key={route.id} className="flex items-center justify-between text-xs">
                            <span className="text-slate-600">{route.route.name}</span>
                            <span className={`px-1.5 py-0.5 rounded-full ${
                              route.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                              route.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {route.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-slate-500">No hay conductores registrados</div>
          )}
        </div>
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="Agregar Conductor"
      >
        <form id="create-driver-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            label="Nombre Completo"
            placeholder="Juan Pérez"
            value={formData.name}
            onChange={handleInputChange}
            leftIcon={<UserIcon size={18} />}
            required
            disabled={isSubmitting}
          />
          <Input
            id="email"
            type="email"
            label="Correo Electrónico"
            placeholder="juan@ejemplo.com"
            value={formData.email}
            onChange={handleInputChange}
            leftIcon={<Mail size={18} />}
            required
            disabled={isSubmitting}
          />
          <Input
            id="password"
            type="password"
            label="Contraseña"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleInputChange}
            leftIcon={<Lock size={18} />}
            required
            disabled={isSubmitting}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="licensePlate"
              label="Placa del Vehículo"
              placeholder="ABC-1234"
              value={formData.licensePlate}
              onChange={handleInputChange}
              leftIcon={<Truck size={18} />}
              required
              disabled={isSubmitting}
            />
            <Input
              id="phone"
              label="Teléfono"
              placeholder="0999999999"
              value={formData.phone}
              onChange={handleInputChange}
              leftIcon={<Phone size={18} />}
              required
              disabled={isSubmitting}
            />
          </div>

          {formError && (
            <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg border border-red-100">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting}>
              Crear Conductor
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}