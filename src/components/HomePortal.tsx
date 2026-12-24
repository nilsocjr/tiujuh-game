'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { GAME_SUBTITLE, GAME_TITLE, TIU_JUH_PROFILE } from '@/config/gameConfig'
import {
  isValidPlayerId,
  PLAYER_IDS,
  PLAYERS,
  type PlayerId,
} from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import {
  useVoiceInput,
  VoiceMicButton,
  VoiceStatusHint,
} from '@/components/VoiceMicButton'
import { startBgm, syncBgmState } from '@/lib/bgm'
import {
  playClick,
  playError,
  playSuccess,
  setSoundMuted,
  useSoundMuted,
} from '@/lib/sfx'
import {
  savePlayerProgress,
  setActivePlayer,
  useHydrated,
  usePlayerProgress,
} from '@/lib/storage'
import { validateLogin, validatePassword } from '@/lib/textUtils'

interface HomePortalProps {
  initialPlayerParam?: string
}

function PlayerSelectCard({
  playerId,
  onSelect,
}: {
  playerId: PlayerId
  onSelect: (id: PlayerId) => void
}) {
  const player = PLAYERS[playerId]
  const progress = usePlayerProgress(playerId)
  const hydrated = useHydrated()

  const completedCount = progress.completedStages.length
  const statusLabel =
    hydrated && progress.isLoggedIn
      ? completedCount >= 5
        ? '✅ ZERADO!'
        : `▶ Fase ${progress.unlockedStage}/5`
      : '✨ INICIAR'

  return (
    <button
      type="button"
      onClick={() => {
        playClick()
        onSelect(playerId)
      }}
      className="pixel-panel group flex w-full items-center gap-4 p-4 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
    >
      <PixelAvatar
        characterId={playerId}
        size={72}
        className="group-hover:animate-pixel-bounce"
      />
      <div className="min-w-0 flex-1">
        <span
          className={`inline-block border-2 px-2 py-0.5 font-pixel text-[9px] uppercase ${player.badgeClass}`}
        >
          {player.universeBadge}
        </span>
        <h2 className="mt-1.5 font-pixel text-base text-[#fff8e7]">
          {player.displayName}
        </h2>
        <p className="text-xl leading-tight text-slate-300">
          {player.themeName}
        </p>
        <p className="mt-1 font-pixel text-[10px] text-amber-300">
          {statusLabel}
        </p>
      </div>
    </button>
  )
}

