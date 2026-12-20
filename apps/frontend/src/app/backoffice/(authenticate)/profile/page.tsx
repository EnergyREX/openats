'use client'

import { IconAlertCircle } from '@tabler/icons-react'
import { useMe } from '@/api/queries'
import EmptyState from '@/components/composed/EmptyState'
import Card from '@/components/primitives/Card'
import Skeleton from '@/components/primitives/Skeleton'
import { PageTitle } from '@/components/primitives/Typography'

export default function ProfilePage() {
  const me = useMe()

  return (
    <div className="max-w-2xl p-8">
      <PageTitle>Mi perfil</PageTitle>

      <Card className="mt-8 bg-surface-raised">
        {me.isPending && <div className="p-5"><Skeleton height="6rem" className="w-full" /></div>}

        {me.isError && <EmptyState icon={IconAlertCircle} title="No se pudo cargar tu perfil" description={me.error.message} />}

        {me.isSuccess && (
          <dl className="divide-y divide-border-subtle text-sm">
            <div className="flex justify-between gap-4 p-5">
              <dt className="text-text-secondary">Nombre</dt>
              <dd className="font-medium text-text-primary">{me.data.name}</dd>
            </div>
            <div className="flex justify-between gap-4 p-5">
              <dt className="text-text-secondary">Email</dt>
              <dd className="font-medium text-text-primary">{me.data.email}</dd>
            </div>
            <div className="flex justify-between gap-4 p-5">
              <dt className="text-text-secondary">En OpenATS desde</dt>
              <dd className="font-medium text-text-primary">
                {new Date(me.data.joinedAt).toLocaleDateString('es-ES', { dateStyle: 'long' })}
              </dd>
            </div>
          </dl>
        )}
      </Card>
    </div>
  )
}
