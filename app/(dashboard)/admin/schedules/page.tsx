import React from 'react'
import { getAllSchedules } from '@/features/schedules/services/schedule.service'
import { AdminSchedulesClient } from '@/features/schedules/components/admin-schedules-client'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Gestión de Dataset | Panel Admin',
}

export default async function AdminSchedulesPage() {
  const dataset = await getAllSchedules()

  return (
    <div className="min-h-screen bg-[#f8fafc] w-full">
      <AdminSchedulesClient 
        initialDataset={dataset} 
      />
    </div>
  )
}