function LoginRiddleForm({
  playerId,
  onBack,
  showBackButton,
}: {
  playerId: PlayerId
  onBack: () => void
  showBackButton: boolean
}) {
  const router = useRouter()
  const player = PLAYERS[playerId]
  const progress = usePlayerProgress(playerId)
  const hydrated = useHydrated()

  const [loginInput, setLoginInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [errorCount, setErrorCount] = useState(0)
  const [loginInvalid, setLoginInvalid] = useState(false)
  const [passwordInvalid, setPasswordInvalid] = useState(false)

  const loginVoice = useVoiceInput({
    mode: 'text',
    onTranscript: (text) => {
      setLoginInput(text)
      setLoginInvalid(false)
    },
  })

  const passwordVoice = useVoiceInput({
    mode: 'code',
    onTranscript: (text) => {
      setPasswordInput(text)
      setPasswordInvalid(false)
      setShowPassword(true)
    },
  })

  const handleResume = () => {
    playClick()
    setActivePlayer(playerId)
    router.push(`/mapa?p=${playerId}`)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const loginOk = validateLogin(player, loginInput)
    const passwordOk = validatePassword(player, passwordInput)

    setLoginInvalid(!loginOk)
    setPasswordInvalid(!passwordOk)

    if (!loginOk || !passwordOk) {
      playError()
      const nextCount = errorCount + 1
      setErrorCount(nextCount)
      const tease =
        player.loginTeases[(nextCount - 1) % player.loginTeases.length]
      if (!loginOk && !passwordOk) {
        setErrorMsg(`${tease} (Confira o nome e a senha!)`)
      } else if (!loginOk) {
        setErrorMsg(`${tease} (Dica: o nome de registro tá diferente!)`)
      } else {
        setErrorMsg(
          `${tease} (A senha é seu número repetido ou o nome de uma pessoa especial!)`
        )
      }
      return
    }

    setErrorMsg(null)
    playSuccess()
    setActivePlayer(playerId)
    savePlayerProgress(playerId, (prev) => ({
      ...prev,
      isLoggedIn: true,
    }))
    router.push(`/mapa?p=${playerId}`)
  }

  return (
    <section className="space-y-5">
      {/* Cabeçalho do personagem */}
      <div className="pixel-panel flex items-center gap-4 p-4">
        <PixelAvatar
          characterId={playerId}
          size={80}
          priority
          className="animate-pixel-bounce"
        />
        <div className="min-w-0 flex-1">
          <span
            className={`inline-block border-2 px-2 py-0.5 font-pixel text-[9px] uppercase ${player.badgeClass}`}
          >
            {player.universeBadge}
          </span>
          <h1 className="mt-1.5 font-pixel text-lg text-[#fff8e7]">
            Portal do {player.displayName}
          </h1>
          <p className="text-xl leading-tight text-amber-200">
            {player.themeName}
          </p>
        </div>
      </div>

      {/* Aviso de progresso salvo */}
      {hydrated && progress.isLoggedIn && (
        <div className="pixel-panel-gold space-y-3 p-4 text-center">
          <p className="font-pixel text-[11px] leading-relaxed text-amber-200">
            🎉 Você já começou sua aventura! (Fase {progress.unlockedStage}/5)
          </p>
          <button
            type="button"
            onClick={handleResume}
            className="pixel-btn pixel-btn-green w-full"
          >
            Continuar no Mapa ▶
          </button>
        </div>
      )}

      {/* Formulário Login Charada */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="pixel-panel space-y-5 p-5"
        aria-labelledby="login-riddle-heading"
      >
        <div className="text-center">
          <h2
            id="login-riddle-heading"
            className="font-pixel text-xs uppercase tracking-wider text-amber-300"
          >
            🔐 Portal de Entrada
          </h2>
          <p className="mt-1 text-xl text-slate-300">
            Decifre a charada para liberar seu mapa!
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="charada-login"
            className="block text-2xl leading-snug text-[#fff8e7]"
          >
            Seu nome é escrito, mas ninguém fala...
          </label>
          <div className="flex gap-2">
            <input
              id="charada-login"
              name="username"
              type="text"
              value={loginInput}
              onChange={(e) => {
                setLoginInput(e.target.value)
                if (loginInvalid) setLoginInvalid(false)
              }}
              placeholder="Digite ou fale seu nome..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              aria-invalid={loginInvalid}
              aria-describedby={errorMsg ? 'login-feedback' : undefined}
              className="pixel-input flex-1"
              required
            />
            <VoiceMicButton voice={loginVoice} label="Falar seu nome" />
          </div>
          <VoiceStatusHint voice={loginVoice} />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="charada-password"
            className="block text-2xl leading-snug text-[#fff8e7]"
          >
            Sua senha é seu número repetido — ou, se não quiser apanhar, escreva
            o nome de uma pessoa especial.
          </label>
          <div className="flex gap-2">
            <input
              id="charada-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value)
                if (passwordInvalid) setPasswordInvalid(false)
              }}
              placeholder="Digite ou fale a senha..."
              autoComplete="current-password"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="done"
              aria-invalid={passwordInvalid}
              aria-describedby={errorMsg ? 'login-feedback' : undefined}
              className="pixel-input flex-1"
              required
            />
            <VoiceMicButton voice={passwordVoice} label="Falar a senha" />
            <button
              type="button"
              onClick={() => {
                playClick()
                setShowPassword((prev) => !prev)
              }}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
              className="pixel-btn pixel-btn-slate shrink-0 px-3 text-lg"
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          <VoiceStatusHint voice={passwordVoice} />
        </div>

        <button type="submit" className="pixel-btn pixel-btn-gold w-full">
          Entrar na Aventura 🎄
        </button>

        {/* Balão de fala do Tiu Juh em caso de erro */}
        {errorMsg && (
          <div
            id="login-feedback"
            role="status"
            aria-live="polite"
            className="pixel-panel-festive flex items-start gap-3 p-3.5"
          >
            <PixelAvatar
              characterId={TIU_JUH_PROFILE.id}
              size={56}
              alt="Tiu Juh provocando"
            />
            <div className="min-w-0 flex-1">
              <p className="font-pixel text-[10px] text-amber-300">
                {TIU_JUH_PROFILE.displayName}:
              </p>
              <p className="mt-1 text-xl leading-snug text-[#fff8e7]">
                {errorMsg}
              </p>
            </div>
          </div>
        )}
      </form>

      {showBackButton && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              playClick()
              onBack()
            }}
            className="pixel-btn pixel-btn-slate text-[10px]"
          >
            ← Trocar personagem
          </button>
        </div>
      )}
    </section>
  )
}

