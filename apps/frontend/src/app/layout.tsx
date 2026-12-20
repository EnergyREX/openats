import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import { hanken } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "OpenATS",
  description: "Open-source ATS powered by AI. Parse CVs, score candidates, and manage job postings - self-hostable and free.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${hanken.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");var l=t?t==="light":matchMedia("(prefers-color-scheme: light)").matches;document.documentElement.setAttribute("data-theme",l?"light":"dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-surface-base font-sans text-text-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
