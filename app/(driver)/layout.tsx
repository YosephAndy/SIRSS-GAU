import { DriverSidebar } from '@/components/layout/driver-sidebar'

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <DriverSidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen transition-all duration-300">
        {children}
      </div>
    </div>
  )
}