'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const MonitoringMap = dynamic(
  () => import('@/features/monitoring/components/monitoring-map'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[600px] bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
        <span className="text-slate-400">Cargando mapa...</span>
      </div>
    )
  }
)

export default function MonitoringPage() {
  return (
    <main className="w-full min-h-screen py-8">
      <div className="w-full px-4">
        <header className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Monitoreo en Mapa</h1>
          <p className="text-slate-600">Busca tu calle o selecciona una zona para simular la visualización en el mapa.</p>
        </header>

        <div className="h-[calc(100vh-200px)]">
          <MonitoringMap />
        </div>
      </div>
    </main>
  )
}