export function HomePortal({ initialPlayerParam }: HomePortalProps) {
  const validInitial = isValidPlayerId(initialPlayerParam?.toLowerCase())
    ? (initialPlayerParam!.toLowerCase() as PlayerId)
    : null

  const [selectedPlayer, setSelectedPlayer] = useState<PlayerId | null>(
    validInitial
  )
  const muted = useSoundMuted()

  const toggleSound = () => {
    const nextMuted = !muted
    setSoundMuted(nextMuted)
    if (!nextMuted) {
      startBgm()
      playClick()
    } else {
      syncBgmState()
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6">
      <header className="mb-6 text-center">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="font-pixel text-[9px] uppercase tracking-widest text-emerald-300">
            🎄 {GAME_SUBTITLE}
          </p>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={
              muted
                ? 'Ativar música e sons de Natal'
                : 'Silenciar música e sons de Natal'
            }
            aria-pressed={muted}
            className="pixel-btn pixel-btn-slate min-h-[40px] shrink-0 px-2.5 py-1 text-sm"
          >
            {muted ? '🔇' : '🎵🔊'}
          </button>
        </div>
        <h1 className="mt-1 font-pixel text-lg leading-relaxed text-amber-300 drop-shadow-[0_3px_0_#060c17]">
          {GAME_TITLE}
        </h1>
      </header>

      {selectedPlayer ? (
        <LoginRiddleForm
          playerId={selectedPlayer}
          showBackButton
          onBack={() => setSelectedPlayer(null)}
        />
      ) : (
        <section className="space-y-4">
          <div className="pixel-panel-gold p-4 text-center">
            <div className="mb-2 flex justify-center">
              <PixelAvatar
                characterId="tiujuh"
                size={68}
                priority
                className="animate-pixel-bounce"
              />
            </div>
            <p className="text-2xl leading-snug text-[#fff8e7]">
              Escolha quem vai encarar a missão de Natal do Tiu Juh!
            </p>
          </div>

          <div className="space-y-3">
            {PLAYER_IDS.map((id) => (
              <PlayerSelectCard
                key={id}
                playerId={id}
                onSelect={(chosen) => setSelectedPlayer(chosen)}
              />
            ))}
          </div>
        </section>
      )}

      <footer className="mt-auto pt-8 text-center">
        <Link
          href="/qrcodes"
          className="inline-block text-lg text-slate-400 underline underline-offset-4 hover:text-amber-300"
        >
          Área do Tiu Juh: Imprimir QR Codes
        </Link>
      </footer>
    </main>
  )
}
