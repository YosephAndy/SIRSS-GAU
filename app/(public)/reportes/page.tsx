import { Metadata } from 'next'
import { PublicIncidentReportForm } from '@/features/incidents/components/public-incident-report-form'

export const metadata: Metadata = {
  title: 'Reporte Ciudadano | CleanCity',
  description: 'Formulario público para reportar incidencias ciudadanas con foto y ubicación.',
}

export default function IncidentReportPublicPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pt-24 pb-20 selection:bg-[#bbf7d0]">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <section className="mb-12">
          <div className="rounded-[3rem] bg-white p-8 sm:p-12 shadow-2xl shadow-slate-200/40 border border-slate-100">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-sm uppercase tracking-[0.4em] text-[#2563eb] font-semibold mb-4">Reporte Ciudadano</p>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4">Reporta una incidencia en tu barrio</h1>
              <p className="text-slate-600 text-lg leading-relaxed">
                Completa el formulario para informar sobre problemas de limpieza, contenedores llenos, interrupciones en rutas o cualquier novedad que ayude a mejorar el servicio.
              </p>
            </div>
          </div>
        </section>

        <section>
          <PublicIncidentReportForm />
        </section>
      </div>
    </main>
  )
}
