import { AdminRoutesClient } from '@/features/routes/components/admin-routes-client'

export const dynamic = 'force-dynamic'

export default async function AdminRoutesPage() {
  return (
    <div className="flex-1 flex flex-col w-full">
      <AdminRoutesClient />
    </div>
  )
}