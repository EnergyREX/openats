'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconChevronRight, IconPlus } from '@tabler/icons-react'
import Popover from '../primitives/Popover'
import Button from '../primitives/Button'

const UUID_PATTERN = /^[0-9a-f-]{36}$/i

/** Etiquetas legibles por segmento de ruta. Fallback: capitaliza el slug. */
const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  offers: 'Ofertas',
  candidates: 'Candidatos',
  new: 'Nueva oferta',
  roles: 'Roles',
  profile: 'Mi perfil',
  settings: 'Configuración',
}

function labelFor(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment]
  return UUID_PATTERN.test(segment) ? 'Detalle' : segment.charAt(0).toUpperCase() + segment.slice(1)
}

const HorizontalBar = () => {
  const pathname = usePathname()

  // '/backoffice/offers/new' -> ['backoffice', 'offers', 'new']
  const segments = pathname.split('/').filter(Boolean)
  // El prefijo 'backoffice' es chrome, no se muestra como crumb.
  const start = segments[0] === 'backoffice' ? 1 : 0

  const crumbs = segments.slice(start).map((segment, i) => {
    const absoluteIdx = start + i
    return {
      label: labelFor(segment),
      href: '/' + segments.slice(0, absoluteIdx + 1).join('/'),
      isLast: absoluteIdx === segments.length - 1,
    }
  })

  // La sección de ofertas ya expone su propio CTA de "Nueva oferta".
  const hideQuickAction = pathname.startsWith('/backoffice/offers')

  return (
    <nav className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border-subtle bg-surface-base/80 px-8 py-3 backdrop-blur">
      {/* Breadcrumb */}
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((crumb) => (
          <li key={crumb.href} className="flex min-w-0 items-center gap-1.5">
            {crumb.isLast ? (
              <span className="truncate font-medium text-text-primary">{crumb.label}</span>
            ) : (
              <>
                <Link
                  href={crumb.href}
                  className="truncate text-text-muted transition-colors hover:text-text-primary"
                >
                  {crumb.label}
                </Link>
                <IconChevronRight size={14} className="shrink-0 text-text-muted" />
              </>
            )}
          </li>
        ))}
      </ol>

      {/* Acciones */}
      <div className="flex shrink-0 items-center gap-2">
        {!hideQuickAction && (
          <Button href="/backoffice/offers/new">
            <IconPlus size={16} />
            Nueva oferta
          </Button>
        )}
        <Popover />
      </div>
    </nav>
  )
}

export default HorizontalBar
