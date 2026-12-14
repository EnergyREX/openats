'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconArrowLeft, IconX } from '@tabler/icons-react'
import { useCreateOffer } from '@/api/queries'
import ErrorBanner from '@/components/composed/ErrorBanner'
import Button from '@/components/primitives/Button'
import Card from '@/components/primitives/Card'
import Input from '@/components/primitives/Input'
import Label from '@/components/primitives/Label'
import { PageTitle } from '@/components/primitives/Typography'

const EMPTY_FORM = {
  title: '',
  body: '',
  companyName: '',
  companyIndustry: '',
  companySize: '',
  companyWebsite: '',
  city: '',
  country: '',
  modality: 'onsite',
  salaryMin: '',
  salaryMax: '',
  currency: 'EUR',
  period: 'year',
  equity: false,
  contactEmail: '',
  contactPhone: '',
}

type TextField = Exclude<keyof typeof EMPTY_FORM, 'equity'>

const fieldClass = 'mt-1 w-full border border-border-default bg-surface-base px-3 py-2 text-sm font-normal text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-interactive'

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <Label className="w-full">
      <span className="flex items-center gap-1">
        {label}
        {required && <span className="text-emissive">*</span>}
      </span>
      {children}
    </Label>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="bg-surface-raised p-6">
      <h2 className="mb-4 text-base font-bold text-text-primary">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  )
}

export default function NewOfferPage() {
  const router = useRouter()
  const createOffer = useCreateOffer()
  const [form, setForm] = useState(EMPTY_FORM)
  const [requirements, setRequirements] = useState<string[]>([])
  const [requirementInput, setRequirementInput] = useState('')

  const bind = (field: TextField) => ({
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value })),
  })

  const addRequirement = () => {
    const value = requirementInput.trim()
    if (value && !requirements.includes(value)) setRequirements((prev) => [...prev, value])
    setRequirementInput('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createOffer.mutate(
      {
        title: form.title.trim(),
        body: form.body.trim(),
        company: {
          name: form.companyName.trim(),
          industry: form.companyIndustry.trim(),
          size: form.companySize.trim(),
          website: form.companyWebsite.trim(),
        },
        location: { city: form.city.trim(), country: form.country.trim(), modality: form.modality },
        salary: {
          min: Number(form.salaryMin) || 0,
          max: Number(form.salaryMax) || 0,
          currency: form.currency,
          period: form.period,
          equity: form.equity,
        },
        contactDetails: {
          email: form.contactEmail.trim() || undefined,
          phoneNumber: form.contactPhone.trim() || undefined,
        },
        requirements,
      },
      { onSuccess: () => router.push('/backoffice/offers') },
    )
  }

  return (
    <div className="max-w-4xl p-8">
      <Link
        href="/backoffice/offers"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
      >
        <IconArrowLeft size={15} />
        Volver a ofertas
      </Link>

      <PageTitle>Nueva oferta</PageTitle>
      <p className="mt-2 text-text-secondary">Se guarda como borrador. La publicas después desde el listado de ofertas.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Section title="Oferta">
          <div className="sm:col-span-2">
            <Field label="Título" required><Input className="mt-1 w-full" required {...bind('title')} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Descripción" required>
              <textarea rows={8} className={fieldClass} required {...bind('body')} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Requisitos">
              <div className="mt-1 flex w-full gap-2">
                <Input
                  className="w-full"
                  placeholder="Escribe un requisito y pulsa Enter"
                  value={requirementInput}
                  onChange={(e) => setRequirementInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addRequirement()
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addRequirement}>Añadir</Button>
              </div>
            </Field>
            {requirements.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {requirements.map((req) => (
                  <li key={req} className="inline-flex items-center gap-1.5 bg-surface-overlay px-2.5 py-1 text-sm text-text-primary">
                    {req}
                    <button
                      type="button"
                      aria-label={`Quitar ${req}`}
                      onClick={() => setRequirements((prev) => prev.filter((r) => r !== req))}
                      className="text-text-muted hover:text-text-primary"
                    >
                      <IconX size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>

        <Section title="Empresa">
          <Field label="Nombre" required><Input className="mt-1 w-full" required {...bind('companyName')} /></Field>
          <Field label="Sector"><Input className="mt-1 w-full" {...bind('companyIndustry')} /></Field>
          <Field label="Tamaño"><Input className="mt-1 w-full" placeholder="11-50" {...bind('companySize')} /></Field>
          <Field label="Web"><Input className="mt-1 w-full" type="url" placeholder="https://" {...bind('companyWebsite')} /></Field>
        </Section>

        <Section title="Ubicación">
          <Field label="Ciudad" required><Input className="mt-1 w-full" required {...bind('city')} /></Field>
          <Field label="País"><Input className="mt-1 w-full" {...bind('country')} /></Field>
          <Field label="Modalidad">
            <select className={fieldClass} {...bind('modality')}>
              <option value="onsite">Presencial</option>
              <option value="hybrid">Híbrido</option>
              <option value="remote">Remoto</option>
            </select>
          </Field>
        </Section>

        <Section title="Salario">
          <Field label="Mínimo"><Input className="mt-1 w-full" type="number" min="0" {...bind('salaryMin')} /></Field>
          <Field label="Máximo"><Input className="mt-1 w-full" type="number" min="0" {...bind('salaryMax')} /></Field>
          <Field label="Moneda">
            <select className={fieldClass} {...bind('currency')}>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
            </select>
          </Field>
          <Field label="Periodo">
            <select className={fieldClass} {...bind('period')}>
              <option value="year">Anual</option>
              <option value="month">Mensual</option>
              <option value="hour">Por hora</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-text-primary sm:col-span-2">
            <input
              type="checkbox"
              checked={form.equity}
              onChange={(e) => setForm((prev) => ({ ...prev, equity: e.target.checked }))}
              className="size-4 accent-interactive"
            />
            Incluye equity
          </label>
        </Section>

        <Section title="Contacto">
          <Field label="Email"><Input className="mt-1 w-full" type="email" {...bind('contactEmail')} /></Field>
          <Field label="Teléfono"><Input className="mt-1 w-full" {...bind('contactPhone')} /></Field>
        </Section>

        {createOffer.isError && <ErrorBanner message={createOffer.error.message} onDismiss={() => createOffer.reset()} />}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.push('/backoffice/offers')}>Cancelar</Button>
          <Button type="submit" disabled={createOffer.isPending}>
            {createOffer.isPending ? 'Guardando…' : 'Guardar borrador'}
          </Button>
        </div>
      </form>
    </div>
  )
}
