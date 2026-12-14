'use client'

import { useState } from 'react'
import { IconAlertCircle, IconInfoCircle } from '@tabler/icons-react'
import type { AiProvider, AiSettingKey, StoredSetting } from '@/api'
import { useSettings, useUpdateSetting } from '@/api/queries'
import EmptyState from '@/components/composed/EmptyState'
import ErrorBanner from '@/components/composed/ErrorBanner'
import Button from '@/components/primitives/Button'
import Card from '@/components/primitives/Card'
import Input from '@/components/primitives/Input'
import Label from '@/components/primitives/Label'
import Skeleton from '@/components/primitives/Skeleton'
import { Heading, PageTitle } from '@/components/primitives/Typography'

const PROVIDERS: { value: AiProvider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'google', label: 'Google' },
  { value: 'xai', label: 'xAI' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'ollama', label: 'Ollama (local)' },
]

const selectClass = 'mt-1 w-full border border-border-default bg-surface-base px-3 py-2 text-sm font-normal text-text-primary focus:outline-none focus:ring-2 focus:ring-interactive'

function SaveRow({ pending, saved, error, onDismiss }: { pending: boolean; saved: boolean; error?: string; onDismiss: () => void }) {
  return (
    <div className="mt-4 space-y-3">
      {error && <ErrorBanner message={error} onDismiss={onDismiss} />}
      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-sm font-medium text-success">Cambios guardados</span>}
        <Button type="submit" disabled={pending}>{pending ? 'Guardando…' : 'Guardar cambios'}</Button>
      </div>
    </div>
  )
}

interface AiFormProps {
  settingKey: AiSettingKey
  title: string
  description: string
  stored?: { provider: AiProvider; model: string; hasKey: boolean }
}

function AiForm({ settingKey, title, description, stored }: AiFormProps) {
  const update = useUpdateSetting()
  const [provider, setProvider] = useState<AiProvider>(stored?.provider ?? 'openai')
  const [model, setModel] = useState(stored?.model ?? '')
  const [apiKey, setApiKey] = useState('')
  const needsKey = provider !== 'ollama'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    update.mutate(
      { key: settingKey, value: { provider, model: model.trim(), key: needsKey ? apiKey : '' } },
      { onSuccess: () => setApiKey('') },
    )
  }

  return (
    <Card className="bg-surface-raised p-6">
      <Heading>{title}</Heading>
      <p className="mt-1 text-sm text-text-secondary">{description}</p>

      <form onSubmit={handleSubmit} className="mt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Label htmlFor={`${settingKey}-provider`} className="w-full">
            Proveedor
            <select
              id={`${settingKey}-provider`}
              className={selectClass}
              value={provider}
              onChange={(e) => setProvider(e.target.value as AiProvider)}
            >
              {PROVIDERS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Label>
          <Label htmlFor={`${settingKey}-model`} className="w-full">
            Modelo
            <Input id={`${settingKey}-model`} className="mt-1 w-full" required value={model} onChange={(e) => setModel(e.target.value)} />
          </Label>
          {needsKey && (
            <Label htmlFor={`${settingKey}-key`} className="w-full sm:col-span-2">
              API key
              <Input
                id={`${settingKey}-key`}
                className="mt-1 w-full"
                type="password"
                autoComplete="off"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <span className="mt-1 text-xs font-normal text-text-secondary">
                {stored?.hasKey
                  ? 'Ya hay una key guardada. Por seguridad no se muestra: escríbela de nuevo para guardar cambios.'
                  : 'Todavía no hay ninguna key guardada.'}
              </span>
            </Label>
          )}
        </div>

        <SaveRow
          pending={update.isPending}
          saved={update.isSuccess}
          error={update.error?.message}
          onDismiss={() => update.reset()}
        />
      </form>
    </Card>
  )
}

function EmailForm({ enabled: storedEnabled }: { enabled: boolean }) {
  const update = useUpdateSetting()
  const [enabled, setEnabled] = useState(storedEnabled)

  return (
    <Card className="bg-surface-raised p-6">
      <Heading>Notificaciones por email</Heading>
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault()
          update.mutate({ key: 'EMAIL_NOTIFICATIONS', value: { enabled } })
        }}
      >
        <label className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-4 accent-interactive" />
          Enviar notificaciones por email
        </label>
        <SaveRow
          pending={update.isPending}
          saved={update.isSuccess}
          error={update.error?.message}
          onDismiss={() => update.reset()}
        />
      </form>
    </Card>
  )
}

function aiSetting(settings: StoredSetting[], key: AiSettingKey) {
  const setting = settings.find((s) => s.key === key)
  return setting && setting.key !== 'EMAIL_NOTIFICATIONS' ? setting.value : undefined
}

function emailEnabled(settings: StoredSetting[]) {
  const setting = settings.find((s) => s.key === 'EMAIL_NOTIFICATIONS')
  return setting?.key === 'EMAIL_NOTIFICATIONS' ? setting.value.enabled : false
}

export default function SettingsPage() {
  const settings = useSettings()

  return (
    <div className="max-w-3xl p-8">
      <PageTitle>Configuración</PageTitle>

      <div className="mt-6 flex items-start gap-2 bg-info-soft px-4 py-3 text-sm text-info">
        <IconInfoCircle size={16} className="mt-0.5 shrink-0" />
        <p>De momento estos ajustes solo se guardan. El parsing y el scoring siguen usando las variables de entorno del servidor.</p>
      </div>

      <div className="mt-6 space-y-4">
        {settings.isPending && <Skeleton height="14rem" className="w-full" />}

        {settings.isError && (
          <Card className="bg-surface-raised">
            <EmptyState icon={IconAlertCircle} title="No se pudo cargar la configuración" description={settings.error.message} />
          </Card>
        )}

        {settings.isSuccess && (
          <>
            <AiForm
              settingKey="AI_PARSING"
              title="IA para leer CVs"
              description="Extrae experiencia, skills y contacto de cada CV recibido."
              stored={aiSetting(settings.data, 'AI_PARSING')}
            />
            <AiForm
              settingKey="AI_SCORING"
              title="IA para puntuar candidatos"
              description="Compara cada candidato con los requisitos de la oferta."
              stored={aiSetting(settings.data, 'AI_SCORING')}
            />
            <EmailForm enabled={emailEnabled(settings.data)} />
          </>
        )}
      </div>
    </div>
  )
}
