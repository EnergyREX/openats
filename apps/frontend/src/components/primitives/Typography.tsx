import React, { ReactNode } from 'react'

// Escala tipográfica Swiss: una familia, pesos claros y alineación a la retícula.

interface DisplayProps extends React.ComponentPropsWithoutRef<'h1'> {
  children: ReactNode
}

export const Display = ({ children, className, ...props }: DisplayProps) => (
  <h1
    className={`font-sans max-w-[18ch] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.05] text-balance text-text-primary ${className ?? ''}`}
    {...props}
  >
    {children}
  </h1>
)

export const PageTitle = ({ children, className, ...props }: DisplayProps) => (
  <h1
    className={`font-sans text-3xl sm:text-4xl font-semibold tracking-[-0.025em] leading-[1.1] text-balance text-text-primary ${className ?? ''}`}
    {...props}
  >
    {children}
  </h1>
)

interface HeadingProps extends React.ComponentPropsWithoutRef<'h2'> {
  children: ReactNode
}

export const Heading = ({ children, className, ...props }: HeadingProps) => (
  <h2
    className={`font-sans text-xl font-bold leading-snug tracking-tight text-text-primary ${className ?? ''}`}
    {...props}
  >
    {children}
  </h2>
)

interface LeadProps extends React.ComponentPropsWithoutRef<'p'> {
  children: ReactNode
}

export const Lead = ({ children, className, ...props }: LeadProps) => (
  <p
    className={`font-sans max-w-2xl text-lg sm:text-xl leading-relaxed text-text-secondary text-pretty ${className ?? ''}`}
    {...props}
  >
    {children}
  </p>
)

interface BodyProps extends React.ComponentPropsWithoutRef<'p'> {
  children: ReactNode
}

export const Body = ({ children, className, ...props }: BodyProps) => (
  <p
    className={`font-sans text-base text-text-secondary leading-7 text-pretty ${className ?? ''}`}
    {...props}
  >
    {children}
  </p>
)

interface CodeProps extends React.ComponentPropsWithoutRef<'code'> {
  children: ReactNode
}

export const CodeSM = ({ children, className, ...props }: CodeProps) => (
  <code
    className={`font-mono text-xs bg-surface-overlay text-text-primary px-1.5 py-0.5 rounded ${className ?? ''}`}
    {...props}
  >
    {children}
  </code>
)
