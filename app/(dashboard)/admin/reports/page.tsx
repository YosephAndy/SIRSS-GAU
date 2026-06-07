'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, Download, Calendar, BarChart3, PieChart, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

const REPORT_TYPES = [
  { id: 'daily', name: 'Reporte Diario', description: 'Resumen de operaciones del día', icon: Calendar },
  { id: 'weekly', name: 'Reporte Semanal', description: 'Estadísticas de la semana', icon: BarChart3 },
  { id: 'monthly', name: 'Reporte Mensual', description: 'Informe mensual completo', icon: PieChart },
  { id: 'incidents', name: 'Reporte de Incidencias', description: 'Detalle de incidencias reportadas', icon: TrendingUp },
]

export default function AdminReportsPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reportes</h1>
          <p className="text-xs text-slate-500">Generación de informes y estadísticas</p>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REPORT_TYPES.map((report) => (
            <Card key={report.id} variant="glass" className="hover:scale-[1.01] transition-all cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                    <report.icon size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-800">{report.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{report.description}</p>
                    <Button size="sm" variant="outline" className="mt-3" leftIcon={<Download size={14} />}>
                      Descargar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card variant="glass" className="mt-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText size={20} className="text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-800">Generar Reporte Personalizado</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Fecha inicio</label>
                <input type="date" className="w-full px-3 py-2 rounded-lg bg-slate-100 border-none text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Fecha fin</label>
                <input type="date" className="w-full px-3 py-2 rounded-lg bg-slate-100 border-none text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Tipo</label>
                <select className="w-full px-3 py-2 rounded-lg bg-slate-100 border-none text-sm">
                  <option>Todos</option>
                  <option>Rutas</option>
                  <option>Incidencias</option>
                  <option>Horarios</option>
                </select>
              </div>
            </div>
            <Button size="sm" className="mt-4" leftIcon={<FileText size={14} />}>
              Generar Reporte
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}