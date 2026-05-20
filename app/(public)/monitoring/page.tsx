<<<<<<< HEAD
'use client'

import React from 'react'
import { Map, Truck } from 'lucide-react'

export default function MonitoringPage() {
  return (
    <div className="py-20 bg-white min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto px-4 flex flex-col gap-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">Monitoreo en tiempo real</h2>
          <p className="text-slate-600 text-lg">Sigue la ruta de los camiones recolectores y encuentra los puntos autorizados más cercanos.</p>
        </div>

        <div className="bg-slate-50 rounded-[3rem] p-4 border border-slate-100 shadow-inner h-[500px] relative overflow-hidden">
          {/* Map Mockup */}
          <div className="absolute inset-0 bg-[#e5e7eb] flex items-center justify-center">
            <div className="text-slate-400 font-medium flex flex-col items-center gap-2">
              <Map size={48} />
              Integra aquí tu mapa (Leaflet o Mapbox)
            </div>
          </div>
          
          {/* Float Card on Map */}
          <div className="absolute top-8 left-8 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-4 max-w-xs">
            <div className="h-10 w-10 rounded-full bg-[#bbf7d0] flex items-center justify-center text-emerald-600">
              <Truck size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Camión N° 4</h4>
              <p className="text-xs text-slate-500">En tránsito - Sector Centro</p>
            </div>
          </div>
        </div>
      </div>
    </div>
=======
import React from 'react'
import MonitoringMap from '@/features/monitoring/components/monitoring-map'

export const metadata = {
  title: 'Monitoreo - SGAU',
  description: 'Monitoreo y búsqueda por calles o zonas',
}

export default function MonitoringPage() {
  return (
    <main className="w-full min-h-[70vh] py-12">
      <div className="max-w-[1200px] mx-auto px-4">
        <header className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Monitoreo en Mapa</h1>
          <p className="text-slate-600">Busca tu calle o selecciona una zona para simular la visualización en el mapa.</p>
        </header>

        <MonitoringMap />
      </div>
    </main>
>>>>>>> 7478a01 (feat(monitoring): add selector and map placeholder for street/zone search)
  )
}
