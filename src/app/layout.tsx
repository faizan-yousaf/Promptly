import { ClerkProvider } from '@clerk/nextjs'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import { validateEnv } from '@/lib/env'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Promptly - AI Prompt Generator',
  description: 'Generate professional AI prompts with advanced reasoning and multilingual support.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Validate environment variables in production
  if (process.env.NODE_ENV === 'production' && !validateEnv()) {
    throw new Error('Missing required environment variables. Please check your configuration.');
  }

  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
    >
      <html lang="en">
        <body className={inter.className}>
          <div className="min-h-screen bg-black">
            {children}
          </div>
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  )
}
