import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { DriverDashboardScreen } from '@/features/dashboard/screens/driver-dashboard-screen'

export default async function DriverPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const role = session.user?.role?.toUpperCase()

  if (role !== 'DRIVER') {
    redirect('/dashboard')
  }

  return <DriverDashboardScreen />
}