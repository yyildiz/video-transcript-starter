import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Video Transcript Starter',
  description: 'Paste a video or podcast link and get the transcript, from a Next.js app on Vercel.',
}

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <body className="min-h-dvh bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">{children}</body>
  </html>
)

export default RootLayout
