'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Tabs } from '@base-ui/react'
import {
  IconAlertCircle, IconArrowLeft, IconBuilding, IconCircleCheck, IconExternalLink, IconGitBranch,
  IconWorld, IconInbox, IconLink, IconMail, IconMapPin, IconPhone, IconWallet,
} from '@tabler/icons-react'
import type { OfferCandidacy } from '@/api'
import { useCandidates, useOffer, useOfferCandidacies } from '@/api/queries'
import CandidateDetailPanel from '@/components/composed/CandidateDetailPanel'
import EmptyState from '@/components/composed/EmptyState'
import ErrorBanner from '@/components/composed/ErrorBanner'
import OfferStatusMenu from '@/components/composed/OfferStatusMenu'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'
import { Heading, PageTitle } from '@/components/primitives/Typography'
import { CANDIDACY_STATUS_LABELS, CANDIDACY_STATUS_STYLES, getInitials, scoreColor } from '@/lib/candidateDisplay'
import { formatLocation, formatSalary } from '@/lib/format'
import { OFFER_STATUS_LABELS, OFFER_STATUS_STYLES } from '@/lib/offerStatus'

const tabClass =
  'relative -mb-0.5 cursor-pointer border-b-2 border-transparent px-4 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-interactive data-active:border-interactive data-active:text-text-primary'

const headerCell = 'px-5 py-3 text-xs font-semibold text-text-secondary'

function ContactRow({ icon, value, href }: { icon: ReactNode; value: string; href?: string }) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2.5 text-sm text-text-secondary">
      <span className="shrink-0 text-text-muted">{icon}</span>
      {href ? (
        <a href={href} className="truncate transition-colors hover:text-interactive">{value}</a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </div>
  )
}

