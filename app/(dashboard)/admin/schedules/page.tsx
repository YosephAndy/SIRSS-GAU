import React from 'react'
import { getAllSchedules } from '@/features/schedules/services/schedule.service'
import { getAllZones } from '@/features/zones/services/zone.service'
import { AdminSchedulesClient } from '@/features/schedules/components/admin-schedules-client'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Gestión de Horarios | Panel Admin',
}

export default async function AdminSchedulesPage() {
  // En Next.js App Router, podemos cargar los datos directamente en el Server Component
  const [schedules, zones] = await Promise.all([
    getAllSchedules(),
    getAllZones()
  ])

  return (
    <div className="min-h-screen bg-[#f8fafc] w-full">
      <AdminSchedulesClient 
        initialSchedules={schedules} 
        zones={zones} 
      />
    </div>
  )
}
