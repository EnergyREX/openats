'use client'

import { IconBriefcase, IconClock, IconFileText, IconUsers } from '@tabler/icons-react'
import { useDashboardStats } from '@/api/dashboard/dashboardStats'
import StatCard from '@/components/composed/StatCard'
import { PageTitle } from '@/components/primitives/Typography'

const STAT_CARDS = [
  { key: 'totalJobs' as const, label: 'Ofertas', icon: IconBriefcase },
  { key: 'totalCandidates' as const, label: 'Candidatos', icon: IconUsers },
  { key: 'totalApplications' as const, label: 'Candidaturas', icon: IconFileText },
  { key: 'pendingReview' as const, label: 'Pendientes de revisión', icon: IconClock },
]

export default function DashboardPage() {
  const stats = useDashboardStats()

  return (
    <div className="p-8">
      <PageTitle>Dashboard</PageTitle>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <StatCard
            key={card.key}
            icon={card.icon}
            label={card.label}
            isLoading={stats.isPending}
            error={stats.isError ? stats.error.message : undefined}
            value={stats.isSuccess ? stats.data[card.key] : undefined}
          />
        ))}
      </div>
    </div>
  )
}
