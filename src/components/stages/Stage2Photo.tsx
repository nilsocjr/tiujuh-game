'use client'

import { useRef, useState, type ChangeEvent } from 'react'
import Image from 'next/image'
import { TIU_JUH_PROFILE } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import { compressPhotoFile } from '@/lib/imageUtils'
import { playClick, playError, playSuccess } from '@/lib/sfx'
import {
  completeStage,
  savePlayerProgress,
  usePlayerProgress,
  type PhotoCategory,
} from '@/lib/storage'

interface Stage2PhotoProps {
  player: PlayerConfig
  onComplete: () => void
  onBackToMap: () => void
}

interface AnalyzeApiResponse {
  fallback?: boolean
  hasOlderPerson?: boolean
  category?: PhotoCategory
  confidence?: number
}

const FEEDBACK_META: Record<
  Exclude<PhotoCategory, 'no_older_person'>,
  {
    title: string
    message: string
    frameClass: string
    badge: string
    hearts: boolean
  }
> = {
  older_woman: {
    title: 'Vó Lindona Detectada!',
    message:
      'AÍ SIM! Essa é a Vó Lindona! 🥰✨ Carisma nível máximo, passagem liberada na hora!',
    frameClass: 'border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.55)]',
    badge: '❤️ LENDA DA FAMÍLIA ❤️',
    hearts: true,
  },
  older_man: {
    title: 'Matusalém na Área!',
    message:
      'Eita! Chamou o Matusalém da família?! 😂 Brincadeira, respeito máximo aos veteranos! Passagem liberada!',
    frameClass: 'border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.45)]',
    badge: '🏆 VETERANO LENDÁRIO 🏆',
    hearts: false,
  },
  group_mixed: {
    title: 'Combo Ancestral!',
    message:
      'Aí sim! Juntou a Vó Lindona e a tropa do Matusalém na mesma foto! 😂❤️ Passagem liberada!',
    frameClass: 'border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.55)]',
    badge: '👑 TROPA COMPLETA 👑',
    hearts: true,
  },
}

