'use client'

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react'
import Image from 'next/image'
import confetti from 'canvas-confetti'
import { TIU_JUH_PROFILE, TIU_JUH_WHATSAPP } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import {
  useVoiceInput,
  VoiceMicButton,
  VoiceStatusHint,
} from '@/components/VoiceMicButton'
import { playClick, playError, playSuccess, playVictory } from '@/lib/sfx'
import {
  completeStage,
  savePlayerProgress,
  usePlayerProgress,
} from '@/lib/storage'

interface Stage5FinaleProps {
  player: PlayerConfig
  onBackToMap: () => void
}

const DIALOGUE_TEXT = 'Se aqui chegaste, teu presente ganhaste!'

type ClientPlatform = 'android' | 'android-webview' | 'ios' | 'desktop'

function subscribeNoop(): () => void {
  return () => {}
}

function getServerPlatform(): ClientPlatform {
  return 'desktop'
}

function getClientPlatform(): ClientPlatform {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) {
    return /; wv\)/i.test(ua) ? 'android-webview' : 'android'
  }
  if (
    /iPad|iPhone|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  ) {
    return 'ios'
  }
  return 'desktop'
}

function PixelChestClosedSvg() {
  return (
    <svg
      width={128}
      height={108}
      viewBox="0 0 16 14"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="mx-auto block"
    >
      {/* Tampa */}
      <rect x="2" y="2" width="12" height="5" fill="#92400e" />
      <rect x="1" y="3" width="14" height="4" fill="#b45309" />
      <rect x="1" y="2" width="14" height="1" fill="#facc15" />
      <rect x="3" y="2" width="2" height="5" fill="#facc15" />
      <rect x="11" y="2" width="2" height="5" fill="#facc15" />
      {/* Faixa central e cadeado */}
      <rect x="1" y="6" width="14" height="2" fill="#f59e0b" />
      <rect x="6" y="6" width="4" height="4" fill="#fde047" />
      <rect x="7" y="7" width="2" height="2" fill="#78350f" />
      {/* Base */}
      <rect x="2" y="8" width="12" height="5" fill="#78350f" />
      <rect x="3" y="8" width="2" height="5" fill="#d97706" />
      <rect x="11" y="8" width="2" height="5" fill="#d97706" />
      <rect x="1" y="12" width="14" height="1" fill="#facc15" />
    </svg>
  )
}

