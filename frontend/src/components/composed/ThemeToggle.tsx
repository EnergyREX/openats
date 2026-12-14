'use client'

import { useSyncExternalStore } from 'react'
import { IconMoon, IconSun } from '@tabler/icons-react'

type Theme = 'dark' | 'light'

const STORAGE_KEY = 'theme'

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  window.localStorage.setItem(STORAGE_KEY, theme)
}

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function getTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
}

interface ThemeToggleProps {
  // Muestra el nombre de la acción junto al icono, para la barra lateral desplegada.
  showLabel?: boolean
  className?: string
}

export default function ThemeToggle({ showLabel = false, className }: ThemeToggleProps) {
  // En el servidor no hay tema que leer: el script de <head> lo decide antes de pintar.
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => null)
  const label = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
  const Icon = theme === 'light' ? IconMoon : IconSun

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => applyTheme(getTheme() === 'light' ? 'dark' : 'light')}
      className={className ?? 'flex size-9 shrink-0 items-center justify-center text-text-secondary transition hover:bg-surface-overlay hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive'}
    >
      <span className={`flex items-center gap-3 ${theme === null ? 'invisible' : ''}`}>
        <Icon size={18} className="shrink-0" />
        {showLabel && <span className="whitespace-nowrap">{theme === 'light' ? 'Modo oscuro' : 'Modo claro'}</span>}
      </span>
    </button>
  )
}
