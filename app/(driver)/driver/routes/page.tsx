'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Navigation } from 'lucide-react'

export default function DriverRoutesPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Mi Ruta</h1>
            <p className="text-xs text-slate-500">Gestión de ruta diaria</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-6">
        <Card variant="glass">
          <CardContent className="p-6 text-center">
            <Navigation size={48} className="mx-auto text-slate-300 mb-4" />
            <h2 className="text-lg font-semibold text-slate-800 mb-2">Rutas del Día</h2>
            <p className="text-sm text-slate-500">Aquí podrás ver y gestionar tus rutas asignadas.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}