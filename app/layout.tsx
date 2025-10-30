import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { AuthProvider } from "@/contexts/auth-context"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PVPAI - Multi-Market Investment Platform",
  description: "Advanced AI-powered trading platform for crypto, stocks, and alternative investments",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-white text-white antialiased`}>
        <AuthProvider>
          <Navigation />
          {children}
          <Toaster theme="dark" />
        </AuthProvider>
      </body>
    </html>
  )
}
