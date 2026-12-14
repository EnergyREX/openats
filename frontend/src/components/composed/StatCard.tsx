import type { TablerIcon } from '@tabler/icons-react'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'

interface StatCardProps {
  icon: TablerIcon
  label: string
  value?: number | string
  isLoading?: boolean
  error?: string
}

export default function StatCard({ icon: Icon, label, value, isLoading, error }: StatCardProps) {
  return (
    <Card className="group p-5 bg-surface-raised hover:border-border-strong flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-secondary">
          {label}
        </span>
        <Icon size={16} className="text-interactive shrink-0" />
      </div>

      {isLoading ? (
        <Skeleton height="2.5rem" className="w-20" />
      ) : error ? (
        <span className="text-sm text-emissive">{error}</span>
      ) : (
        <span className="font-sans text-4xl font-semibold tracking-tight leading-none text-text-primary tabular-nums">
          {value}
        </span>
      )}
    </Card>
  )
}
