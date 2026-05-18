'use client'

import React from 'react'
import { MapPin, Clock, Calendar, Truck } from 'lucide-react'

export default function RoutesPage() {
  const routes = [
    { id: 1, name: "Ruta 01 - Centro Histórico", schedule: "06:00 AM - 08:00 AM", days: "Lun, Mie, Vie", coverage: "Plaza de Armas, Av. Sol, San Blas" },
    { id: 2, name: "Ruta 02 - Wanchaq", schedule: "08:00 AM - 10:00 AM", days: "Mar, Jue, Sab", coverage: "Av. de la Cultura, Urb. Marcavalle" },
    { id: 3, name: "Ruta 03 - San Sebastián", schedule: "10:00 AM - 12:00 PM", days: "Lun, Mie, Vie", coverage: "Urb. Santa Rosa, Enaco" },
    { id: 4, name: "Ruta 04 - Santiago", schedule: "02:00 PM - 04:00 PM", days: "Mar, Jue, Sab", coverage: "Av. Ejército, Almudena" },
  ]

  return (
    <div className="py-16 px-4 bg-[#f8fafc] min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Rutas de Recolección</h1>
        <p className="text-slate-600 mb-8">Conoce las rutas establecidas para la recolección de residuos en la ciudad.</p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {routes.map((route) => (
            <div key={route.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-[#dbeafe] flex items-center justify-center text-[#3b82f6]">
                  <Truck size={20} />
                </div>
                <h3 className="font-bold text-slate-800">{route.name}</h3>
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-slate-400" />
                  <span>{route.schedule}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  <span>{route.days}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-slate-400" />
                  <span>{route.coverage}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
