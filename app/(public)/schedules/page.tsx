import { Metadata } from 'next'
import { PublicSchedulesView } from '@/features/schedules/components/public-schedules-view'

export const metadata: Metadata = {
  title: 'Horarios de Recolección | CleanCity',
  description: 'Consulta los horarios y días de recolección de residuos sólidos por calle o zona en la ciudad de Cusco.',
}

export default function SchedulesPublicPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 pb-12 selection:bg-[#bbf7d0]">
      <PublicSchedulesView />
    </div>
  )
}
