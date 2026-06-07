import { AdminRoutesClient } from '@/features/routes/components/admin-routes-client'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Gestion de Rutas | Panel Admin',
}

export default async function AdminRoutesPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] w-full">
      <AdminRoutesClient />
    </div>
  )
}
