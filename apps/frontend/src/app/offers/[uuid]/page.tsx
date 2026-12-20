'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { IconArrowLeft, IconBuilding, IconMapPin, IconWallet, IconCircleCheck } from '@tabler/icons-react'
import { usePublicOffer } from '@/api/public'
import { formatLocation, formatSalary } from '@/lib/format'
import { PageTitle, Heading, Body } from '@/components/primitives/Typography'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'
import ApplicationForm from '@/components/composed/ApplicationForm'

export default function OfferDetailPage() {
  const params = useParams<{ uuid: string }>()
  const uuid = params.uuid
  const offer = usePublicOffer(uuid)

  return (
    <div>
      <Link
        href="/offers"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
      >
        <IconArrowLeft size={15} />
        Volver a ofertas
      </Link>

      {offer.isPending && (
        <div className="space-y-4">
          <Skeleton height="2.5rem" className="w-2/3" />
          <Skeleton height="1rem" className="w-1/3" />
          <Skeleton height="12rem" className="w-full" />
        </div>
      )}

      {offer.isError && <Body className="text-emissive">{offer.error.message}</Body>}

      {offer.isSuccess && (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
          {/* Detalle */}
          <article>
            <PageTitle>{offer.data.title}</PageTitle>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-b-2 border-text-primary pb-4 text-sm font-medium text-text-primary">
              {offer.data.company && (
                <span className="inline-flex items-center gap-1.5">
                  <IconBuilding size={15} />
                  {offer.data.company.name}
                </span>
              )}
              {formatLocation(offer.data.location) && (
                <span className="inline-flex items-center gap-1.5">
                  <IconMapPin size={15} />
                  {formatLocation(offer.data.location)}
                </span>
              )}
              {formatSalary(offer.data.salary) && (
                <span className="inline-flex items-center gap-1.5">
                  <IconWallet size={15} />
                  {formatSalary(offer.data.salary)}
                </span>
              )}
            </div>

            <div className="mt-6 max-w-[70ch] whitespace-pre-line leading-7 text-text-secondary">
              {offer.data.body}
            </div>

            {offer.data.requirements.length > 0 && (
              <section className="mt-8">
                <Heading className="mb-3">Requisitos</Heading>
                <ul className="max-w-[70ch] space-y-2">
                  {offer.data.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2 text-text-secondary">
                      <IconCircleCheck size={16} className="mt-1 shrink-0 text-success" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          {/* Formulario de candidatura */}
          <Card className="border-border-default bg-surface-raised p-6 lg:sticky lg:top-6">
            <ApplicationForm offerUuid={uuid} />
          </Card>
        </div>
      )}
    </div>
  )
}
