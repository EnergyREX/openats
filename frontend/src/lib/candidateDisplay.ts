import type { CandidacyStatus, CandidateStatus } from '@/api'

export const CANDIDATE_STATUS_LABELS: Record<CandidateStatus, string> = {
  review: 'En revisión',
  interview: 'Entrevista',
  discarded: 'Descartado',
}

export const CANDIDATE_STATUS_STYLES: Record<CandidateStatus, string> = {
  review: 'bg-warning-soft text-warning',
  interview: 'bg-info-soft text-info',
  discarded: 'bg-surface-overlay text-text-muted',
}

export const CANDIDACY_STATUS_LABELS: Record<CandidacyStatus, string> = {
  applied: 'Aplicado',
  screening: 'Cribado',
  interviewing: 'Entrevista',
  offer: 'Oferta',
  hired: 'Contratado',
  rejected: 'Rechazado',
  withdrawn: 'Retirado',
}

export const CANDIDACY_STATUS_STYLES: Record<CandidacyStatus, string> = {
  applied: 'bg-surface-overlay text-text-secondary',
  screening: 'bg-warning-soft text-warning',
  interviewing: 'bg-info-soft text-info',
  offer: 'bg-info-soft text-info',
  hired: 'bg-success-soft text-success',
  rejected: 'bg-surface-overlay text-text-muted',
  withdrawn: 'bg-surface-overlay text-text-muted',
}

export function scoreColor(score: number | null): string {
  if (score === null || score < 0) return 'text-text-muted'
  if (score >= 75) return 'text-success'
  if (score >= 50) return 'text-warning'
  return 'text-text-muted'
}

export function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}
