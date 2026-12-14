import Link from 'next/link'
import ThemeToggle from '@/components/composed/ThemeToggle'
import { NAV_LINKS } from '@/constants/Nav'

export default function SiteHeader() {
  return (
    <header className="border-b border-border-subtle">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-6">
        <Link href="/" className="font-sans text-2xl font-bold tracking-tight leading-none text-text-primary">
          OpenATS
        </Link>
        <nav className="flex items-center gap-3 text-sm font-medium sm:gap-6" aria-label="Principal">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="text-text-primary transition-colors hover:text-interactive">
              {label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
