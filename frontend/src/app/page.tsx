import { IconCheck, IconAlertTriangle } from '@tabler/icons-react'
import { Display, Heading, Body, Lead } from '@/components/primitives/Typography'
import Button from '@/components/primitives/Button'
import SiteHeader from '@/components/layouts/SiteHeader'
import SiteFooter from '@/components/layouts/SiteFooter'
import { FEATURECARDS } from '@/constants/FeatureCards'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl px-6">
        <section className="grid items-center gap-12 py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-20">
          <div>
            <Display>Contrata mejor, sin fricción</Display>
            <Lead className="mt-6">
              Publica ofertas, recibe CVs y obtén candidatos evaluados
              automáticamente. Tú decides; la IA hace el trabajo pesado.
            </Lead>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/offers" className="px-6">Ver ofertas abiertas</Button>
              <Button variant="secondary" href="/backoffice/login">Entrar al backoffice</Button>
            </div>
          </div>

          <CandidateCard />
        </section>

        <ul className="divide-y divide-border-subtle border-y border-border-subtle mb-16">
          {FEATURECARDS.map((feature) => (
            <li key={feature.title} className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-5 gap-y-3 py-6 sm:grid-cols-[24px_minmax(0,3fr)_minmax(0,5fr)]">
              <feature.icon size={24} className="shrink-0 text-text-primary" />
              <Heading className="text-base">{feature.title}</Heading>
              <Body className="col-start-2 text-sm leading-6 sm:col-start-3">{feature.description}</Body>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}

/* Mock decorativo + comunicativo: una candidatura evaluada por la IA. */
function CandidateCard() {
  return (
    <article className="border border-border-subtle bg-surface-raised p-6">
      <p className="mb-5 border-b border-border-subtle pb-3 text-sm text-text-secondary">Ejemplo de candidatura</p>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-text-primary">Marina Calvo</h2>
          <p className="text-sm text-text-secondary">Backend Engineer</p>
          <p className="mt-2 text-xs font-medium text-interactive">En screening</p>
        </div>
        <div className="text-right">
          <div className="font-sans text-5xl font-semibold tracking-tight leading-none text-text-primary">87</div>
          <p className="text-xs text-text-secondary">sobre 100</p>
        </div>
      </div>

      <div className="mt-5 h-1.5 bg-surface-overlay">
        <div className="h-full w-[87%] bg-interactive" />
      </div>

      <ul className="mt-5 flex flex-col gap-2 text-sm text-text-primary">
        <li className="flex items-center gap-2"><IconCheck size={16} className="shrink-0 text-success" />5 años de Node</li>
        <li className="flex items-center gap-2"><IconCheck size={16} className="shrink-0 text-success" />DDD y arquitectura hexagonal</li>
        <li className="flex items-center gap-2"><IconAlertTriangle size={16} className="shrink-0 text-warning" />Sin experiencia en Kubernetes</li>
      </ul>
    </article>
  )
}
