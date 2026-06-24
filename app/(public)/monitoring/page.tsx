import React from 'react'
import MonitoringMap from '@/features/monitoring/components/monitoring-map'

export const metadata = {
  title: 'Monitoreo en Tiempo Real | CleanCity',
  description: 'Monitoreo y búsqueda de rutas de recolección por calles o zonas de Cusco.',
}

export default function MonitoringPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <div className="pt-24 pb-12 px-4">
        <div className="max-w-[1200px] mx-auto">
          <header className="mb-6">
            <h1 className="text-3xl font-extrabold text-slate-900">Monitoreo en Mapa</h1>
            <p className="text-slate-600 mt-1">Busca tu calle o selecciona una zona para simular la visualización en el mapa.</p>
          </header>
          <MonitoringMap />
        </div>
      </div>
    </div>
  )
}