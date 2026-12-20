import type { OfferLifecycleStatus } from '@/api'

export const OFFER_STATUS_LABELS: Record<OfferLifecycleStatus, string> = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicada',
  CLOSED: 'Cerrada',
}

export const OFFER_STATUS_STYLES: Record<OfferLifecycleStatus, string> = {
  DRAFT: 'bg-surface-overlay text-text-muted',
  PUBLISHED: 'bg-success-soft text-success',
  CLOSED: 'bg-surface-overlay text-text-muted',
}
