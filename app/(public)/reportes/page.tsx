import { Metadata } from 'next'
import { PublicIncidentReportForm } from '@/features/incidents/components/public-incident-report-form'

export const metadata: Metadata = {
  title: 'Reporte Ciudadano | CleanCity',
  description: 'Formulario público para reportar incidencias ciudadanas con foto y ubicación.',
}

export default function IncidentReportPublicPage() {
  return (
    <main className="min-h-screen bg-[#0f172a] selection:bg-[#bbf7d0]">
      <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm" />
      <div className="relative min-h-screen">
        <div className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6">
          <div className="w-full max-w-[1240px]">
            <div className="rounded-[3rem] bg-white shadow-2xl shadow-slate-900/20 border border-slate-200 overflow-hidden">
              <div className="bg-slate-950 px-8 py-8 sm:px-12 sm:py-10 text-center text-white">
                <p className="text-sm uppercase tracking-[0.4em] text-cyan-300 font-semibold mb-4">Reporte Ciudadano</p>
                <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">Reporta una incidencia en tu barrio</h1>
                <p className="mx-auto max-w-3xl text-slate-300 text-lg leading-relaxed">
                  Completa el formulario para informar sobre problemas de limpieza, contenedores llenos, interrupciones en rutas o cualquier novedad que ayude a mejorar el servicio.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 sm:p-8 lg:p-10">
                <PublicIncidentReportForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
