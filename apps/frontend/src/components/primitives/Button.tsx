import React, { ReactNode } from 'react'
import Link from 'next/link'
import { Button as BB } from '@base-ui/react/button';

type Variant = 'primary' | 'secondary' | 'ghost' | 'emissive'

interface props extends React.ComponentPropsWithoutRef<'button'> {
    children: ReactNode
    variant?: Variant
    // Renders the button as an internal link instead of a <button>.
    href?: string
}

const base = `group hover:cursor-pointer inline-flex items-center justify-center gap-2 min-h-10 px-4 py-2 m-0
    text-sm font-semibold select-none
    transition-[background-color,border-color,color] duration-150
    focus-visible:outline-2 focus-visible:outline-interactive focus-visible:outline-offset-2
    data-disabled:opacity-50 data-disabled:cursor-not-allowed`

const variants: Record<Variant, string> = {
  primary: `border border-interactive bg-interactive text-text-inverse
    hover:bg-interactive-hover hover:border-interactive-hover`,
  emissive: `border border-emissive bg-emissive text-text-inverse
    hover:bg-emissive-glow hover:border-emissive-glow`,
  secondary: `border border-border-default bg-transparent text-text-primary
    hover:bg-surface-overlay hover:border-text-primary`,
  ghost: `border border-transparent bg-transparent text-text-secondary
    hover:bg-surface-overlay hover:text-text-primary`,
}

const Button = ({ children, className, variant = 'primary', href, ...props }: props) => {
  const classes = `${base} ${variants[variant]} ${className ?? ''}`

  if (href) {
    return (
      <BB nativeButton={false} render={<Link href={href} />} className={classes}>
        {children}
      </BB>
    )
  }

  return (
    <BB className={classes} {...props}>
      {children}
    </BB>
  )
}

export default Button
