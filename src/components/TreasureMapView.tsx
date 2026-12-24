'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { isValidPlayerId, PLAYERS, type PlayerId } from '@/config/players'
import { MarioWorldMap } from '@/components/MarioWorldMap'
import { PixelAvatar } from '@/components/PixelAvatar'
import { Stage1Riddle } from '@/components/stages/Stage1Riddle'
import { Stage2Photo } from '@/components/stages/Stage2Photo'
import { Stage3MiniGame } from '@/components/stages/Stage3MiniGame'
import { Stage4Mimic } from '@/components/stages/Stage4Mimic'
import { Stage5Finale } from '@/components/stages/Stage5Finale'
import { startBgm, syncBgmState } from '@/lib/bgm'
import { playClick, setSoundMuted, useSoundMuted } from '@/lib/sfx'
import {
  resetPlayerProgress,
  useActivePlayer,
  useHydrated,
  usePlayerProgress,
  type StageNumber,
} from '@/lib/storage'

interface TreasureMapViewProps {
  playerParam?: string
}

function ActiveTreasureMap({ playerId }: { playerId: PlayerId }) {
  const router = useRouter()
  const player = PLAYERS[playerId]
  const progress = usePlayerProgress(playerId)
  const resetDialogRef = useRef<HTMLDialogElement>(null)

  const [selectedStage, setSelectedStage] = useState<StageNumber | null>(null)
  const [autoWalkFromStage, setAutoWalkFromStage] =
    useState<StageNumber | null>(null)
  const muted = useSoundMuted()

  const handleOpenStage = (stage: StageNumber) => {
    setAutoWalkFromStage(null)
    setSelectedStage(stage)
  }

  const handleStageComplete = (stage: StageNumber) => {
    setAutoWalkFromStage(stage)
    setSelectedStage(null)
  }

  const handleBackToMap = () => {
    setAutoWalkFromStage(null)
    setSelectedStage(null)
  }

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

  const handleOpenResetDialog = () => {
    playClick()
    if (resetDialogRef.current && !resetDialogRef.current.open) {
      resetDialogRef.current.showModal()
    }
  }

  const handleResetDialogClose = () => {
    const dialog = resetDialogRef.current
    if (!dialog) return
    const choice = dialog.returnValue
    dialog.returnValue = ''

    if (choice === 'confirm') {
      resetPlayerProgress(playerId)
      setSelectedStage(null)
      router.push(`/?p=${playerId}`)
    }
  }

  if (!progress.isLoggedIn) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
        <div className="pixel-panel space-y-4 p-6 text-center">
          <div className="flex justify-center">
            <PixelAvatar characterId={playerId} size={80} />
          </div>
          <h1 className="font-pixel text-sm leading-relaxed text-amber-300">
            🔐 Login Necessário
          </h1>
          <p className="text-2xl text-[#fff8e7]">
            Ei {player.displayName}! Você ainda não passou pela charada de
            entrada.
          </p>
          <Link
            href={`/?p=${playerId}`}
            className="pixel-btn pixel-btn-gold w-full"
          >
            Ir para o Portal ▶
          </Link>
        </div>
      </main>
    )
  }

  const completedCount = progress.completedStages.length

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-5">
      {/* HUD Superior */}
      <header className="pixel-panel mb-5 flex items-center gap-3 p-3">
        <PixelAvatar characterId={playerId} size={52} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-pixel text-xs text-[#fff8e7]">
            {player.displayName}
          </p>
          <p className="font-pixel text-[9px] text-amber-300">
            ⭐ {completedCount}/5 Fases
          </p>
        </div>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Ativar sons 8-bit' : 'Silenciar sons 8-bit'}
          aria-pressed={muted}
          className="pixel-btn pixel-btn-slate min-h-[44px] px-3 text-base"
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <Link
          href="/"
          aria-label="Trocar jogador"
          className="pixel-btn pixel-btn-slate min-h-[44px] px-3 text-xs"
        >
          ↩
        </Link>
      </header>

      {/* Conteúdo: Fase selecionada OU Mapa 2D estilo Mario Bros. */}
      {selectedStage === 1 && (
        <Stage1Riddle
          player={player}
          onComplete={() => handleStageComplete(1)}
          onBackToMap={handleBackToMap}
        />
      )}
      {selectedStage === 2 && (
        <Stage2Photo
          player={player}
          onComplete={() => handleStageComplete(2)}
          onBackToMap={handleBackToMap}
        />
      )}
      {selectedStage === 3 && (
        <Stage3MiniGame
          player={player}
          onComplete={() => handleStageComplete(3)}
          onBackToMap={handleBackToMap}
        />
      )}
      {selectedStage === 4 && (
        <Stage4Mimic
          player={player}
          onComplete={() => handleStageComplete(4)}
          onBackToMap={handleBackToMap}
        />
      )}
      {selectedStage === 5 && (
        <Stage5Finale
          player={player}
          onBackToMap={handleBackToMap}
        />
      )}

      {selectedStage === null && (
        <MarioWorldMap
          player={player}
          progress={progress}
          autoWalkFromStage={autoWalkFromStage}
          onSelectStage={handleOpenStage}
        />
      )}

      {/* Rodapé discreto para reiniciar testes */}
      <footer className="mt-auto pt-8 text-center">
        <button
          type="button"
          onClick={handleOpenResetDialog}
          className="text-lg text-slate-500 underline underline-offset-4 hover:text-rose-300"
        >
          Reiniciar progresso
        </button>
      </footer>

      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-dialog-title"
        onClose={handleResetDialogClose}
        className="pixel-dialog"
      >
        <div className="pixel-panel-festive space-y-4 p-5 text-center">
          <h1
            id="reset-dialog-title"
            className="font-pixel text-xs leading-relaxed text-amber-300"
          >
            Reiniciar progresso?
          </h1>
          <p className="text-2xl text-[#fff8e7]">
            Isso apaga todas as fases e a foto salva do{' '}
            <strong>{player.displayName}</strong> neste celular.
          </p>
          <form method="dialog" className="grid grid-cols-2 gap-3">
            <button
              type="submit"
              value="cancel"
              autoFocus
              className="pixel-btn pixel-btn-slate text-[10px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              value="confirm"
              className="pixel-btn pixel-btn-red text-[10px]"
            >
              Reiniciar
            </button>
          </form>
        </div>
      </dialog>
    </main>
  )
}

export function TreasureMapView({ playerParam }: TreasureMapViewProps) {
  const hydrated = useHydrated()
  const storedActive = useActivePlayer()

  const validParam = isValidPlayerId(playerParam?.toLowerCase())
    ? (playerParam!.toLowerCase() as PlayerId)
    : null

  const resolvedPlayerId = validParam ?? storedActive

  if (!hydrated) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center px-4">
        <div className="pixel-panel p-6 text-center">
          <p className="font-pixel text-xs text-amber-300">
            Carregando mapa...
          </p>
        </div>
      </main>
    )
  }

  if (!resolvedPlayerId) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center px-4">
        <div className="pixel-panel space-y-4 p-6 text-center">
          <h1 className="font-pixel text-sm leading-relaxed text-amber-300">
            Nenhum jogador ativo!
          </h1>
          <p className="text-2xl text-[#fff8e7]">
            Escolha seu personagem no portal para começar a Caça ao Tesouro!
          </p>
          <Link href="/" className="pixel-btn pixel-btn-gold w-full">
            Voltar ao Início
          </Link>
        </div>
      </main>
    )
  }

  return <ActiveTreasureMap playerId={resolvedPlayerId} />
}
