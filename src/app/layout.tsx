import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Inter, DM_Mono } from 'next/font/google'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  weight: ['500', '600', '700', '800'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500'],
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'QR Studio — Чакан QR Код Генератор',
  description: 'Шилтемеңизди берип, керемет QR код жасаңыз. Дизайнды өзүңүз жөндөңүз.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ky" className={`${plusJakarta.variable} ${inter.variable} ${dmMono.variable}`}>
      <body className="bg-bg text-dark font-body antialiased">
        {children}
      </body>
    </html>
  )
}
