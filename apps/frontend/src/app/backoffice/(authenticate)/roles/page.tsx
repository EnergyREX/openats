'use client'

import { IconAlertCircle, IconShieldCheck } from '@tabler/icons-react'
import { useRoles } from '@/api/queries'
import EmptyState from '@/components/composed/EmptyState'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'
import { Heading, PageTitle } from '@/components/primitives/Typography'

export default function RolesPage() {
  const roles = useRoles()

  return (
    <div className="p-8">
      <PageTitle>Roles</PageTitle>
      <p className="mt-2 text-text-secondary">Qué puede hacer cada rol en el backoffice.</p>

      <div className="mt-8 space-y-3">
        {roles.isPending && <Skeleton height="8rem" className="w-full" />}

        {roles.isError && (
          <Card className="bg-surface-raised">
            <EmptyState icon={IconAlertCircle} title="No se pudieron cargar los roles" description={roles.error.message} />
          </Card>
        )}

        {roles.isSuccess && roles.data.length === 0 && (
          <Card className="bg-surface-raised">
            <EmptyState icon={IconShieldCheck} title="Todavía no hay roles" description="Se crean al preparar la base de datos." />
          </Card>
        )}

        {roles.data?.map((role) => (
          <Card key={role.uuid.value} className="bg-surface-raised p-5">
            <Heading className="capitalize">{role.name}</Heading>
            <p className="mt-1 text-sm text-text-secondary">{role.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {role.permissions.map((permission) => (
                <li key={permission.id} className="bg-surface-overlay px-2 py-0.5 font-mono text-xs text-text-secondary">
                  {permission.name}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}
