'use client'

import { useState } from 'react'
import { Dialog } from '@base-ui/react'
import { IconX, IconPencil, IconTrash } from '@tabler/icons-react'
import { downloadCandidateCv, type CandidateSummary } from '@/api'
import { useCandidate, useDeleteCandidate } from '@/api/queries'
import { getInitials, scoreColor, CANDIDATE_STATUS_LABELS, CANDIDATE_STATUS_STYLES } from '@/lib/candidateDisplay'
import CandidateProfileSections from '@/components/composed/CandidateProfileSections'
import CandidateEditForm from '@/components/composed/CandidateEditForm'
import ConfirmDialog from '@/components/primitives/ConfirmDialog'

interface Props {
  summary: CandidateSummary | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CandidateProfileModal({ summary, open, onOpenChange }: Props) {
  const candidate = useCandidate(summary?.uuid ?? '')
  const deleteCandidate = useDeleteCandidate()
  const [cvDownloading, setCvDownloading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  // Sale de edición/confirmación al cambiar de candidato (ajuste de estado
  // durante el render, el mismo patrón que CandidateDetailPanel).
  const [prevUuid, setPrevUuid] = useState(summary?.uuid)
  if (summary?.uuid !== prevUuid) {
    setPrevUuid(summary?.uuid)
    setEditing(false)
    setConfirmingDelete(false)
  }

  if (!summary) return null

  const c = candidate.data

  const handleDownloadCv = async () => {
    setCvDownloading(true)
    try {
      const safeName = (c?.name ?? summary.name).trim().replace(/\s+/g, '-').toLowerCase()
      await downloadCandidateCv(summary.uuid, `cv-${safeName}.pdf`)
    } finally {
      setCvDownloading(false)
    }
  }

  const confirmDelete = () => {
    deleteCandidate.mutate(summary.uuid, {
      onSuccess: () => {
        setConfirmingDelete(false)
        onOpenChange(false)
      },
    })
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
                  {getInitials(c?.name ?? summary.name)}
                </span>
              </div>
              <div className="min-w-0">
                <Dialog.Title className="font-sans text-xl font-bold text-text-primary truncate">
                  {c?.name ?? summary.name}
                </Dialog.Title>
                <p className="text-sm text-text-muted truncate">{c?.title ?? summary.title}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {c && !editing && (
                <>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    aria-label="Editar candidato"
                    className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-overlay hover:text-text-primary"
                  >
                    <IconPencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    aria-label="Borrar candidato"
                    className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-emissive/15 hover:text-emissive"
                  >
                    <IconTrash size={16} />
                  </button>
                </>
              )}
              <Dialog.Close
                className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-overlay hover:text-text-primary"
                aria-label="Cerrar"
              >
                <IconX size={18} />
              </Dialog.Close>
            </div>
          </div>

          <div className="px-6 pb-8">
            {/* Resumen del candidato en la cartera */}
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-surface-raised p-4">
              {summary.topStatus ? (
                <span className={`inline-block px-2.5 py-1 text-xs font-medium ${CANDIDATE_STATUS_STYLES[summary.topStatus]}`}>
                  {CANDIDATE_STATUS_LABELS[summary.topStatus]}
                </span>
              ) : (
                <span className="text-xs text-text-muted">Sin evaluar</span>
              )}
              <span className="text-sm text-text-muted">
                Score{' '}
                <span className={`font-semibold tabular-nums ${scoreColor(summary.topScore)}`}>
                  {summary.topScore !== null ? summary.topScore : '—'}
                </span>
              </span>
              <span className="text-sm text-text-muted">
                {summary.applicationCount} {summary.applicationCount === 1 ? 'postulación' : 'postulaciones'}
              </span>
            </div>

            {editing && c ? (
              <CandidateEditForm
                uuid={summary.uuid}
                candidate={c}
                onCancel={() => setEditing(false)}
                onSaved={() => setEditing(false)}
              />
            ) : (
              <CandidateProfileSections
                candidate={c}
                isPending={candidate.isPending}
                isError={candidate.isError}
                errorMessage={candidate.error?.message}
                cvDownloading={cvDownloading}
                onDownloadCv={handleDownloadCv}
              />
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>

      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title="Borrar candidato"
        description={`¿Seguro que quieres borrar a "${c?.name ?? summary.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Borrar candidato"
        pending={deleteCandidate.isPending}
        error={deleteCandidate.error?.message}
        onConfirm={confirmDelete}
      />
    </Dialog.Root>
  )
}