export function Stage2Photo({
  player,
  onComplete,
  onBackToMap,
}: Stage2PhotoProps) {
  const progress = usePlayerProgress(player.id)
  const fallbackDialogRef = useRef<HTMLDialogElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(
    progress.stage2PhotoDataUrl
  )
  const [resultCategory, setResultCategory] = useState<PhotoCategory | null>(
    progress.stage2Category
  )

  const approvedCategory =
    resultCategory && resultCategory !== 'no_older_person'
      ? resultCategory
      : null
  const isRejected = resultCategory === 'no_older_person'
  const rejectedCount = progress.stage2RejectedCount

  const openFallbackDialog = () => {
    const dialog = fallbackDialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }

  const approveWithCategory = (
    category: Exclude<PhotoCategory, 'no_older_person'>,
    photoUrl: string | null
  ) => {
    playSuccess()
    setResultCategory(category)
    setUploadError(null)
    savePlayerProgress(player.id, (prev) => ({
      ...prev,
      stage2PhotoDataUrl: photoUrl ?? prev.stage2PhotoDataUrl,
      stage2Category: category,
    }))
    completeStage(player.id, 2)
  }

  const handleFallbackDialogClose = () => {
    const dialog = fallbackDialogRef.current
    if (!dialog) return
    const choice = dialog.returnValue
    dialog.returnValue = ''

    if (choice === 'older_woman') {
      approveWithCategory('older_woman', previewDataUrl)
    } else if (choice === 'older_man') {
      approveWithCategory('older_man', previewDataUrl)
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadError(null)
    setResultCategory(null)
    setIsAnalyzing(true)

    try {
      const compressed = await compressPhotoFile(file)
      setPreviewDataUrl(compressed.thumbnailDataUrl)
      savePlayerProgress(player.id, (prev) => ({
        ...prev,
        stage2PhotoDataUrl: compressed.thumbnailDataUrl,
      }))

      const response = await fetch('/api/analyze-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed.apiBase64,
          mimeType: compressed.mimeType,
        }),
      })

      if (!response.ok) {
        openFallbackDialog()
        return
      }

      const data = (await response.json()) as AnalyzeApiResponse
      if (data.fallback || !data.category) {
        openFallbackDialog()
        return
      }

      if (data.category === 'no_older_person' || !data.hasOlderPerson) {
        playError()
        setResultCategory('no_older_person')
        savePlayerProgress(player.id, (prev) => ({
          ...prev,
          stage2PhotoDataUrl: compressed.thumbnailDataUrl,
          stage2Category: 'no_older_person',
          stage2RejectedCount: prev.stage2RejectedCount + 1,
        }))
        return
      }

      approveWithCategory(data.category, compressed.thumbnailDataUrl)
    } catch {
      if (previewDataUrl) {
        openFallbackDialog()
      } else {
        setUploadError(
          'Ops! Não conseguimos ler essa foto. Tenta tirar outra pela câmera!'
        )
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="pixel-panel space-y-4 p-5">
        <div>
          <p className="font-pixel text-[10px] uppercase text-amber-300">
            Fase 2 • Missão Mundo Real
          </p>
          <h2 className="mt-1 font-pixel text-sm leading-snug text-[#fff8e7]">
            Experiência ou Véice
          </h2>
          <p className="mt-2 text-2xl leading-snug text-slate-100">
            Para atravessar a Ponte Gelada, você precisa de sabedoria ancestral!
            Tire uma foto <strong className="text-amber-300">AGORA</strong> com
            uma das pessoas mais velhas da festa e suba aqui para liberar a
            ponte!
          </p>
        </div>

        {/* Inputs ocultos de forma acessível */}
        <input
          ref={cameraInputRef}
          id="stage2-camera-input"
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileChange}
          className="visually-hidden"
          aria-label="Tirar selfie com pessoa mais velha"
        />
        <input
          ref={galleryInputRef}
          id="stage2-gallery-input"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="visually-hidden"
          aria-label="Escolher foto da galeria"
        />

        {/* Estado aprovado */}
        {approvedCategory && (
          <div className="space-y-4">
            <div
              className={`relative mx-auto max-w-[280px] border-4 bg-[#091221] p-2 ${FEEDBACK_META[approvedCategory].frameClass}`}
            >
              {FEEDBACK_META[approvedCategory].hearts && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex justify-between px-1 pb-1 text-xl"
                >
                  <span className="animate-heart-float">❤️</span>
                  <span className="animate-heart-float">✨</span>
                  <span className="animate-heart-float">❤️</span>
                </div>
              )}

              {previewDataUrl ? (
                <Image
                  src={previewDataUrl}
                  alt="Foto com a relíquia da família"
                  width={360}
                  height={360}
                  unoptimized
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-slate-900 text-5xl">
                  📸
                </div>
              )}

              <p className="mt-2 text-center font-pixel text-[9px] text-amber-300">
                {FEEDBACK_META[approvedCategory].badge}
              </p>
            </div>

            <div className="pixel-panel-gold space-y-2 p-4 text-center">
              <div className="flex justify-center gap-3">
                {(approvedCategory === 'older_woman' ||
                  approvedCategory === 'group_mixed') && (
                  <PixelAvatar
                    characterId="vocleusa"
                    size={60}
                    className="border-amber-300"
                  />
                )}
                {(approvedCategory === 'older_man' ||
                  approvedCategory === 'group_mixed') && (
                  <PixelAvatar
                    characterId="vonilso"
                    size={60}
                    className="border-sky-300"
                  />
                )}
              </div>
              <p className="font-pixel text-[11px] text-emerald-300">
                ✅ {FEEDBACK_META[approvedCategory].title}
              </p>
              <p className="text-2xl leading-snug text-[#fff8e7]">
                {FEEDBACK_META[approvedCategory].message}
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
              Avançar no Mapa ▶
            </button>
          </div>
        )}

        {/* Estado carregando / analisando */}
        {isAnalyzing && (
          <div
            role="status"
            aria-live="polite"
            className="pixel-panel-dark space-y-3 p-5 text-center"
          >
            <div className="flex justify-center">
              <PixelAvatar
                characterId={TIU_JUH_PROFILE.id}
                size={64}
                className="animate-pixel-bounce"
              />
            </div>
            <p className="font-pixel text-[10px] leading-relaxed text-amber-300">
              Radar do Noel analisando sua foto...
            </p>
            <p className="text-xl text-slate-300">
              Verificando se tem Vó Lindona ou Matusalém por aí!
            </p>
          </div>
        )}

        {/* Estado rejeitado */}
        {!isAnalyzing && isRejected && (
          <div className="space-y-4">
            {previewDataUrl && (
              <div className="mx-auto max-w-[240px] border-4 border-rose-500 bg-[#091221] p-1.5">
                <Image
                  src={previewDataUrl}
                  alt="Foto enviada para verificação"
                  width={240}
                  height={240}
                  unoptimized
                  className="aspect-square w-full object-cover opacity-85"
                />
              </div>
            )}

            <div
              role="status"
              aria-live="polite"
              className="pixel-panel-festive flex items-start gap-3 p-3.5"
            >
              <PixelAvatar characterId={TIU_JUH_PROFILE.id} size={52} />
              <p className="text-xl leading-snug text-rose-100">
                Ei, tá tentando enrolar o Tiu Juh? Isso aí não é o Matusalém nem
                a Vó Lindona não... Tenta de novo com um veterano da família!
              </p>
            </div>
          </div>
        )}

        {uploadError && (
          <div
            role="status"
            aria-live="polite"
            className="pixel-panel-festive p-3 text-xl text-rose-100"
          >
            {uploadError}
          </div>
        )}

        {/* Botões de upload quando não está aprovado nem analisando */}
        {!isAnalyzing && !approvedCategory && (
          <div className="space-y-3 pt-1">
            {!isRejected && (
              <div className="flex items-center justify-center gap-4 pb-1">
                <div className="flex flex-col items-center gap-1">
                  <PixelAvatar
                    characterId="vocleusa"
                    size={68}
                    priority
                    className="border-amber-300"
                  />
                  <span className="font-pixel text-[8px] text-amber-200">
                    Vó Cleusa
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <PixelAvatar
                    characterId="vonilso"
                    size={68}
                    priority
                    className="border-sky-300"
                  />
                  <span className="font-pixel text-[8px] text-sky-200">
                    Vô Nilso
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                playClick()
                cameraInputRef.current?.click()
              }}
              className="pixel-btn pixel-btn-gold w-full"
            >
              📸 Tirar Foto Agora
            </button>

            <button
              type="button"
              onClick={() => {
                playClick()
                galleryInputRef.current?.click()
              }}
              className="pixel-btn pixel-btn-slate w-full text-[10px]"
            >
              🖼️ Ou escolher da galeria
            </button>

            {isRejected && rejectedCount >= 1 && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    approveWithCategory('older_man', previewDataUrl)
                  }}
                  className="text-lg text-slate-400 underline underline-offset-4 hover:text-amber-300"
                >
                  Juro que tem um veterano aí, libera!
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {!approvedCategory && (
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

      {/* Modal nativo de Fallback caso GEMINI_API_KEY não esteja configurada ou falhe */}
      <dialog
        ref={fallbackDialogRef}
        aria-labelledby="photo-fallback-title"
        onClose={handleFallbackDialogClose}
        className="pixel-dialog"
      >
        <div className="pixel-panel-gold space-y-4 p-5 text-center">
          <div className="flex justify-center gap-3">
            <PixelAvatar
              characterId="vocleusa"
              size={60}
              className="border-amber-300"
            />
            <PixelAvatar
              characterId="vonilso"
              size={60}
              className="border-sky-300"
            />
          </div>
          <h1
            id="photo-fallback-title"
            className="font-pixel text-xs leading-relaxed text-amber-300"
          >
            ❄️ Radar do Noel embaçado!
          </h1>
          <p className="text-2xl leading-snug text-[#fff8e7]">
            O radar do Noel tá embaçado de neve! Quem tá nessa foto com você?
          </p>

          <form method="dialog" className="space-y-3">
            <button
              type="submit"
              value="older_woman"
              autoFocus
              className="pixel-btn pixel-btn-red w-full text-[10px]"
            >
              A Vó Lindona (Vó Cleusa) ❤️
            </button>
            <button
              type="submit"
              value="older_man"
              className="pixel-btn pixel-btn-green w-full text-[10px]"
            >
              O Matusalém (Vô Nilso &amp; cia) 😂
            </button>
          </form>
        </div>
      </dialog>
    </div>
  )
}