export default function BackofficeOfferPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const offer = useOffer(uuid)
  const candidacies = useOfferCandidacies(uuid)
  const candidates = useCandidates()
  const [actionError, setActionError] = useState<string | null>(null)
  const [selectedUuid, setSelectedUuid] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)

  // El panel se alimenta del dato vivo de la query (no de una copia), de modo que
  // tras avanzar/contratar/rechazar refleja el nuevo estado sin reabrirlo.
  const selected = candidacies.data?.candidacies.find((c) => c.uuid === selectedUuid) ?? null

  const openCandidacy = (candidacy: OfferCandidacy) => {
    setSelectedUuid(candidacy.uuid)
    setPanelOpen(true)
  }

  // Las candidaturas solo traen `candidateUuid`: el nombre sale del listado de candidatos.
  const candidateByUuid = new Map((candidates.data?.candidates ?? []).map((c) => [c.uuid, c]))

  const contact = offer.data?.contactDetails
  const hasContact = contact && (contact.email || contact.phoneNumber || contact.website || contact.github || contact.linkedin)
  const salary = offer.data && (offer.data.salary.min || offer.data.salary.max) ? formatSalary(offer.data.salary) : null

  return (
    <div className="p-8">
      <Link
        href="/backoffice/offers"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
      >
        <IconArrowLeft size={15} />
        Volver a ofertas
      </Link>

      {offer.isPending && (
        <div className="space-y-4">
          <Skeleton height="2.5rem" className="w-2/3" />
          <Skeleton height="1rem" className="w-1/2" />
          <Skeleton height="12rem" className="w-full" />
        </div>
      )}

      {offer.isError && (
        <Card className="bg-surface-raised">
          <EmptyState icon={IconAlertCircle} title="No se pudo cargar la oferta" description={offer.error.message} />
        </Card>
      )}

      {offer.isSuccess && (
        <>
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <PageTitle>{offer.data.title}</PageTitle>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-text-primary">
                {offer.data.company.name && (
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
                {salary && (
                  <span className="inline-flex items-center gap-1.5">
                    <IconWallet size={15} />
                    {salary}
                    {offer.data.salary.equity && ' + equity'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className={`px-2.5 py-1 text-xs font-medium ${OFFER_STATUS_STYLES[offer.data.status]}`}>
                {OFFER_STATUS_LABELS[offer.data.status]}
              </span>
              <OfferStatusMenu uuid={uuid} status={offer.data.status} onError={setActionError} />
              {offer.data.status === 'PUBLISHED' && (
                <a
                  href={`/offers/${uuid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 border border-border-default px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-overlay hover:border-text-primary"
                >
                  <IconExternalLink size={15} />
                  Ver oferta pública
                </a>
              )}
            </div>
          </header>

          {actionError && (
            <div className="mt-5">
              <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />
            </div>
          )}

          <Tabs.Root defaultValue="candidatos" className="mt-6">
            <Tabs.List className="flex items-center gap-1 border-b-2 border-text-primary">
              <Tabs.Tab value="candidatos" className={tabClass}>
                Candidatos{candidacies.isSuccess && ` (${candidacies.data.candidacies.length})`}
              </Tabs.Tab>
              <Tabs.Tab value="oferta" className={tabClass}>Datos de la oferta</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="candidatos" className="pt-5 focus-visible:outline-none">
              <Card className="overflow-x-auto bg-surface-raised">
                {candidacies.isPending && <div className="p-5"><Skeleton height="6rem" className="w-full" /></div>}

                {candidacies.isError && (
                  <EmptyState icon={IconAlertCircle} title="No se pudieron cargar las candidaturas" description={candidacies.error.message} />
                )}

                {candidacies.isSuccess && candidacies.data.candidacies.length === 0 && (
                  <EmptyState icon={IconInbox} title="Todavía no hay candidatos" description="Las candidaturas a esta oferta aparecerán aquí." />
                )}

                {candidacies.isSuccess && candidacies.data.candidacies.length > 0 && (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border-subtle text-left">
                        <th className={headerCell}>Candidato</th>
                        <th className={`${headerCell} text-center`}>Score</th>
                        <th className={headerCell}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {candidacies.data.candidacies.map((c) => {
                        const candidate = candidateByUuid.get(c.candidateUuid)
                        return (
                          <tr
                            key={c.uuid}
                            onClick={() => openCandidacy(c)}
                            className="cursor-pointer border-b border-border-subtle transition-colors last:border-b-0 hover:bg-surface-overlay"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex size-8 shrink-0 items-center justify-center bg-surface-overlay text-xs font-bold text-text-primary">
                                  {getInitials(candidate?.name ?? '?')}
                                </div>
                                <div className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      openCandidacy(c)
                                    }}
                                    className="block truncate text-left text-sm font-semibold text-text-primary hover:text-interactive"
                                  >
                                    {candidate?.name ?? 'Candidato'}
                                  </button>
                                  <p className="truncate text-xs text-text-secondary">{candidate?.title}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-center">
                              <span className={`font-sans text-2xl font-semibold leading-none ${scoreColor(c.score)}`}>
                                {c.score >= 0 ? c.score : '–'}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <span className={`inline-block px-2.5 py-1 text-xs font-medium ${CANDIDACY_STATUS_STYLES[c.status]}`}>
                                {CANDIDACY_STATUS_LABELS[c.status]}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </Card>
            </Tabs.Panel>

            <Tabs.Panel value="oferta" className="pt-5 focus-visible:outline-none">
              <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="min-w-0">
                  <div className="max-w-[70ch] whitespace-pre-line leading-7 text-text-secondary">{offer.data.body}</div>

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
                </div>

                <aside className="space-y-4">
                  <Card className="bg-surface-raised p-5">
                    <h3 className="mb-3 text-sm font-bold text-text-primary">Contacto</h3>
                    <div className="space-y-3">
                      <ContactRow icon={<IconMail size={15} />} value={offer.data.contactDetails.email} href={`mailto:${offer.data.contactDetails.email}`} />
                      <ContactRow icon={<IconPhone size={15} />} value={offer.data.contactDetails.phoneNumber} />
                      <ContactRow icon={<IconWorld size={15} />} value={offer.data.contactDetails.website} href={offer.data.contactDetails.website} />
                      <ContactRow icon={<IconGitBranch size={15} />} value={offer.data.contactDetails.github} href={offer.data.contactDetails.github} />
                      <ContactRow icon={<IconLink size={15} />} value={offer.data.contactDetails.linkedin} href={offer.data.contactDetails.linkedin} />
                      {!hasContact && <p className="text-sm text-text-secondary">Sin datos de contacto.</p>}
                    </div>
                  </Card>

                  <Card className="bg-surface-raised p-5">
                    <h3 className="mb-3 text-sm font-bold text-text-primary">Empresa</h3>
                    <div className="space-y-1.5 text-sm text-text-secondary">
                      <p className="font-medium text-text-primary">{offer.data.company.name}</p>
                      {offer.data.company.industry && <p>{offer.data.company.industry}</p>}
                      {offer.data.company.size && <p>{offer.data.company.size}</p>}
                      {offer.data.company.website && (
                        <a href={offer.data.company.website} className="inline-flex items-center gap-1.5 text-interactive hover:underline">
                          <IconWorld size={13} />
                          Web de la empresa
                        </a>
                      )}
                    </div>
                  </Card>
                </aside>
              </div>
            </Tabs.Panel>
          </Tabs.Root>
        </>
      )}

      <CandidateDetailPanel
        offerUuid={uuid}
        candidacy={selected}
        open={panelOpen}
        onOpenChange={setPanelOpen}
        candidateName={(selected && candidateByUuid.get(selected.candidateUuid)?.name) || 'Candidato'}
        onError={setActionError}
      />
    </div>
  )
}
