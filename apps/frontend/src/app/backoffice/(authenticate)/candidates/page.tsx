'use client'

import { useState } from 'react'
import { IconAlertCircle, IconSearch, IconUsers } from '@tabler/icons-react'
import type { CandidateSummary } from '@/api'
import { useCandidates } from '@/api/queries'
import CandidateProfileModal from '@/components/composed/CandidateProfileModal'
import EmptyState from '@/components/composed/EmptyState'
import Card from '@/components/primitives/Card'
import Input from '@/components/primitives/Input'
import Skeleton from '@/components/primitives/Skeleton'
import { PageTitle } from '@/components/primitives/Typography'
import { getInitials } from '@/lib/candidateDisplay'

const headerCell = 'px-5 py-3 text-xs font-semibold text-text-secondary'

export default function CandidatesPage() {
  const candidates = useCandidates()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CandidateSummary | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const all = candidates.data?.candidates ?? []
  const query = search.trim().toLowerCase()
  const filtered = all.filter((c) =>
    !query ||
    c.name.toLowerCase().includes(query) ||
    c.title.toLowerCase().includes(query) ||
    (c.email?.toLowerCase().includes(query) ?? false) ||
    c.skills.some((skill) => skill.toLowerCase().includes(query)),
  )

  const open = (candidate: CandidateSummary) => {
    setSelected(candidate)
    setModalOpen(true)
  }

  return (
    <div className="p-8">
      <header className="mb-6 flex flex-wrap items-baseline gap-3">
        <PageTitle>Candidatos</PageTitle>
        {candidates.isSuccess && <span className="text-sm text-text-secondary">{all.length} en total</span>}
      </header>

      <div className="relative mb-5 max-w-md">
        <IconSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <Input
          type="search"
          aria-label="Buscar candidatos"
          placeholder="Buscar por nombre, cargo, email o skill"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9"
        />
      </div>

      <Card className="overflow-x-auto bg-surface-raised">
        {candidates.isPending && <div className="p-5"><Skeleton height="12rem" className="w-full" /></div>}

        {candidates.isError && (
          <EmptyState icon={IconAlertCircle} title="No se pudieron cargar los candidatos" description={candidates.error.message} />
        )}

        {candidates.isSuccess && filtered.length === 0 && (
          <EmptyState
            icon={IconUsers}
            title={query ? 'Sin coincidencias' : 'Todavía no hay candidatos'}
            description={query ? 'Prueba con otro nombre, cargo, email o skill.' : 'Aparecerán aquí al recibir candidaturas.'}
          />
        )}

        {filtered.length > 0 && (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-subtle text-left">
                <th className={headerCell}>Candidato</th>
                <th className={`${headerCell} hidden md:table-cell`}>Email</th>
                <th className={`${headerCell} hidden lg:table-cell`}>Skills</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.uuid}
                  onClick={() => open(c)}
                  className="cursor-pointer border-b border-border-subtle transition-colors last:border-b-0 hover:bg-surface-overlay"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center bg-surface-overlay text-xs font-bold text-text-primary">
                        {getInitials(c.name)}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            open(c)
                          }}
                          className="block truncate text-left text-sm font-semibold text-text-primary hover:text-interactive"
                        >
                          {c.name}
                        </button>
                        <p className="truncate text-xs text-text-secondary">{c.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-5 py-4 text-sm text-text-secondary md:table-cell">{c.email ?? 'Sin email'}</td>
                  <td className="hidden px-5 py-4 lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {c.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="bg-surface-overlay px-2 py-0.5 text-xs text-text-secondary">{skill}</span>
                      ))}
                      {c.skills.length > 4 && <span className="px-2 py-0.5 text-xs text-text-muted">+{c.skills.length - 4}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <CandidateProfileModal summary={selected} open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  )
}
