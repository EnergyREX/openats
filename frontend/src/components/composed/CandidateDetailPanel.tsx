'use client'

import { useState, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react'
import { IconX, IconChevronsRight, IconCircleCheck, IconCircleX, IconLogout, IconInfoCircle } from '@tabler/icons-react'
import { downloadCandidateCv, type CandidacyStatus, type OfferCandidacy } from '@/api'
import {
  useCandidate,
  useAdvanceCandidacy,
  useHireCandidacy,
  useRejectCandidacy,
  useWithdrawCandidacy,
} from '@/api/queries'
import { CANDIDACY_STATUS_LABELS, CANDIDACY_STATUS_STYLES, scoreColor, getInitials } from '@/lib/candidateDisplay'
import Button from '@/components/primitives/Button'
import CandidateProfileSections from '@/components/composed/CandidateProfileSections'

const TERMINAL_STATUSES = new Set<CandidacyStatus>(['hired', 'rejected', 'withdrawn'])

const ANNOTATION_STYLES: Record<'positive' | 'negative' | 'neutral', string> = {
  positive: 'border-l-success',
  negative: 'border-l-emissive',
  neutral: 'border-l-border-default',
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  )
}

interface Props {
  offerUuid: string
  candidacy: OfferCandidacy | null
  open: boolean
  onOpenChange: (open: boolean) => void
  candidateName: string
  onError: (message: string) => void
}

export default function CandidateDetailPanel({
  offerUuid,
  candidacy,
  open,
  onOpenChange,
  candidateName,
  onError,
}: Props) {
  const candidate = useCandidate(candidacy?.candidateUuid ?? '')
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [cvDownloading, setCvDownloading] = useState(false)

  // Reinicia el formulario de rechazo al cambiar de candidatura (ajuste de
  // estado durante el render, el patrón recomendado frente a un efecto).
  const [prevUuid, setPrevUuid] = useState(candidacy?.uuid)
  if (candidacy?.uuid !== prevUuid) {
    setPrevUuid(candidacy?.uuid)
    setRejecting(false)
    setReason('')
  }

  const advance = useAdvanceCandidacy(offerUuid)
  const hire = useHireCandidacy(offerUuid)
  const reject = useRejectCandidacy(offerUuid)
  const withdraw = useWithdrawCandidacy(offerUuid)

  if (!candidacy) return null

  const status = candidacy.status
  const isTerminal = TERMINAL_STATUSES.has(status)
  const canAdvance = !isTerminal && status !== 'offer'
  const canHire = status === 'offer'
  const pending = advance.isPending || hire.isPending || reject.isPending || withdraw.isPending

  const fail = (err: unknown) =>
    onError(err instanceof Error ? err.message : 'No se pudo completar la acción')

  const runAdvance = () => advance.mutate(candidacy.uuid, { onError: fail })
  const runHire = () => hire.mutate(candidacy.uuid, { onError: fail })
  const runWithdraw = () => withdraw.mutate(candidacy.uuid, { onError: fail })
  const submitReject = () => {
    if (!reason.trim()) return
    reject.mutate(
      { candidacyUuid: candidacy.uuid, reason: reason.trim() },
      {
        onSuccess: () => { setRejecting(false); setReason('') },
        onError: fail,
      },
    )
  }

  const c = candidate.data

  const handleDownloadCv = async () => {
    setCvDownloading(true)
    try {
      const safeName = (c?.name ?? candidateName).trim().replace(/\s+/g, '-').toLowerCase()
      await downloadCandidateCv(candidacy.candidateUuid, `cv-${safeName}.pdf`)
    } catch (err) {
      fail(err)
    } finally {
      setCvDownloading(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 max-h-[75vh] w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto scrollbar-themed rounded-xl border border-border-subtle bg-surface-base shadow-2xl outline-none transition-all duration-200 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          {/* Cabecera */}
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-subtle bg-surface-base/95 px-6 py-5 backdrop-blur">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-surface-overlay">
                <span className="text-sm font-bold text-text-primary">
                  {getInitials(c?.name ?? candidateName)}
                </span>
              </div>
              <div className="min-w-0">
                <Dialog.Title className="font-sans text-xl font-bold text-text-primary truncate">
                  {c?.name ?? candidateName}
                </Dialog.Title>
                <p className="text-sm text-text-muted truncate">{c?.title ?? '—'}</p>
              </div>
            </div>
            <Dialog.Close
              className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-overlay hover:text-text-primary"
              aria-label="Cerrar"
            >
              <IconX size={18} />
            </Dialog.Close>
          </div>

          <div className="px-6 pb-8">
            {/* Estado de la candidatura + acciones */}
            <div className="mt-5 rounded-xl border border-border-subtle bg-surface-raised p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`inline-block px-2.5 py-1 text-xs font-medium ${CANDIDACY_STATUS_STYLES[status]}`}>
                    {CANDIDACY_STATUS_LABELS[status]}
                  </span>
                  <span className="text-sm text-text-muted">
                    Score{' '}
                    <span className={`font-semibold tabular-nums ${scoreColor(candidacy.score)}`}>
                      {candidacy.score >= 0 ? candidacy.score : '—'}
                    </span>
                  </span>
                </div>
              </div>

              {isTerminal ? (
                <p className="mt-3 text-sm text-text-muted">
                  Esta candidatura está en un estado final y no admite más cambios.
                </p>
              ) : rejecting ? (
                <div className="mt-4">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    autoFocus
                    placeholder="Motivo del rechazo…"
                    className="w-full resize-y rounded-md border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-interactive"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={() => { setRejecting(false); setReason('') }}>
                      Cancelar
                    </Button>
                    <Button type="button" variant="emissive" onClick={submitReject} disabled={!reason.trim() || reject.isPending}>
                      {reject.isPending ? 'Rechazando…' : 'Confirmar rechazo'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {canAdvance && (
                    <Button type="button" variant="secondary" onClick={runAdvance} disabled={pending} className="gap-1.5">
                      <IconChevronsRight size={15} />
                      Avanzar de fase
                    </Button>
                  )}
                  {canHire && (
                    <Button type="button" onClick={runHire} disabled={pending} className="gap-1.5">
                      <IconCircleCheck size={15} />
                      Contratar
                    </Button>
                  )}
                  <Button type="button" variant="ghost" onClick={runWithdraw} disabled={pending} className="gap-1.5">
                    <IconLogout size={15} />
                    Retirar
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setRejecting(true)} disabled={pending} className="gap-1.5 text-emissive hover:text-emissive">
                    <IconCircleX size={15} />
                    Rechazar
                  </Button>
                </div>
              )}
            </div>

            {/* Cuerpo del perfil */}
            <CandidateProfileSections
              candidate={c}
              isPending={candidate.isPending}
              isError={candidate.isError}
              errorMessage={candidate.error?.message}
              cvDownloading={cvDownloading}
              onDownloadCv={handleDownloadCv}
            />

            {/* Evaluación de la candidatura */}
            {candidacy.annotations.length > 0 && (
              <Section icon={<IconInfoCircle size={13} />} title="Anotaciones de la evaluación">
                <div className="space-y-2">
                  {candidacy.annotations.map((a, i) => (
                    <p key={i} className={`border-l-2 ${ANNOTATION_STYLES[a.type]} pl-3 text-sm text-text-secondary`}>
                      {a.body}
                    </p>
                  ))}
                </div>
              </Section>
            )}

            {status === 'rejected' && candidacy.rejectionReason && (
              <Section icon={<IconCircleX size={13} />} title="Motivo de rechazo">
                <p className="text-sm text-text-secondary">{candidacy.rejectionReason}</p>
              </Section>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
