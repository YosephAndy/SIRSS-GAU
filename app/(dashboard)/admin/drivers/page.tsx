'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Truck, MapPin, Phone, CheckCircle, XCircle } from 'lucide-react'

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
  const { data: drivers, isLoading } = useSWR<DriverData[]>('/api/drivers', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Conductores</h1>
            <p className="text-xs text-slate-500">Gestión de conductores y flota</p>
          </div>
          <Button size="sm" leftIcon={<Truck size={14} />}>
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
              <Card key={driver.id} variant="glass" className="hover:scale-[1.01] transition-all">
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
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      driver.driverProfile?.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {driver.driverProfile?.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {driver.driverProfile?.isActive ? 'Activo' : 'Inactivo'}
                    </span>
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
    </div>
  )
}