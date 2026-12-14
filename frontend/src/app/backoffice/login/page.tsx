'use client'

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Button from "@/components/primitives/Button"
import Input from "@/components/primitives/Input"
import Label from "@/components/primitives/Label"
import { Body, Heading, PageTitle } from "@/components/primitives/Typography"
import { login } from "@/api/auth/login"

const LoginPage = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) return

    setLoading(true)
    setError(null)

    const result = await login({ email: email.trim(), password })

    if (!result.ok) {
      setError(result.error)
      setLoading(false)
      return
    }

    router.push('/backoffice/dashboard')
  }

  return (
    <main className="grid flex-1 lg:grid-cols-2">
      {/* Panel de marca */}
      <aside className="hidden flex-col justify-between border-r border-border-subtle bg-surface-raised p-10 lg:flex">
        <Link href="/" className="font-sans text-2xl font-bold tracking-tight leading-none text-text-primary">OpenATS</Link>

        <div className="max-w-xl">
          <PageTitle>Contrata mejor, sin fricción</PageTitle>
          <Body className="mt-5">
            Candidatos evaluados automáticamente, pipeline bajo control, datos en
            tu propia infraestructura.
          </Body>
        </div>
      </aside>

      {/* Panel de formulario */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 block font-sans text-2xl font-bold tracking-tight leading-none text-text-primary lg:hidden">OpenATS</Link>

          <Heading className="text-2xl">Bienvenido de nuevo</Heading>
          <Body className="mt-1 text-sm">
            Introduce tus credenciales para continuar.
          </Body>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label>Email
                <Input
                  className='font-normal w-full mt-1.5'
                  type='email'
                  placeholder='example@example.com'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Label>
            </div>

            <div>
              <Label>Password
                <Input
                  className='font-normal w-full mt-1.5'
                  type='password'
                  placeholder='••••••••••'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Label>
            </div>

            {error && (
              <p className="text-emissive text-sm font-sans">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>

          <p className="mt-6 text-sm text-text-muted font-sans">
            ¿Has olvidado tu contraseña?{' '}
            <span className="text-interactive hover:underline cursor-pointer">Recupérala aquí</span>
          </p>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
