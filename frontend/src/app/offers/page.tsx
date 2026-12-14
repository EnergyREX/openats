'use client'

import Link from 'next/link'
import { IconBuilding, IconMapPin, IconWallet } from '@tabler/icons-react'
import { usePublicOffers } from '@/api/public'
import { formatLocation, formatSalary } from '@/lib/format'
import { PageTitle, Body, Heading, Lead } from '@/components/primitives/Typography'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'

export default function OffersPage() {
  const offers = usePublicOffers()

  return (
    <div>
      <PageTitle>Ofertas de empleo</PageTitle>
      <Lead className="mt-3">
        Explora nuestras posiciones abiertas y envía tu candidatura.
      </Lead>

      <div className="mt-8 border-t-2 border-text-primary pt-6">
        {offers.isPending && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="space-y-3 p-5">
                <Skeleton height="1.25rem" className="w-2/3" />
                <Skeleton height="0.875rem" className="w-1/2" />
                <Skeleton height="3rem" className="w-full" />
              </Card>
            ))}
          </div>
        )}

        {offers.isError && <Body className="text-emissive">{offers.error.message}</Body>}

        {offers.isSuccess && offers.data.offers.length === 0 && (
          <Body>No hay ofertas abiertas en este momento.</Body>
        )}

        {offers.isSuccess && offers.data.offers.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.data.offers.map((offer) => {
              const location = formatLocation(offer.location)
              const salary = formatSalary(offer.salary)
              return (
                <Link
                  key={offer.uuid}
                  href={`/offers/${offer.uuid}`}
                  className="group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive"
                >
                  <Card className="flex h-full flex-col gap-3 border-border-default p-5 group-hover:border-text-primary">
                    <div>
                      <Heading className="text-lg transition-colors group-hover:text-interactive">
                        {offer.title}
                      </Heading>
                      {offer.company && (
                        <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-text-secondary">
                          <IconBuilding size={14} />
                          {offer.company.name}
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-3 text-sm leading-6 text-text-secondary">{offer.body}</p>

                    <div className="mt-auto flex flex-col gap-1 pt-2 text-sm font-medium text-text-primary">
                      {location && (
                        <span className="inline-flex items-center gap-1.5">
                          <IconMapPin size={14} className="shrink-0" />
                          {location}
                        </span>
                      )}
                      {salary && (
                        <span className="inline-flex items-center gap-1.5">
                          <IconWallet size={14} className="shrink-0" />
                          {salary}
                        </span>
                      )}
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
