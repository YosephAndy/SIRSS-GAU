'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center">
        <span className="text-slate-400">Cargando mapa...</span>
      </div>
    )
  }
)

export default function CitizenMonitoringPage() {
  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-64px)]">
      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-3 z-10">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Monitoreo - Cusco</h1>
            <p className="text-xs text-slate-500">Consulta tu zona y ruta de recolección</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-0">
        <MonitoringMap />
      </main>
    </div>
  )
}