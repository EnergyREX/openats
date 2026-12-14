import Link from 'next/link'
import type { OfferSummary, OfferPipeline } from '@/api'
import { OFFER_STATUS_LABELS, OFFER_STATUS_STYLES } from '@/lib/offerStatus'
import Card from '@/components/primitives/Card'
import OfferStatusMenu from '@/components/composed/OfferStatusMenu'
import { IconUsers, IconBriefcase, IconMapPin, IconTrash } from '@tabler/icons-react'

// Fases del pipeline alineadas con los estados de candidatura del dominio.
const STAGES: { key: keyof OfferPipeline; label: string; bar: string }[] = [
  { key: 'sourced', label: 'Nuevos', bar: 'bg-interactive/25' },
  { key: 'screening', label: 'Cribado', bar: 'bg-interactive/40' },
  { key: 'interviewing', label: 'Entrevista', bar: 'bg-interactive/60' },
  { key: 'offer', label: 'Oferta', bar: 'bg-interactive/80' },
  { key: 'hired', label: 'Contratados', bar: 'bg-interactive' },
]

const MODALITY: Record<string, { label: string; className: string }> = {
  remote: { label: 'Remoto', className: 'bg-surface-overlay text-text-primary' },
  hybrid: { label: 'Híbrido', className: 'bg-surface-overlay text-text-primary' },
  onsite: { label: 'Presencial', className: 'bg-surface-overlay text-text-muted' },
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function PipelineBoard({ pipeline }: { pipeline: OfferPipeline }) {
  return (
    <div className="flex gap-2.5">
      {STAGES.map((stage) => {
        const value = pipeline[stage.key]
        return (
          <div
            key={stage.key}
            className="relative w-[108px] overflow-hidden rounded-lg border border-border-subtle bg-surface-overlay/50 px-4 pb-3.5 pt-3"
          >
            <p className="text-xs font-medium text-text-secondary">{stage.label}</p>
            <p className="mt-1 font-sans text-2xl font-semibold leading-none tabular-nums text-text-primary">{value}</p>
            <span
              className={`absolute inset-x-0 bottom-0 h-1 ${stage.bar} ${value === 0 ? 'opacity-25' : ''}`}
            />
          </div>
        )
      })}
    </div>
  )
}

interface OfferCardProps {
  offer: OfferSummary
  onClick: () => void
  onDelete?: () => void
  onError: (message: string) => void
}

export default function OfferCard({ offer, onClick, onDelete, onError }: OfferCardProps) {
  const modality = MODALITY[offer.location.modality]

  return (
    <Card
      onClick={onClick}
      className="group cursor-pointer bg-surface-raised p-5 hover:border-border-default"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Identidad de la oferta */}
        <div className="min-w-0 lg:w-[320px] lg:shrink-0">
          <Link
            href={`/backoffice/offers/${offer.uuid}`}
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-text-primary hover:text-interactive transition-colors"
          >
            {offer.title}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-text-muted">
            {offer.company.industry && (
              <span className="inline-flex items-center gap-1">
                <IconBriefcase size={12} />
                {offer.company.industry}
              </span>
            )}
            {offer.location.city && (
              <span className="inline-flex items-center gap-1">
                <IconMapPin size={12} />
                {offer.location.city}
              </span>
            )}
            {modality && (
              <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${modality.className}`}>
                {modality.label}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2 text-xs text-text-muted">
            {offer.recruiterName && (
              <span className="inline-flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center bg-interactive/15 text-[9px] font-bold text-interactive">
                  {getInitials(offer.recruiterName)}
                </span>
                {offer.recruiterName}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <IconUsers size={12} />
              {offer.applicationCount} {offer.applicationCount === 1 ? 'candidato' : 'candidatos'}
            </span>
          </div>
        </div>

        {/* Pipeline */}
        <PipelineBoard pipeline={offer.pipeline} />

        {/* Estado */}
        <div className="flex items-center gap-3 lg:w-[160px] lg:justify-end">
          <span className={`px-2.5 py-1 text-xs font-medium ${OFFER_STATUS_STYLES[offer.status]}`}>
            {OFFER_STATUS_LABELS[offer.status]}
          </span>
          <OfferStatusMenu uuid={offer.uuid} status={offer.status} onError={onError} />
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              aria-label="Borrar oferta"
              className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-emissive/15 hover:text-emissive"
            >
              <IconTrash size={15} />
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}
