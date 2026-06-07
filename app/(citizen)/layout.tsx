import { CitizenSidebar } from '@/components/layout/citizen-sidebar'

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <CitizenSidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen transition-all duration-300">
        {children}
      </div>
    </div>
  )
}