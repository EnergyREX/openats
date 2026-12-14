'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconAlertCircle, IconInbox, IconPlus } from '@tabler/icons-react'
import type { OfferSummary } from '@/api'
import { useDeleteOffer, useOffers } from '@/api/queries'
import EmptyState from '@/components/composed/EmptyState'
import ErrorBanner from '@/components/composed/ErrorBanner'
import OfferCard from '@/components/composed/OfferCard'
import Button from '@/components/primitives/Button'
import Card from '@/components/primitives/Card'
import ConfirmDialog from '@/components/primitives/ConfirmDialog'
import Skeleton from '@/components/primitives/Skeleton'
import { PageTitle } from '@/components/primitives/Typography'

export default function OffersPage() {
  const router = useRouter()
  const offers = useOffers()
  const deleteOffer = useDeleteOffer()
  const [error, setError] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<OfferSummary | null>(null)

  const closeDelete = () => {
    setToDelete(null)
    deleteOffer.reset()
  }

  const confirmDelete = () => {
    if (toDelete) deleteOffer.mutate(toDelete.uuid, { onSuccess: closeDelete })
  }

  return (
    <div className="p-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <PageTitle>Ofertas</PageTitle>
        <Button href="/backoffice/offers/new">
          <IconPlus size={16} />
          Nueva oferta
        </Button>
      </header>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {offers.isPending && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-surface-raised p-5">
              <Skeleton height="1.25rem" className="w-56" />
              <Skeleton height="4rem" className="mt-3 w-full" />
            </Card>
          ))}
        </div>
      )}

      {offers.isError && (
        <Card className="bg-surface-raised">
          <EmptyState icon={IconAlertCircle} title="No se pudieron cargar las ofertas" description={offers.error.message} />
        </Card>
      )}

      {offers.isSuccess && offers.data.offers.length === 0 && (
        <Card className="bg-surface-raised">
          <EmptyState icon={IconInbox} title="Todavía no hay ofertas" description="Crea la primera con «Nueva oferta»." />
        </Card>
      )}

      {offers.isSuccess && offers.data.offers.length > 0 && (
        <div className="space-y-3">
          {offers.data.offers.map((offer) => (
            <OfferCard
              key={offer.uuid}
              offer={offer}
              onClick={() => router.push(`/backoffice/offers/${offer.uuid}`)}
              onDelete={() => setToDelete(offer)}
              onError={setError}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && closeDelete()}
        title="Borrar oferta"
        description={`¿Seguro que quieres borrar "${toDelete?.title}"? Esta acción no se puede deshacer.`}
        confirmLabel="Borrar oferta"
        pending={deleteOffer.isPending}
        error={deleteOffer.error?.message}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
