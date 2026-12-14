export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border-subtle">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm text-text-secondary">
        <p>OpenATS es open source.</p>
        <div className="flex gap-6">
          <a href="https://github.com/EnergyREX/openats" className="transition-colors hover:text-interactive">Código en GitHub</a>
          <a href="https://energyrex.dev" className="transition-colors hover:text-interactive">Sobre el autor</a>
        </div>
      </div>
    </footer>
  )
}
