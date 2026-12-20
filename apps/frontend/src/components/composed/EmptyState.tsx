import type { TablerIcon } from '@tabler/icons-react'

interface Props {
  icon: TablerIcon
  title: string
  description: string
}

export default function EmptyState({ icon: Icon, title, description }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
      <Icon size={22} className="text-text-muted" />
      <p className="font-semibold text-text-primary">{title}</p>
      <p className="max-w-md text-sm text-text-secondary">{description}</p>
    </div>
  )
}
