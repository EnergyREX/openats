import { Menu } from '@base-ui/react'
import { IconDotsVertical, IconSend, IconEyeOff, IconLock, IconRotate } from '@tabler/icons-react'
import type { OfferLifecycleStatus } from '@/api'
import { usePublishOffer, useUnpublishOffer, useCloseOffer, useReopenOffer } from '@/api/queries'

const itemClass =
  'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm text-text-secondary outline-none data-highlighted:bg-surface-overlay data-highlighted:text-text-primary'

interface Props {
  uuid: string
  status: OfferLifecycleStatus
  onError: (message: string) => void
}

export default function OfferStatusMenu({ uuid, status, onError }: Props) {
  const publish = usePublishOffer()
  const unpublish = useUnpublishOffer()
  const close = useCloseOffer()
  const reopen = useReopenOffer()

  const pending = publish.isPending || unpublish.isPending || close.isPending || reopen.isPending

  const fail = (err: unknown) =>
    onError(err instanceof Error ? err.message : 'No se pudo cambiar el estado de la oferta')

  const run = (e: React.MouseEvent, mutate: () => void) => {
    e.stopPropagation()
    mutate()
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        onClick={(e) => e.stopPropagation()}
        disabled={pending}
        aria-label="Cambiar estado de la oferta"
        className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-overlay hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <IconDotsVertical size={15} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end">
          <Menu.Popup className="min-w-[180px] rounded-xl border border-border-subtle bg-surface-raised p-1.5 text-text-primary shadow-lg outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            {status === 'DRAFT' && (
              <Menu.Item className={itemClass} onClick={(e) => run(e, () => publish.mutate(uuid, { onError: fail }))}>
                <IconSend size={14} />
                Publicar
              </Menu.Item>
            )}
            {status === 'PUBLISHED' && (
              <>
                <Menu.Item className={itemClass} onClick={(e) => run(e, () => unpublish.mutate(uuid, { onError: fail }))}>
                  <IconEyeOff size={14} />
                  Despublicar
                </Menu.Item>
                <Menu.Item className={itemClass} onClick={(e) => run(e, () => close.mutate(uuid, { onError: fail }))}>
                  <IconLock size={14} />
                  Cerrar
                </Menu.Item>
              </>
            )}
            {status === 'CLOSED' && (
              <Menu.Item className={itemClass} onClick={(e) => run(e, () => reopen.mutate(uuid, { onError: fail }))}>
                <IconRotate size={14} />
                Reabrir
              </Menu.Item>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
