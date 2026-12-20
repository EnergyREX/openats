'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  IconLayoutDashboard, IconBriefcase, IconUsers, IconShieldCheck,
  IconChevronLeft, IconChevronRight,
  IconLogout, IconSettings,
} from '@tabler/icons-react'
import Divider from '../primitives/Divider'
import ThemeToggle from '../composed/ThemeToggle'
import { logout } from '@/api/auth/logout'
import { useLocalStorageItem } from '@/hooks/useLocalStorage'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  disabled?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { href: '/backoffice/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
  { href: '/backoffice/offers', label: 'Ofertas', icon: IconBriefcase },
  { href: '/backoffice/candidates', label: 'Candidatos', icon: IconUsers },
  { href: '/backoffice/roles', label: 'Roles', icon: IconShieldCheck },
]

function getInitials(email: string | null): string {
  if (!email) return 'U'
  return email[0].toUpperCase()
}

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const [collapsedRaw, setCollapsedRaw] = useLocalStorageItem('sidebar_collapsed')
  const [userEmail] = useLocalStorageItem('user_email')

  const collapsed = collapsedRaw === 'true'

  const toggleCollapsed = () => setCollapsedRaw(String(!collapsed))

  const handleLogout = async () => {
    await logout()
    router.push('/backoffice/login')
  }

  const iconBtn = `flex items-center rounded-md py-2 transition-colors text-text-secondary hover:bg-surface-overlay hover:text-text-primary ${collapsed ? 'justify-center px-2 w-full' : 'gap-3 px-3 w-full'}`

  return (
    <aside
      className={`${collapsed ? 'w-14' : 'w-60'} transition-[width] duration-150 ease-out sticky top-0 self-start h-dvh bg-surface-raised border-r border-border-subtle flex flex-col shrink-0 overflow-hidden`}
    >
      {/* Header */}
      <div className="h-16 flex items-center border-border-subtle px-3 gap-2 shrink-0">
        {!collapsed && (
          <span className="font-sans text-2xl font-bold tracking-tight leading-none text-text-primary flex-1 whitespace-nowrap">
            OpenATS
          </span>
        )}
        {collapsed && <div className="flex-1" />}
        <button
          onClick={toggleCollapsed}
          title={collapsed ? 'Expandir sidebar' : 'Contraer sidebar'}
          className="p-1.5 rounded-md text-text-muted hover:bg-surface-overlay hover:text-text-primary transition-colors shrink-0"
        >
          {collapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
        </button>
      </div>

        <Divider orientation='horizontal' className='align-middle w-[80%]' />

      {/* Nav */}
      <nav className="min-h-0 flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

          if (item.disabled) {
            return (
              <div
                key={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center rounded-md py-2 text-sm text-text-muted cursor-not-allowed opacity-40 ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'}`}
              >
                <Icon size={18} />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </div>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`relative flex items-center rounded-md py-2 text-sm transition-colors ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'} ${
                isActive
                  ? 'bg-interactive/15 text-interactive font-semibold'
                  : 'text-text-secondary hover:bg-surface-overlay hover:text-text-primary'
              }`}
            >
              <Icon size={18} />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border-subtle px-2 py-3 space-y-1 shrink-0">
        <ThemeToggle showLabel={!collapsed} className={`${iconBtn} text-sm`} />

        {/* Configuración */}
        <Link
          href="/backoffice/settings"
          title={collapsed ? 'Configuración' : undefined}
          className={`${iconBtn} text-sm`}
        >
          <IconSettings size={18} className="shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">Configuración</span>}
        </Link>

        {/* User row */}
        <div className={`flex items-center pt-2 mt-1 border-t border-border-subtle ${collapsed ? 'flex-col gap-2' : 'gap-2 px-1'}`}>
          {/* Avatar */}
          <div className="w-8 h-8 bg-interactive flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-text-inverse">
              {getInitials(userEmail)}
            </span>
          </div>

          {!collapsed && (
            <>
              <Link
                href="/backoffice/profile"
                className="text-xs text-text-secondary flex-1 truncate min-w-0 hover:text-text-primary transition-colors"
              >
                {userEmail ?? 'Mi perfil'}
              </Link>
              <button
                onClick={handleLogout}
                title="Cerrar sesión"
                className="p-1.5 rounded-md text-text-muted hover:text-emissive hover:bg-surface-overlay transition-colors shrink-0"
              >
                <IconLogout size={15} />
              </button>
            </>
          )}

          {collapsed && (
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-1.5 rounded-md text-text-muted hover:text-emissive hover:bg-surface-overlay transition-colors"
            >
              <IconLogout size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
