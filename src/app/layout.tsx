import type { Metadata, Viewport } from 'next'
import { Press_Start_2P, VT323 } from 'next/font/google'
import { GAME_TITLE } from '@/config/gameConfig'
import { BgmController } from '@/components/BgmController'
import { FlyingQuantumSleigh } from '@/components/FlyingQuantumSleigh'
import { Snowfall } from '@/components/Snowfall'
import './globals.css'

const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel-title',
  display: 'swap',
})

const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: GAME_TITLE,
  description:
    'Uma aventura RPG 16-bit de Natal feita pelo Tiu Juh para Biel, Gaby, Kalleo e Aimi!',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c192c',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${pressStart2P.variable} ${vt323.variable}`}
    >
      <body className="min-h-dvh bg-[#0c192c] text-[#fff8e7] font-retro antialiased overflow-x-hidden selection:bg-amber-400 selection:text-slate-950">
        <Snowfall />
        <FlyingQuantumSleigh />
        <BgmController />
        <div className="relative z-10 min-h-dvh">{children}</div>
      </body>
    </html>
  )
}
