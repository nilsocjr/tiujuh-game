'use client'

import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { TIA_FABS_PROFILE, TIU_JUH_PROFILE } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import { playClick, playError, playVictory } from '@/lib/sfx'
import { completeStage, usePlayerProgress } from '@/lib/storage'

interface Stage4MimicProps {
  player: PlayerConfig
  onComplete: () => void
  onBackToMap: () => void
}

export function Stage4Mimic({
  player,
  onComplete,
  onBackToMap,
}: Stage4MimicProps) {
  const progress = usePlayerProgress(player.id)
  const challenge = player.stage4Mimic

  const [passedToFabs, setPassedToFabs] = useState(false)
  const [showFailMessage, setShowFailMessage] = useState(false)
  const [approved, setApproved] = useState(progress.completedStages.includes(4))
  const failTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (failTimeoutRef.current !== null) {
        window.clearTimeout(failTimeoutRef.current)
      }
    }
  }, [])

  const clearFailTimeout = () => {
    if (failTimeoutRef.current !== null) {
      window.clearTimeout(failTimeoutRef.current)
      failTimeoutRef.current = null
    }
  }

  const handlePassToFabs = () => {
    playClick()
    clearFailTimeout()
    setShowFailMessage(false)
    setPassedToFabs(true)
  }

  const handleReject = () => {
    playError()
    clearFailTimeout()
    setShowFailMessage(true)
    failTimeoutRef.current = window.setTimeout(() => {
      setShowFailMessage(false)
      failTimeoutRef.current = null
    }, 5000)
  }

  const handleApprove = () => {
    clearFailTimeout()
    setShowFailMessage(false)
    playVictory()
    try {
      void confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ec4899', '#fbbf24', '#22c55e', '#fff8e7', '#ef4444'],
      })
    } catch {
      // Ignora erro caso confetti não rode em ambiente restrito
    }
    completeStage(player.id, 4)
    setApproved(true)
  }

  const handleReplay = () => {
    playClick()
    clearFailTimeout()
    setShowFailMessage(false)
    setPassedToFabs(false)
    setApproved(false)
  }

  return (
    <div className="space-y-5">
      <div className="pixel-panel space-y-4 p-5">
        <div className="border-b-4 border-slate-700 pb-3 text-center">
          <p className="font-pixel text-[10px] uppercase text-amber-300">
            Fase 4 • Missão Mundo Real
          </p>
          <h2 className="mt-1 font-pixel text-sm leading-snug text-[#fff8e7]">
            Agradar a Tia Fabs! 🤫🎭
          </h2>
        </div>

        {approved ? (
          <div className="space-y-4">
            <div className="pixel-panel-gold space-y-3 p-5 text-center">
              <div className="flex justify-center">
                <PixelAvatar
                  characterId={TIA_FABS_PROFILE.id}
                  size={84}
                  priority
                  className="border-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.5)]"
                />
              </div>
              <p className="font-pixel text-xs leading-relaxed text-emerald-300">
                🎉 APROVADO PELA TIA FABS! (10/10 ✨)
              </p>
              <p className="text-2xl leading-snug text-[#fff8e7]">
                Mandou muito bem na mímica, {player.displayName}! O Baú Final do
                Tiu Juh está liberado!
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playClick()
                onComplete()
              }}
              className="pixel-btn pixel-btn-green w-full"
            >
              Ir para o Baú Final 💰
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="block w-full text-center text-lg text-slate-400 underline underline-offset-4 hover:text-amber-300"
            >
              Refazer mímica só pela zoeira
            </button>
          </div>
        ) : !passedToFabs ? (
          <div className="space-y-4">
            {/* Caixa do Tiu Juh */}
            <div className="pixel-panel-dark flex items-start gap-3 p-3.5">
              <PixelAvatar characterId={TIU_JUH_PROFILE.id} size={60} />
              <div className="min-w-0 flex-1">
                <p className="font-pixel text-[10px] uppercase text-amber-300">
                  {TIU_JUH_PROFILE.displayName} diz:
                </p>
                <p className="mt-1 text-xl leading-snug text-amber-100">
                  “Chegou a hora de agradar a patroa da rodada! Vá até a Tia
                  Fabs agora mesmo. Se a tia não aprovar, uma bera gelada irá
                  ter que buscar! 😂🍺”
                </p>
              </div>
            </div>

            {/* Mímica Obrigatória */}
            <div className="pixel-panel-gold space-y-2 border-dashed p-4 text-center">
              <p className="font-pixel text-[9px] uppercase tracking-widest text-amber-300">
                🎭 Mímica Obrigatória
              </p>
              <h3 className="font-pixel text-xs leading-relaxed text-[#fff8e7]">
                {challenge.title}
              </h3>
              <p className="text-2xl leading-snug text-amber-100">
                “{challenge.action}”
              </p>
              <p className="pt-1 text-lg italic text-amber-300/90">
                {challenge.hint}
              </p>
            </div>

            {/* Instrução de passagem */}
            <div className="border-4 border-emerald-500/70 bg-emerald-950/50 p-3 text-center">
              <p className="font-pixel text-[10px] uppercase text-emerald-300">
                Pronto para apresentar?
              </p>
              <p className="mt-1 text-xl leading-snug text-emerald-100">
                Faça a mímica para a Tia Fabe e passe o celular para ela
                avaliar!
              </p>
            </div>

            <button
              type="button"
              onClick={handlePassToFabs}
              className="pixel-btn pixel-btn-green w-full"
            >
              ENTREGAR PARA TIA FABE 📲
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tela de Avaliação da Tia Fabs */}
            <div className="flex flex-col items-center gap-3 text-center">
              <PixelAvatar
                characterId={TIA_FABS_PROFILE.id}
                size={96}
                priority
                className="animate-pixel-bounce border-pink-400 shadow-[0_0_24px_rgba(236,72,153,0.55)]"
              />
              <div>
                <span className="inline-block border-2 border-pink-300 bg-pink-700 px-2.5 py-0.5 font-pixel text-[9px] uppercase text-[#fff8e7]">
                  Avaliação da Tia Fabe 👑
                </span>
                <p className="mt-2 text-2xl leading-snug text-pink-100">
                  E aí, Tia Fabs, gostou da mímica de{' '}
                  <strong className="text-amber-300">
                    {player.displayName}
                  </strong>
                  ?
                </p>
              </div>
            </div>

            {showFailMessage && (
              <div
                role="status"
                aria-live="polite"
                className="pixel-panel-festive p-3.5 text-center text-xl leading-snug text-rose-100"
              >
                🚨 REPROVADO! Faltou energia! Busque a bera gelada para a Tia ou
                mande refazer com gosto! 😂🍻
              </div>
            )}

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleApprove}
                className="pixel-btn pixel-btn-green w-full"
              >
                ✅ APROVADO! (MÍMICA 10/10 ✨)
              </button>

              <button
                type="button"
                onClick={handleReject}
                className="pixel-btn pixel-btn-red w-full text-[10px]"
              >
                ❌ REPROVAR! (VAI BUSCAR A BERA 🍺)
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick()
                  clearFailTimeout()
                  setShowFailMessage(false)
                  setPassedToFabs(false)
                }}
                className="block w-full pt-1 text-center text-lg text-slate-300 underline underline-offset-4 hover:text-amber-300"
              >
                ← Voltar para ver a mímica
              </button>
            </div>
          </div>
        )}
      </div>

      {!passedToFabs && !approved && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              playClick()
              onBackToMap()
            }}
            className="pixel-btn pixel-btn-slate text-[10px]"
          >
            ← Voltar ao Mapa
          </button>
        </div>
      )}
    </div>
  )
}
