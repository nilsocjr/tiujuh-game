'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { PlayerConfig } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import {
  useVoiceInput,
  VoiceMicButton,
  VoiceStatusHint,
} from '@/components/VoiceMicButton'
import {
  playCatch,
  playClick,
  playError,
  playHit,
  playSuccess,
  playVictory,
} from '@/lib/sfx'
import {
  completeStage,
  savePlayerProgress,
  usePlayerProgress,
} from '@/lib/storage'
import { validateVoCleusaPhrase } from '@/lib/textUtils'

interface Stage3MiniGameProps {
  player: PlayerConfig
  onComplete: () => void
  onBackToMap: () => void
}

type GamePhase = 'ready' | 'playing' | 'won'

interface FallingItem {
  x: number
  y: number
  vy: number
  isGood: boolean
  radius: number
}

const ARENA_WIDTH = 320
const ARENA_HEIGHT = 360

function CatchDodgeArena({
  player,
  isFirstRun,
  blessingActive,
  onWin,
  onLose,
}: {
  player: PlayerConfig
  isFirstRun: boolean
  blessingActive: boolean
  onWin: () => void
  onLose: () => void
}) {
  const { miniGame } = player
  const initialDuration = isFirstRun ? 14 : 22

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playerXRef = useRef(ARENA_WIDTH / 2)
  const itemsRef = useRef<FallingItem[]>([])
  const scoreRef = useRef(0)
  const goodSpawnedRef = useRef(0)
  const wallDroppedRef = useRef(false)
  const timeLeftRef = useRef(initialDuration)
  const spawnTimerRef = useRef(0)
  const keysRef = useRef({ left: false, right: false })
  const draggingRef = useRef(false)
  const onWinRef = useRef(onWin)
  const onLoseRef = useRef(onLose)

  useEffect(() => {
    onWinRef.current = onWin
    onLoseRef.current = onLose
  }, [onWin, onLose])

  const [phase, setPhase] = useState<GamePhase>('ready')
  const [displayScore, setDisplayScore] = useState(0)
  const [displayTime, setDisplayTime] = useState(initialDuration)

  const startGame = () => {
    playClick()
    playerXRef.current = ARENA_WIDTH / 2
    itemsRef.current = []
    scoreRef.current = 0
    goodSpawnedRef.current = 0
    wallDroppedRef.current = false
    timeLeftRef.current = initialDuration
    spawnTimerRef.current = 0.2
    setDisplayScore(0)
    setDisplayTime(initialDuration)
    setPhase('playing')
  }

  useEffect(() => {
    if (phase !== 'playing') return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        keysRef.current.left = true
      }
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        keysRef.current.right = true
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        keysRef.current.left = false
      }
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        keysRef.current.right = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return () => {
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('keyup', onKeyUp)
      }
    }

    let rafId = 0
    let lastTs = performance.now()
    let lastShownSecond = initialDuration
    let stopped = false

    const renderFrame = () => {
      // Fundo natalino por personagem
      if (player.id === 'biel') {
        ctx.fillStyle = '#10291c'
        ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT)
        ctx.fillStyle = '#1f442f'
        ctx.fillRect(60, 0, ARENA_WIDTH - 120, ARENA_HEIGHT)
        ctx.strokeStyle = '#3f6212'
        ctx.setLineDash([14, 14])
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(ARENA_WIDTH / 2, 0)
        ctx.lineTo(ARENA_WIDTH / 2, ARENA_HEIGHT)
        ctx.stroke()
        ctx.setLineDash([])
      } else if (player.id === 'aimi') {
        ctx.fillStyle = '#2a0e38'
        ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT)
        ctx.fillStyle = '#4c1d57'
        ctx.fillRect(72, 0, ARENA_WIDTH - 144, ARENA_HEIGHT)
        ctx.fillStyle = '#db2777'
        ctx.globalAlpha = 0.25
        ctx.fillRect(88, 0, ARENA_WIDTH - 176, ARENA_HEIGHT)
        ctx.globalAlpha = 1
        ctx.strokeStyle = '#fbbf24'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(86, 0)
        ctx.lineTo(86, ARENA_HEIGHT)
        ctx.moveTo(ARENA_WIDTH - 86, 0)
        ctx.lineTo(ARENA_WIDTH - 86, ARENA_HEIGHT)
        ctx.stroke()
      } else {
        ctx.fillStyle = '#08203a'
        ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT)
        ctx.fillStyle = '#0ea5e9'
        ctx.globalAlpha = 0.14
        for (let y = 24; y < ARENA_HEIGHT; y += 56) {
          ctx.fillRect(0, y, ARENA_WIDTH, 12)
        }
        ctx.globalAlpha = 1
      }

      // Itens caindo
      ctx.font = '26px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const item of itemsRef.current) {
        ctx.fillStyle = item.isGood
          ? 'rgba(251, 191, 36, 0.28)'
          : 'rgba(239, 68, 68, 0.35)'
        ctx.beginPath()
        ctx.arc(item.x, item.y, item.radius + 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillText(
          item.isGood ? miniGame.goodEmoji : miniGame.badEmoji,
          item.x,
          item.y + 1
        )
      }

      // Avatar / veículo do jogador
      const px = playerXRef.current
      const py = ARENA_HEIGHT - 38
      ctx.fillStyle =
        player.id === 'biel'
          ? '#22c55e'
          : player.id === 'aimi'
            ? '#ec4899'
            : '#ef4444'
      ctx.fillRect(px - 26, py - 18, 52, 36)
      ctx.strokeStyle = player.id === 'aimi' ? '#fde047' : '#fff8e7'
      ctx.lineWidth = 3
      ctx.strokeRect(px - 26, py - 18, 52, 36)
      ctx.font = '24px sans-serif'
      ctx.fillText(
        player.id === 'biel' ? '🏍️' : player.id === 'aimi' ? '👸' : '🏴‍☠️',
        px,
        py + 1
      )
    }

    const triggerWin = () => {
      stopped = true
      playVictory()
      setPhase('won')
      onWinRef.current()
    }

    const triggerLoss = () => {
      stopped = true
      playHit()
      onLoseRef.current()
    }

    const step = (ts: number) => {
      if (stopped) return
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts

      // Movimento por teclado / botões
      const moveSpeed = 260
      if (keysRef.current.left) {
        playerXRef.current -= moveSpeed * dt
      }
      if (keysRef.current.right) {
        playerXRef.current += moveSpeed * dt
      }
      playerXRef.current = Math.max(
        30,
        Math.min(ARENA_WIDTH - 30, playerXRef.current)
      )

      // Cronômetro
      timeLeftRef.current = Math.max(0, timeLeftRef.current - dt)
      const shownSec = Math.ceil(timeLeftRef.current)
      if (shownSec !== lastShownSecond) {
        lastShownSecond = shownSec
        setDisplayTime(shownSec)
      }

      const px = playerXRef.current
      const py = ARENA_HEIGHT - 38

      // 1ª tentativa: parede inevitável no final ou quando chega perto da meta
      if (
        isFirstRun &&
        !wallDroppedRef.current &&
        (timeLeftRef.current <= 3.2 ||
          scoreRef.current >= miniGame.targetCount - 2)
      ) {
        wallDroppedRef.current = true
        for (const wx of [36, 98, 160, 222, 284]) {
          itemsRef.current.push({
            x: wx,
            y: -26,
            vy: 430,
            isGood: false,
            radius: 19,
          })
        }
      }

      // 2ª tentativa: chuva generosa de itens bons perto do jogador se faltar pouco tempo
      if (
        !isFirstRun &&
        timeLeftRef.current <= 3.5 &&
        scoreRef.current < miniGame.targetCount
      ) {
        spawnTimerRef.current -= dt * 2.2
        if (spawnTimerRef.current <= 0) {
          spawnTimerRef.current = 0.25
          itemsRef.current.push({
            x: px + (Math.random() - 0.5) * 26,
            y: -22,
            vy: 310,
            isGood: true,
            radius: 19,
          })
        }
      } else {
        // Spawn normal conforme tentativa
        spawnTimerRef.current -= dt
        if (spawnTimerRef.current <= 0) {
          if (isFirstRun) {
            spawnTimerRef.current = 0.26 + Math.random() * 0.12
            const maxGood = Math.max(0, miniGame.targetCount - 2)
            const canSpawnGood = goodSpawnedRef.current < maxGood
            const isGood = canSpawnGood && Math.random() < 0.32
            if (isGood) {
              goodSpawnedRef.current += 1
            }
            itemsRef.current.push({
              x: 26 + Math.random() * (ARENA_WIDTH - 52),
              y: -22,
              vy: 265 + Math.random() * 90,
              isGood,
              radius: 17,
            })
          } else {
            spawnTimerRef.current = 0.36 + Math.random() * 0.14
            const isGood = Math.random() < 0.82
            let spawnX = 26 + Math.random() * (ARENA_WIDTH - 52)
            if (isGood) {
              // Viés suave em direção à posição do jogador
              const biased = px + (Math.random() - 0.5) * 140
              spawnX = Math.max(26, Math.min(ARENA_WIDTH - 26, biased))
            } else if (Math.abs(spawnX - px) < 68) {
              // Obstáculos desviam do jogador na 2ª tentativa
              spawnX = px < ARENA_WIDTH / 2 ? px + 95 : px - 95
              spawnX = Math.max(26, Math.min(ARENA_WIDTH - 26, spawnX))
            }
            itemsRef.current.push({
              x: spawnX,
              y: -22,
              vy: isGood ? 195 + Math.random() * 50 : 210 + Math.random() * 45,
              isGood,
              radius: 17,
            })
          }
        }
      }

      // Atualizar e checar colisão
      const remaining: FallingItem[] = []

      for (const item of itemsRef.current) {
        item.y += item.vy * dt
        const hitX = Math.abs(item.x - px) < (item.isGood ? (isFirstRun ? 32 : 44) : 31)
        const hitY = Math.abs(item.y - py) < (item.isGood ? (isFirstRun ? 28 : 36) : 26)

        if (hitX && hitY) {
          if (item.isGood) {
            playCatch()
            scoreRef.current += 1
            setDisplayScore(scoreRef.current)
            if (scoreRef.current >= miniGame.targetCount) {
              triggerWin()
              return
            }
          } else if (isFirstRun) {
            // 1 VIDA: qualquer obstáculo encerra a 1ª tentativa!
            triggerLoss()
            return
          } else {
            // Na 2ª tentativa (bênção da Vó Cleusa), nunca morre
            playClick()
          }
          continue
        }

        if (item.y < ARENA_HEIGHT + 30) {
          remaining.push(item)
        }
      }

      itemsRef.current = remaining
      renderFrame()

      if (timeLeftRef.current <= 0) {
        if (isFirstRun) {
          triggerLoss()
        } else {
          // Garantia final da 2ª tentativa
          scoreRef.current = miniGame.targetCount
          setDisplayScore(miniGame.targetCount)
          triggerWin()
        }
        return
      }

      rafId = requestAnimationFrame(step)
    }

    renderFrame()
    rafId = requestAnimationFrame(step)

    return () => {
      stopped = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [initialDuration, isFirstRun, miniGame.badEmoji, miniGame.goodEmoji, miniGame.targetCount, phase, player.id])

  const updatePointerX = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const normalizedX = ((clientX - rect.left) / rect.width) * ARENA_WIDTH
    playerXRef.current = Math.max(30, Math.min(ARENA_WIDTH - 30, normalizedX))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-4 border-slate-700 bg-[#091221] px-3 py-2 font-pixel text-[10px]">
        <span className="text-amber-300">
          {miniGame.goodEmoji} {displayScore}/{miniGame.targetCount}
        </span>
        <span className="text-rose-300">❤️ 1 VIDA</span>
        <span className={displayTime <= 5 ? 'text-rose-400' : 'text-emerald-300'}>
          ⏱️ {displayTime}s
        </span>
      </div>

      {blessingActive && phase === 'ready' && (
        <div className="pixel-panel-gold p-3 text-center text-xl text-amber-100">
          ✨ Bênção da Vó Cleusa ativada! (+1 Vida ❤️)
        </div>
      )}

      {phase === 'ready' && (
        <div className="pixel-panel-dark space-y-4 p-6 text-center">
          <p className="text-4xl">
            {player.id === 'biel'
              ? '🏍️🎁'
              : player.id === 'aimi'
                ? '👸👑'
                : '🏴‍☠️🍇'}
          </p>
          <p className="text-2xl leading-snug text-[#fff8e7]">
            {miniGame.instruction}
          </p>
          <p className="border-2 border-rose-500/70 bg-rose-950/60 px-3 py-2 text-lg text-rose-200">
            ⚠️ <strong>MODO DIFÍCIL:</strong> Você tem apenas{' '}
            <strong>1 vida</strong>! Se bater em {miniGame.badEmoji} ou o tempo
            acabar, vai pagar prenda!
          </p>
          <p className="text-lg text-slate-300">
            Dica: arraste o dedo na tela ou use os botões ◀ ▶!
          </p>
          <button
            type="button"
            onClick={startGame}
            className="pixel-btn pixel-btn-gold w-full"
          >
            Começar Desafio ▶
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <>
          <div className="mx-auto max-w-[320px] border-4 border-[#fff8e7] bg-[#091221] shadow-[0_6px_0_#060c17]">
            <canvas
              ref={canvasRef}
              width={ARENA_WIDTH}
              height={ARENA_HEIGHT}
              aria-label={miniGame.arenaLabel}
              className="block h-auto w-full touch-none select-none"
              onPointerDown={(e) => {
                draggingRef.current = true
                e.currentTarget.setPointerCapture(e.pointerId)
                updatePointerX(e.clientX)
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) {
                  updatePointerX(e.clientX)
                }
              }}
              onPointerUp={() => {
                draggingRef.current = false
              }}
              onPointerCancel={() => {
                draggingRef.current = false
              }}
            />
          </div>

          <div className="mx-auto grid max-w-[320px] grid-cols-2 gap-3">
            <button
              type="button"
              aria-label="Mover para esquerda"
              onPointerDown={() => {
                keysRef.current.left = true
              }}
              onPointerUp={() => {
                keysRef.current.left = false
              }}
              onPointerLeave={() => {
                keysRef.current.left = false
              }}
              onPointerCancel={() => {
                keysRef.current.left = false
              }}
              className="pixel-btn pixel-btn-slate text-xl"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Mover para direita"
              onPointerDown={() => {
                keysRef.current.right = true
              }}
              onPointerUp={() => {
                keysRef.current.right = false
              }}
              onPointerLeave={() => {
                keysRef.current.right = false
              }}
              onPointerCancel={() => {
                keysRef.current.right = false
              }}
              className="pixel-btn pixel-btn-slate text-xl"
            >
              ▶
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function SnitchTapArena({
  player,
  isFirstRun,
  blessingActive,
  onWin,
  onLose,
}: {
  player: PlayerConfig
  isFirstRun: boolean
  blessingActive: boolean
  onWin: () => void
  onLose: () => void
}) {
  const { miniGame } = player
  const initialDuration = isFirstRun ? 12 : 20

  const [phase, setPhase] = useState<GamePhase>('ready')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(initialDuration)
  const timeLeftRef = useRef(initialDuration)
  const [snitchPos, setSnitchPos] = useState({ x: 50, y: 50 })
  const [bombPos, setBombPos] = useState({ x: 25, y: 25 })
  const onWinRef = useRef(onWin)
  const onLoseRef = useRef(onLose)

  useEffect(() => {
    onWinRef.current = onWin
    onLoseRef.current = onLose
  }, [onWin, onLose])

  const jumpTargets = () => {
    const sx = 16 + Math.random() * 68
    const sy = 18 + Math.random() * 64
    let bx = 18 + Math.random() * 64
    let by = 18 + Math.random() * 64
    if (Math.hypot(bx - sx, by - sy) < 28) {
      bx = sx > 50 ? 22 : 78
      by = sy > 50 ? 24 : 76
    }
    setSnitchPos({ x: sx, y: sy })
    setBombPos({ x: bx, y: by })
  }

  const startGame = () => {
    playClick()
    setScore(0)
    timeLeftRef.current = initialDuration
    setTimeLeft(initialDuration)
    jumpTargets()
    setPhase('playing')
  }

  useEffect(() => {
    if (phase !== 'playing') return

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1
        timeLeftRef.current = Math.max(0, next)
        if (prev <= 1) {
          window.clearInterval(timerId)
          if (isFirstRun) {
            onLoseRef.current()
          } else {
            playVictory()
            setScore(miniGame.targetCount)
            setPhase('won')
            onWinRef.current()
          }
          return 0
        }
        return next
      })
    }, 1000)

    const moveMs = isFirstRun ? 480 : 780
    const moveId = window.setInterval(() => {
      if (!isFirstRun && timeLeftRef.current <= 4) {
        setSnitchPos({ x: 50, y: 50 })
      } else {
        jumpTargets()
      }
    }, moveMs)

    return () => {
      window.clearInterval(timerId)
      window.clearInterval(moveId)
    }
  }, [isFirstRun, miniGame.targetCount, phase])

  const handleCatchSnitch = () => {
    if (phase !== 'playing') return

    // 1ª tentativa: nunca permite ultrapassar targetCount - 2 (sempre perde!)
    if (isFirstRun && (score >= miniGame.targetCount - 2 || timeLeft <= 3)) {
      playClick()
      jumpTargets()
      return
    }

    playCatch()
    const increment = !isFirstRun && timeLeft <= 4 ? miniGame.targetCount - score : 1
    const nextScore = Math.min(miniGame.targetCount, score + increment)
    setScore(nextScore)

    if (nextScore >= miniGame.targetCount) {
      playVictory()
      setPhase('won')
      onWinRef.current()
      return
    }

    if (!isFirstRun && timeLeft <= 4) {
      setSnitchPos({ x: 50, y: 50 })
    } else {
      jumpTargets()
    }
  }

  const handleHitBomb = () => {
    if (phase !== 'playing' || !isFirstRun) return
    playHit()
    onLoseRef.current()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-4 border-amber-500 bg-[#1a0b14] px-3 py-2 font-pixel text-[10px]">
        <span className="text-amber-300">
          ✨ {score}/{miniGame.targetCount}
        </span>
        <span className="text-rose-300">❤️ 1 VIDA</span>
        <span className={timeLeft <= 5 ? 'text-rose-400' : 'text-emerald-300'}>
          ⏱️ {timeLeft}s
        </span>
      </div>

      {blessingActive && phase === 'ready' && (
        <div className="pixel-panel-gold p-3 text-center text-xl text-amber-100">
          ✨ Bênção da Vó Cleusa ativada! (+1 Vida ❤️)
        </div>
      )}

      {phase === 'ready' && (
        <div className="pixel-panel-dark space-y-4 p-6 text-center">
          <p className="text-4xl">🎅✨</p>
          <p className="text-2xl leading-snug text-[#fff8e7]">
            {miniGame.instruction}
          </p>
          <p className="border-2 border-rose-500/70 bg-rose-950/60 px-3 py-2 text-lg text-rose-200">
            ⚠️ <strong>MODO DIFÍCIL:</strong> Você tem apenas{' '}
            <strong>1 vida</strong>! Não toque no Balaço Amaldiçoado 💣 nem
            deixe o tempo acabar!
          </p>
          <button
            type="button"
            onClick={startGame}
            className="pixel-btn pixel-btn-gold w-full"
          >
            Começar Caçada ▶
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div
          aria-label={miniGame.arenaLabel}
          className="relative mx-auto h-[340px] w-full max-w-[340px] overflow-hidden border-4 border-amber-400 bg-gradient-to-b from-[#2b0f1e] via-[#1b1130] to-[#0f172a] shadow-[0_6px_0_#060c17]"
        >
          <button
            type="button"
            onClick={handleCatchSnitch}
            aria-label="Tocar no Pomo de Ouro natalino"
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-amber-200 bg-amber-400 text-2xl shadow-[0_0_20px_rgba(251,191,36,0.9)] transition-all duration-100 active:scale-90 ${
              isFirstRun ? 'h-14 w-14' : 'h-[72px] w-[72px]'
            }`}
            style={{
              left: `${snitchPos.x}%`,
              top: `${snitchPos.y}%`,
            }}
          >
            <span className="relative">
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-base">
                🎅
              </span>
              🟡
            </span>
          </button>

          {isFirstRun && (
            <button
              type="button"
              onClick={handleHitBomb}
              aria-label="Balaço amaldiçoado (evitar)"
              className="absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-rose-400 bg-rose-950/90 text-2xl shadow-[0_0_16px_rgba(244,63,94,0.75)] transition-all duration-100"
              style={{
                left: `${bombPos.x}%`,
                top: `${bombPos.y}%`,
              }}
            >
              💣
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function PrendaVoCleusaGate({
  player,
  onUnlocked,
}: {
  player: PlayerConfig
  onUnlocked: () => void
}) {
  const [phraseInput, setPhraseInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isInvalid, setIsInvalid] = useState(false)

  const phraseVoice = useVoiceInput({
    mode: 'text',
    onTranscript: (text) => {
      setPhraseInput(text)
      setIsInvalid(false)
    },
  })

  const handleUnlockSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validateVoCleusaPhrase(phraseInput)) {
      playError()
      setIsInvalid(true)
      setErrorMsg(
        `Hmm, essa não é a frase da Vó Cleusa! Já cantou Parabéns ${player.stage3Prenda.errorLabel} com vontade? 😂🎂`
      )
      return
    }

    playSuccess()
    setIsInvalid(false)
    setErrorMsg(null)
    savePlayerProgress(player.id, (prev) => ({
      ...prev,
      stage3NeedsPrenda: false,
    }))
    onUnlocked()
  }

  return (
    <div className="space-y-4">
      <div className="pixel-panel-festive space-y-3 p-4 text-center">
        <p className="font-pixel text-xs leading-relaxed text-rose-200">
          💔 SUA ÚNICA VIDA ACABOU!
        </p>
        <div className="border-4 border-amber-400 bg-[#23190f] p-3.5">
          <p className="font-pixel text-[10px] uppercase text-amber-300">
            🎂 Prenda Obrigatória
          </p>
          <p className="mt-2 text-2xl leading-snug text-[#fff8e7]">
            {player.stage3Prenda.text}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleUnlockSubmit}
        noValidate
        className="pixel-panel-gold space-y-4 p-4"
      >
        <div className="flex items-start gap-3">
          <PixelAvatar
            characterId="vocleusa"
            size={68}
            className="animate-pixel-bounce border-amber-300"
          />
          <div className="min-w-0 flex-1">
            <p className="font-pixel text-[10px] uppercase text-amber-300">
              Vó Cleusa diz:
            </p>
            <p className="mt-1 text-xl leading-snug text-[#fff8e7]">
              Depois de pagar a prenda dedicada{' '}
              <strong className="text-amber-300">
                {player.stage3Prenda.dedicationLabel}
              </strong>
              , peça minha{' '}
              <strong className="text-emerald-300">palavra-chave secreta</strong>{' '}
              para ganhar +1 vida e jogar novamente!
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="vocleusa-phrase"
            className="block font-pixel text-[10px] uppercase text-amber-200"
          >
            Palavra-chave da Vó Cleusa:
          </label>
          <div className="flex gap-2">
            <input
              id="vocleusa-phrase"
              name="voCleusaPhrase"
              type="text"
              value={phraseInput}
              onChange={(e) => {
                setPhraseInput(e.target.value)
                if (isInvalid) setIsInvalid(false)
              }}
              placeholder="Digite ou fale a frase..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              aria-invalid={isInvalid}
              aria-describedby={errorMsg ? 'vocleusa-feedback' : undefined}
              className="pixel-input flex-1"
              required
            />
            <VoiceMicButton
              voice={phraseVoice}
              label="Falar a frase da Vó Cleusa"
            />
          </div>
          <VoiceStatusHint voice={phraseVoice} />
        </div>

        {errorMsg && (
          <div
            id="vocleusa-feedback"
            role="status"
            aria-live="polite"
            className="pixel-panel-festive p-3 text-xl leading-snug text-rose-100"
          >
            {errorMsg}
          </div>
        )}

        <button type="submit" className="pixel-btn pixel-btn-green w-full">
          LIBERAR NOVA VIDA ❤️
        </button>
      </form>
    </div>
  )
}

export function Stage3MiniGame({
  player,
  onComplete,
  onBackToMap,
}: Stage3MiniGameProps) {
  const progress = usePlayerProgress(player.id)
  const [won, setWon] = useState(progress.completedStages.includes(3))
  const [blessingShown, setBlessingShown] = useState(false)

  const needsPrenda = progress.stage3NeedsPrenda
  const isFirstRun = progress.stage3RunsCount === 0

  const handleWin = () => {
    setWon(true)
    setBlessingShown(false)
    completeStage(player.id, 3)
  }

  const handleLose = () => {
    playError()
    savePlayerProgress(player.id, (prev) => ({
      ...prev,
      stage3RunsCount: prev.stage3RunsCount + 1,
      stage3NeedsPrenda: true,
    }))
  }

  const handlePrendaUnlocked = () => {
    setBlessingShown(true)
  }

  return (
    <div className="space-y-5">
      <div className="pixel-panel space-y-4 p-5">
        <div>
          <p className="font-pixel text-[10px] uppercase text-amber-300">
            Fase 3 • Desafio Relâmpago
          </p>
          <h2 className="mt-1 font-pixel text-sm leading-snug text-[#fff8e7]">
            {player.miniGame.title}
          </h2>
        </div>

        {won ? (
          <div className="space-y-4">
            <div className="pixel-panel-gold p-5 text-center">
              <p className="text-4xl">🏆🎉</p>
              <p className="mt-2 font-pixel text-xs text-emerald-300">
                VITÓRIA ÉPICA!
              </p>
              <p className="mt-2 text-2xl text-[#fff8e7]">
                Reflexos dignos de Natal, {player.displayName}! Próxima parada:
                a Mímica da Tia Fabs!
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
              Voltar ao Mapa ▶
            </button>
          </div>
        ) : needsPrenda ? (
          <PrendaVoCleusaGate
            player={player}
            onUnlocked={handlePrendaUnlocked}
          />
        ) : player.miniGame.mode === 'snitch' ? (
          <SnitchTapArena
            key={`snitch-${progress.stage3RunsCount}`}
            player={player}
            isFirstRun={isFirstRun}
            blessingActive={blessingShown}
            onWin={handleWin}
            onLose={handleLose}
          />
        ) : (
          <CatchDodgeArena
            key={`catch-${progress.stage3RunsCount}`}
            player={player}
            isFirstRun={isFirstRun}
            blessingActive={blessingShown}
            onWin={handleWin}
            onLose={handleLose}
          />
        )}
      </div>

      {!won && (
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
