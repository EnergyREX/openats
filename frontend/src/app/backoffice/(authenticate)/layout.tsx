import Sidebar from '@/components/layouts/Sidebar'
import HorizontalBar from '@/components/composed/HorizontalBar'

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 bg-surface-base">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <HorizontalBar />
        {children}
      </main>
    </div>
  )
}
