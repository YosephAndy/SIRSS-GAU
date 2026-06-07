'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'

export default function DriverIncidentsPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Incidencias</h1>
            <p className="text-xs text-slate-500">Reportes y alertas</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-6">
        <Card variant="glass">
          <CardContent className="p-6 text-center">
            <AlertTriangle size={48} className="mx-auto text-slate-300 mb-4" />
            <h2 className="text-lg font-semibold text-slate-800 mb-2">Centro de Incidencias</h2>
            <p className="text-sm text-slate-500">Aquí podrás reportar y ver incidencias.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}