export function Stage5Finale({ player, onBackToMap }: Stage5FinaleProps) {
  const progress = usePlayerProgress(player.id)
  const hasSavedPix = progress.pixKey.trim().length > 0
  const waterApproved =
    progress.stage5WaterApproved ||
    progress.completedStages.includes(5) ||
    hasSavedPix

  const [passedToTiuJuh, setPassedToTiuJuh] = useState(false)
  const [showWaterFail, setShowWaterFail] = useState(false)
  const waterFailTimeoutRef = useRef<number | null>(null)

  const [chestOpened, setChestOpened] = useState(
    progress.completedStages.includes(5) || hasSavedPix
  )
  const [typedLength, setTypedLength] = useState(
    progress.completedStages.includes(5) || hasSavedPix
      ? DIALOGUE_TEXT.length
      : 0
  )
  const [pixInput, setPixInput] = useState(progress.pixKey)
  const [pixError, setPixError] = useState<string | null>(null)
  const [showReceipt, setShowReceipt] = useState(hasSavedPix)

  const pixVoice = useVoiceInput({
    mode: 'pix',
    onTranscript: (text) => {
      setPixInput(text)
      setPixError(null)
    },
  })

  useEffect(() => {
    return () => {
      if (waterFailTimeoutRef.current !== null) {
        window.clearTimeout(waterFailTimeoutRef.current)
      }
    }
  }, [])

  const clearWaterFailTimeout = () => {
    if (waterFailTimeoutRef.current !== null) {
      window.clearTimeout(waterFailTimeoutRef.current)
      waterFailTimeoutRef.current = null
    }
  }

  const handleWaterApprove = () => {
    clearWaterFailTimeout()
    setShowWaterFail(false)
    playSuccess()
    savePlayerProgress(player.id, (prev) => ({
      ...prev,
      stage5WaterApproved: true,
    }))
  }

  const handleWaterReject = () => {
    playError()
    clearWaterFailTimeout()
    setShowWaterFail(true)
    waterFailTimeoutRef.current = window.setTimeout(() => {
      setShowWaterFail(false)
      waterFailTimeoutRef.current = null
    }, 5000)
  }

  useEffect(() => {
    if (!chestOpened || typedLength >= DIALOGUE_TEXT.length) return

    const timer = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev + 1 >= DIALOGUE_TEXT.length) {
          window.clearInterval(timer)
          return DIALOGUE_TEXT.length
        }
        return prev + 1
      })
    }, 45)

    return () => window.clearInterval(timer)
  }, [chestOpened, typedLength])

  const fireConfetti = () => {
    try {
      void confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#ef4444', '#22c55e', '#fff8e7', '#38bdf8'],
      })
    } catch {
      // Caso canvas-confetti não carregue em algum ambiente restrito
    }
  }

  const handleOpenChest = () => {
    playVictory()
    fireConfetti()
    setChestOpened(true)
    setTypedLength(0)
  }

  const handlePixSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = pixInput.trim()

    if (!trimmed) {
      playError()
      setPixError('Digita sua chave Pix aí pra gente mandar o presente 😂')
      return
    }

    playSuccess()
    fireConfetti()
    setPixError(null)
    savePlayerProgress(player.id, (prev) => ({
      ...prev,
      pixKey: trimmed,
    }))
    completeStage(player.id, 5)
    setShowReceipt(true)
  }

  const platform = useSyncExternalStore(
    subscribeNoop,
    getClientPlatform,
    getServerPlatform
  )
  const finalPixKey = progress.pixKey.trim() || pixInput.trim()
  const cleanWhatsappPhone = TIU_JUH_WHATSAPP.replace(/\D/g, '')
  const whatsappText = encodeURIComponent(
    `Fala Tiu Juh! Zerei a Caça ao Tesouro de Natal! 🎄🏆 Minha chave Pix é: ${finalPixKey} 😂`
  )
  const whatsappWebUrl = `https://wa.me/${cleanWhatsappPhone}?text=${whatsappText}`
  const whatsappNativeUrl = `whatsapp://send?phone=${cleanWhatsappPhone}&text=${whatsappText}`
  const whatsappAndroidIntentUrl = `intent://send?phone=${cleanWhatsappPhone}&text=${whatsappText}#Intent;scheme=whatsapp;S.browser_fallback_url=${encodeURIComponent(whatsappWebUrl)};end`
  const whatsappHref =
    platform === 'android'
      ? whatsappAndroidIntentUrl
      : platform === 'ios' || platform === 'android-webview'
        ? whatsappNativeUrl
        : whatsappWebUrl

  return (
    <div className="space-y-5">
      {!waterApproved ? (
        <div className="pixel-panel-gold space-y-4 p-5">
          <div className="border-b-4 border-amber-500/60 pb-3 text-center">
            <p className="font-pixel text-[10px] uppercase text-amber-300">
              Fase 5 • Último Enigma do Baú 🔒💧
            </p>
            <h2 className="mt-1 font-pixel text-sm leading-snug text-[#fff8e7]">
              Destranque o Baú do Tesouro!
            </h2>
          </div>

          {!passedToTiuJuh ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="opacity-85">
                  <PixelChestClosedSvg />
                </div>
                <PixelAvatar
                  characterId="vonilso"
                  size={84}
                  priority
                  className="animate-pixel-bounce border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]"
                />
              </div>

              <div className="pixel-panel-dark border-amber-400 p-4 text-center">
                <p className="font-pixel text-[9px] uppercase tracking-widest text-amber-300">
                  💧 Enigma Final
                </p>
                <p className="mt-2 text-2xl leading-snug text-[#fff8e7]">
                  “Pedras no rim não terá, então água para seu vô caquético terá
                  que fazer tomar!” 💧👴😂
                </p>
              </div>

              <div className="border-4 border-sky-400/70 bg-sky-950/50 p-3.5 text-center">
                <p className="text-xl leading-snug text-sky-100">
                  Pegue um copo de água agora mesmo, faça o{' '}
                  <strong className="text-sky-300">Vô Nilso</strong> beber para
                  garantir a hidratação de Natal e entregue o celular para o{' '}
                  <strong className="text-amber-300">Tiu Juh</strong> destrancar
                  o Baú do Pix!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick()
                  clearWaterFailTimeout()
                  setShowWaterFail(false)
                  setPassedToTiuJuh(true)
                }}
                className="pixel-btn pixel-btn-green w-full"
              >
                ENTREGAR PRO TIU JUH CONFIRMAR 📲
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex items-center justify-center gap-4">
                  <PixelAvatar
                    characterId={TIU_JUH_PROFILE.id}
                    size={80}
                    priority
                    className="animate-pixel-bounce border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.55)]"
                  />
                  <PixelAvatar
                    characterId="vonilso"
                    size={80}
                    priority
                    className="border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]"
                  />
                </div>
                <div>
                  <span className="inline-block border-2 border-sky-300 bg-sky-700 px-2.5 py-0.5 font-pixel text-[9px] uppercase text-[#fff8e7]">
                    Confirmação do Tiu Juh 💧
                  </span>
                  <p className="mt-2 text-2xl leading-snug text-amber-100">
                    E aí, Tiu Juh? O Vô Nilso tomou a água direitinho?
                  </p>
                </div>
              </div>

              {showWaterFail && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pixel-panel-festive p-3.5 text-center text-xl leading-snug text-rose-100"
                >
                  🚨 Sem hidratar o Vô, o cadeado do Pix não abre! Vai lá levar
                  um copo d’água pra ele primeiro! 😂💧
                </div>
              )}

              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={handleWaterApprove}
                  className="pixel-btn pixel-btn-green w-full"
                >
                  ✅ O VÔ BEBEU! DESTRANCAR BAÚ 💰
                </button>

                <button
                  type="button"
                  onClick={handleWaterReject}
                  className="pixel-btn pixel-btn-red w-full text-[10px]"
                >
                  ❌ AINDA NÃO! VAI DAR ÁGUA PRO VÔ 💧
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    clearWaterFailTimeout()
                    setShowWaterFail(false)
                    setPassedToTiuJuh(false)
                  }}
                  className="block w-full pt-1 text-center text-lg text-slate-300 underline underline-offset-4 hover:text-amber-300"
                >
                  ← Voltar para o enigma
                </button>
              </div>
            </div>
          )}
        </div>
      ) : !chestOpened ? (
        <div className="pixel-panel-gold space-y-5 p-6 text-center">
          <p className="font-pixel text-[10px] uppercase text-amber-300">
            Fase 5 • Grand Finale
          </p>
          <h2 className="font-pixel text-base leading-relaxed text-[#fff8e7]">
            O Baú do Tesouro!
          </h2>

          <button
            type="button"
            onClick={handleOpenChest}
            aria-label="Abrir o Baú do Tesouro"
            className="animate-chest-pulse mx-auto block cursor-pointer p-3 transition-transform active:scale-95"
          >
            <PixelChestClosedSvg />
          </button>

          <p className="text-2xl text-amber-100">
            Toque no baú dourado para revelar o tesouro do Tiu Juh!
          </p>
          <button
            type="button"
            onClick={handleOpenChest}
            className="pixel-btn pixel-btn-gold w-full"
          >
            Abrir Baú ✨
          </button>
        </div>
      ) : !showReceipt ? (
        <div className="pixel-panel-gold space-y-5 p-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <PixelAvatar
              characterId={TIU_JUH_PROFILE.id}
              size={96}
              priority
              className="border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.65)]"
            />
            <span className="font-pixel text-[10px] uppercase text-amber-300">
              {TIU_JUH_PROFILE.displayName} • {TIU_JUH_PROFILE.subtitle}
            </span>
          </div>

          <div
            aria-live="polite"
            className="min-h-[76px] border-4 border-[#fff8e7] bg-[#091221] p-4 text-center"
          >
            <p className="text-3xl leading-snug text-amber-200">
              “{DIALOGUE_TEXT.slice(0, typedLength)}
              {typedLength < DIALOGUE_TEXT.length ? '▌' : ''}”
            </p>
          </div>

          <form onSubmit={handlePixSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="pix-key-input"
                className="block font-pixel text-[10px] uppercase text-amber-200"
              >
                Sua chave Pix:
              </label>
              <div className="flex gap-2">
                <input
                  id="pix-key-input"
                  name="pixKey"
                  type="text"
                  value={pixInput}
                  onChange={(e) => {
                    setPixInput(e.target.value)
                    if (pixError) setPixError(null)
                  }}
                  placeholder="Digite ou fale a chave Pix 😂"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="done"
                  aria-invalid={Boolean(pixError)}
                  aria-describedby={pixError ? 'pix-feedback' : undefined}
                  className="pixel-input flex-1"
                  required
                />
                <VoiceMicButton
                  voice={pixVoice}
                  label="Falar sua chave Pix"
                />
              </div>
              <VoiceStatusHint voice={pixVoice} />
            </div>

            {pixError && (
              <p
                id="pix-feedback"
                role="status"
                aria-live="polite"
                className="pixel-panel-festive p-3 text-xl text-rose-100"
              >
                {pixError}
              </p>
            )}

            <button type="submit" className="pixel-btn pixel-btn-green w-full">
              RESGATAR TESOURO 💸
            </button>
          </form>
        </div>
      ) : (
        <div className="pixel-panel-gold space-y-5 p-5 text-center">
          <div>
            <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-300">
              🎄 Banco Oficial do Polo Norte 🎄
            </p>
            <h2 className="mt-1 font-pixel text-sm leading-relaxed text-amber-300">
              Certificado Oficial de Tesouro
            </h2>
          </div>

          <div className="flex items-center justify-center gap-4">
            <PixelAvatar characterId={player.id} size={76} />
            {progress.stage2PhotoDataUrl && (
              <div className="h-[76px] w-[76px] shrink-0 overflow-hidden border-4 border-amber-300 bg-[#091221]">
                <Image
                  src={progress.stage2PhotoDataUrl}
                  alt="Foto da família na Fase 2"
                  width={76}
                  height={76}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="space-y-2 border-4 border-amber-500/80 bg-[#091221] p-4 text-left text-xl">
            <p>
              <span className="text-slate-400">Campeão(ã):</span>{' '}
              <strong className="text-[#fff8e7]">{player.displayName}</strong>
            </p>
            <p>
              <span className="text-slate-400">Universo:</span>{' '}
              <span className="text-amber-200">{player.themeName}</span>
            </p>
            <p className="break-all">
              <span className="text-slate-400">Chave Pix:</span>{' '}
              <strong className="text-emerald-300">{finalPixKey}</strong>
            </p>
            <hr className="border-slate-700" />
            <p className="text-center text-2xl text-amber-200">
              Transferência em análise pelo Banco do Papai Noel...{' '}
              <strong className="text-emerald-300">APROVADO! 😂🎄</strong>
            </p>
          </div>

          <a
            href={whatsappHref}
            target={platform === 'desktop' ? '_blank' : undefined}
            rel={platform === 'desktop' ? 'noopener noreferrer' : undefined}
            onClick={() => playClick()}
            className="pixel-btn pixel-btn-green w-full text-[11px]"
          >
            📲 Mandar Pix no WhatsApp do Tiu Juh
          </a>

          <button
            type="button"
            onClick={() => {
              playClick()
              setShowReceipt(false)
            }}
            className="text-lg text-amber-200 underline underline-offset-4 hover:text-white"
          >
            Editar chave Pix
          </button>
        </div>
      )}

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
    </div>
  )
}
