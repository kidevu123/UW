import './globals.css'
import type { Metadata } from 'next'
import { ThemeProvider } from '@/components/theme-provider'
import { MusicToggle } from '@/components/music-toggle'

export const metadata: Metadata = {
  title: 'Intimacy Two',
  description: 'Private two-user intimacy app',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-blush text-zinc-900">
        <ThemeProvider>
          <div className="max-w-md mx-auto p-4">
            <header className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold">Intimacy</h1>
              <MusicToggle />
            </header>
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
