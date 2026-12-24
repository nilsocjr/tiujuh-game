'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { setBgmRouteEnabled, startBgm, syncBgmState } from '@/lib/bgm'
import { isSoundMuted, subscribeSoundMuted } from '@/lib/sfx'

/**
 * Controlador global da música natalina de fundo.
 * Inicia automaticamente na primeira interação do usuário (política de autoplay dos celulares),
 * pausa em /qrcodes (página de impressão) e acompanha visibilidade da aba / botão de mute.
 */
export function BgmController() {
  const pathname = usePathname()

  useEffect(() => {
    setBgmRouteEnabled(pathname !== '/qrcodes')
  }, [pathname])

  useEffect(() => {
    const onFirstGesture = () => {
      if (!isSoundMuted()) {
        startBgm()
      }
    }

    const onVisibilityChange = () => {
      syncBgmState()
    }

    const unsubscribeMute = subscribeSoundMuted(() => {
      syncBgmState()
    })

    window.addEventListener('pointerdown', onFirstGesture, { passive: true })
    window.addEventListener('keydown', onFirstGesture, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      unsubscribeMute()
    }
  }, [])

  return null
}
