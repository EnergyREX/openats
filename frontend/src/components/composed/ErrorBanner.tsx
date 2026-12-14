import { IconAlertCircle, IconX } from '@tabler/icons-react'

interface Props {
  message: string
  onDismiss: () => void
}

export default function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border-emissive bg-emissive/10 px-4 py-3">
      <IconAlertCircle size={16} className="mt-0.5 shrink-0 text-emissive" />
      <p className="flex-1 text-sm text-text-secondary">{message}</p>
      <button
        onClick={onDismiss}
        className="text-text-muted hover:text-text-primary transition-colors"
        aria-label="Cerrar aviso"
      >
        <IconX size={15} />
      </button>
    </div>
  )
}
