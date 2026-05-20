import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Portfolio | Developer',
    template: '%s | Portfolio',
  },
  description: 'Full-stack developer portfolio showcasing projects, skills, and experience.',
  keywords: ['developer', 'portfolio', 'full-stack', 'nextjs', 'typescript'],
  authors: [{ name: 'Developer' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Developer Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0E1E3A',
              color: '#E8F4FF',
              border: '1px solid rgba(56,189,248,0.2)',
              borderRadius: '12px',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
            },
            success: {
              iconTheme: {
                primary: '#38BDF8',
                secondary: '#050B18',
              },
            },
            error: {
              iconTheme: {
                primary: '#F87171',
                secondary: '#050B18',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
