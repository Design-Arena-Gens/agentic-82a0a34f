import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'n8n AI Workflow Architect',
  description: 'AI-powered assistant for creating and managing n8n workflows',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
