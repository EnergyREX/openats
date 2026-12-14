'use client'

import type { ReactNode } from 'react'
import { AlertDialog } from '@base-ui/react'
import Button from './Button'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  pending?: boolean
  error?: string | null
  onConfirm: () => void
}

// Confirmación genérica para acciones destructivas (borrar oferta, etc.).
// AlertDialog (a diferencia de Dialog) no se cierra al clicar el backdrop,
// evitando descartes accidentales de una acción irreversible.
export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  pending = false,
  error,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border-subtle bg-surface-base p-6 shadow-2xl outline-none transition-all duration-200 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <AlertDialog.Title className="font-sans text-xl font-bold text-text-primary">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-text-secondary">
            {description}
          </AlertDialog.Description>
          {error && <p className="mt-3 text-sm text-emissive">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Close render={<Button type="button" variant="secondary">{cancelLabel}</Button>} />
            <Button type="button" variant="emissive" onClick={onConfirm} disabled={pending}>
              {pending ? 'Borrando…' : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
