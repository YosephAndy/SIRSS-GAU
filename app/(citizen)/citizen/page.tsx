import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { CitizenDashboardScreen } from '@/features/dashboard/screens/citizen-dashboard-screen'

export default async function CitizenPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const role = session.user?.role?.toUpperCase()

  if (role === 'ADMIN') {
    redirect('/admin')
  }

  if (role === 'DRIVER') {
    redirect('/driver')
  }

  return <CitizenDashboardScreen />
}