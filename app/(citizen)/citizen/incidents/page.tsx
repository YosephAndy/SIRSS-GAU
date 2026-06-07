'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'
import { PublicIncidentReportForm } from '@/features/incidents/components/public-incident-report-form'

export default function CitizenIncidentsPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Reportar Incidencia</h1>
            <p className="text-xs text-slate-500">Reporta problemas ambientales</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-6">
        <div className="max-w-2xl">
          <Card variant="glass">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Formulario de Reporte</h2>
              <PublicIncidentReportForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}