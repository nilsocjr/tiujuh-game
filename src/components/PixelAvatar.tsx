'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { PlayerId } from '@/config/players'

export type CharacterId =
  | PlayerId
  | 'tiujuh'
  | 'tiafabe'
  | 'silvio'
  | 'vocleusa'
  | 'vonilso'

interface PixelAvatarProps {
  characterId: CharacterId
  size?: number
  alt?: string
  className?: string
  priority?: boolean
}

function PixelFallbackSvg({
  characterId,
  size,
  label,
}: {
  characterId: CharacterId
  size: number
  label: string
}) {
  if (characterId === 'biel') {
    // Biel: Gorro do Noel por cima de capacete de motocross verde/laranja
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#0f291e" />
        {/* Gorro de Noel */}
        <rect x="4" y="1" width="7" height="2" fill="#dc2626" />
        <rect x="3" y="2" width="9" height="2" fill="#dc2626" />
        <rect x="11" y="2" width="2" height="2" fill="#dc2626" />
        <rect x="12" y="3" width="2" height="2" fill="#fff8e7" />
        <rect x="3" y="4" width="10" height="1" fill="#fff8e7" />
        {/* Capacete motocross verde */}
        <rect x="3" y="5" width="10" height="4" fill="#16a34a" />
        <rect x="2" y="6" width="12" height="3" fill="#22c55e" />
        {/* Viseira / Óculos */}
        <rect x="4" y="6" width="8" height="3" fill="#0f172a" />
        <rect x="5" y="7" width="3" height="1" fill="#38bdf8" />
        <rect x="9" y="7" width="2" height="1" fill="#fde047" />
        {/* Queixeira laranja lama */}
        <rect x="4" y="9" width="8" height="2" fill="#ea580c" />
        <rect x="6" y="10" width="4" height="1" fill="#0f172a" />
        {/* Camisa motocross */}
        <rect x="2" y="11" width="12" height="5" fill="#15803d" />
        <rect x="5" y="11" width="6" height="5" fill="#ea580c" />
        <rect x="7" y="12" width="2" height="3" fill="#fff8e7" />
        <rect x="2" y="11" width="2" height="5" fill="#0f172a" opacity="0.25" />
      </svg>
    )
  }

  if (characterId === 'gaby') {
    // Gaby: Gorro natalino, cachecol vinho/dourado e varinha mágica brilhando
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#240b18" />
        {/* Gorro de Noel */}
        <rect x="4" y="1" width="6" height="2" fill="#dc2626" />
        <rect x="3" y="2" width="8" height="2" fill="#be123c" />
        <rect x="10" y="2" width="2" height="2" fill="#be123c" />
        <rect x="11" y="3" width="2" height="2" fill="#fff8e7" />
        <rect x="3" y="4" width="9" height="1" fill="#fff8e7" />
        {/* Cabelo castanho */}
        <rect x="3" y="5" width="9" height="6" fill="#451a03" />
        <rect x="2" y="6" width="1" height="5" fill="#451a03" />
        <rect x="12" y="6" width="1" height="4" fill="#451a03" />
        {/* Rosto */}
        <rect x="4" y="5" width="7" height="5" fill="#fed7aa" />
        <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="6" y="9" width="3" height="1" fill="#be123c" />
        {/* Cachecol Hogwarts vinho & dourado */}
        <rect x="3" y="10" width="9" height="2" fill="#9f1239" />
        <rect x="5" y="10" width="2" height="2" fill="#f59e0b" />
        <rect x="9" y="10" width="2" height="2" fill="#f59e0b" />
        <rect x="4" y="12" width="2" height="3" fill="#f59e0b" />
        <rect x="4" y="13" width="2" height="1" fill="#9f1239" />
        {/* Capa */}
        <rect x="2" y="12" width="10" height="4" fill="#1e1b4b" />
        <rect x="4" y="12" width="2" height="4" fill="#f59e0b" />
        {/* Varinha + faíscas */}
        <rect x="12" y="7" width="1" height="7" fill="#78350f" />
        <rect x="12" y="5" width="2" height="2" fill="#fde047" />
        <rect x="14" y="4" width="1" height="1" fill="#fef08a" />
        <rect x="11" y="4" width="1" height="1" fill="#fef08a" />
        <rect x="14" y="7" width="1" height="1" fill="#fef08a" />
      </svg>
    )
  }

  if (characterId === 'kalleo') {
    // Kalleo: Chapéu de palha com azevinho natalino e colete pirata vermelho
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#0b2239" />
        {/* Chapéu de palha */}
        <rect x="4" y="2" width="8" height="2" fill="#facc15" />
        <rect x="3" y="3" width="10" height="2" fill="#eab308" />
        <rect x="3" y="4" width="10" height="1" fill="#dc2626" />
        <rect x="1" y="5" width="14" height="1" fill="#facc15" />
        {/* Azevinho natalino no chapéu */}
        <rect x="10" y="3" width="2" height="1" fill="#16a34a" />
        <rect x="11" y="4" width="1" height="1" fill="#ef4444" />
        {/* Cabelo */}
        <rect x="4" y="6" width="8" height="2" fill="#0f172a" />
        {/* Rosto */}
        <rect x="4" y="6" width="8" height="5" fill="#fed7aa" />
        <rect x="4" y="6" width="8" height="1" fill="#0f172a" />
        <rect x="5" y="8" width="1" height="1" fill="#0f172a" />
        <rect x="10" y="8" width="1" height="1" fill="#0f172a" />
        <rect x="6" y="10" width="4" height="1" fill="#fff8e7" />
        {/* Colete pirata vermelho */}
        <rect x="2" y="11" width="12" height="5" fill="#dc2626" />
        <rect x="6" y="11" width="4" height="5" fill="#fed7aa" />
        <rect x="5" y="12" width="1" height="1" fill="#facc15" />
        <rect x="5" y="14" width="1" height="1" fill="#facc15" />
        <rect x="10" y="12" width="1" height="1" fill="#facc15" />
        <rect x="10" y="14" width="1" height="1" fill="#facc15" />
        {/* Faixa amarela */}
        <rect x="3" y="15" width="10" height="1" fill="#0ea5e9" />
      </svg>
    )
  }

  if (characterId === 'aimi') {
    // Aimi: Princesa da Disney natalina com tiara dourada, vestido rosa/dourado e magia de Natal
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#2a0e38" />
        {/* Brilhos mágicos */}
        <rect x="1" y="2" width="1" height="1" fill="#fef08a" />
        <rect x="14" y="3" width="1" height="1" fill="#fef08a" />
        <rect x="13" y="1" width="1" height="1" fill="#fbcfe8" />
        {/* Tiara / Coroa dourada */}
        <rect x="5" y="2" width="1" height="2" fill="#facc15" />
        <rect x="7" y="1" width="2" height="3" fill="#fde047" />
        <rect x="10" y="2" width="1" height="2" fill="#facc15" />
        <rect x="4" y="3" width="8" height="2" fill="#facc15" />
        <rect x="7" y="3" width="2" height="1" fill="#ec4899" />
        {/* Cabelo de princesa */}
        <rect x="3" y="5" width="10" height="6" fill="#5c2d16" />
        <rect x="2" y="6" width="1" height="6" fill="#5c2d16" />
        <rect x="13" y="6" width="1" height="6" fill="#5c2d16" />
        {/* Rosto sorridente com bochechas rosadas */}
        <rect x="4" y="5" width="8" height="5" fill="#fed7aa" />
        <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="4" y="8" width="1" height="1" fill="#f9a8d4" />
        <rect x="11" y="8" width="1" height="1" fill="#f9a8d4" />
        <rect x="6" y="9" width="4" height="1" fill="#db2777" />
        {/* Gola natalina branca */}
        <rect x="3" y="10" width="10" height="2" fill="#fff8e7" />
        {/* Vestido de princesa rosa e dourado */}
        <rect x="2" y="12" width="12" height="4" fill="#ec4899" />
        <rect x="5" y="11" width="6" height="5" fill="#f472b6" />
        <rect x="7" y="11" width="2" height="5" fill="#fde047" />
        <rect x="3" y="12" width="2" height="4" fill="#db2777" />
        <rect x="11" y="12" width="2" height="4" fill="#db2777" />
        <rect x="6" y="14" width="4" height="1" fill="#fbcfe8" />
      </svg>
    )
  }

  if (characterId === 'tiafabe') {
    // Tia Fabs: Gorro de Noel, cabelo loiro/ruivo dividido, camisa azul listrada e presente
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#3b1532" />
        {/* Gorro de Noel */}
        <rect x="4" y="1" width="7" height="2" fill="#dc2626" />
        <rect x="3" y="2" width="9" height="2" fill="#dc2626" />
        <rect x="11" y="2" width="2" height="2" fill="#dc2626" />
        <rect x="12" y="3" width="2" height="2" fill="#fff8e7" />
        <rect x="3" y="4" width="10" height="1" fill="#fff8e7" />
        {/* Cabelo metade loiro, metade castanho/ruivo */}
        <rect x="2" y="5" width="5" height="5" fill="#fde68a" />
        <rect x="9" y="5" width="5" height="5" fill="#9a3412" />
        {/* Rosto */}
        <rect x="4" y="5" width="8" height="5" fill="#e8b08a" />
        <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="6" y="9" width="4" height="1" fill="#be123c" />
        {/* Camisa azul */}
        <rect x="2" y="10" width="12" height="6" fill="#60a5fa" />
        <rect x="6" y="10" width="4" height="6" fill="#1e293b" />
        {/* Presente natalino vermelho */}
        <rect x="5" y="12" width="6" height="4" fill="#dc2626" />
        <rect x="7" y="12" width="2" height="4" fill="#fde047" />
        <rect x="5" y="13" width="6" height="1" fill="#fde047" />
      </svg>
    )
  }

  if (characterId === 'silvio') {
    // Silvio Santos: topete clássico, sorrisão, terno escuro, gravata vermelha e microfone no peito
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#0b1f5c" />
        {/* Brilhos dourados de palco */}
        <rect x="1" y="1" width="1" height="1" fill="#fde047" />
        <rect x="14" y="2" width="1" height="1" fill="#fde047" />
        {/* Topete clássico */}
        <rect x="4" y="1" width="8" height="2" fill="#e2e8f0" />
        <rect x="3" y="2" width="10" height="2" fill="#cbd5e1" />
        <rect x="3" y="3" width="1" height="3" fill="#94a3b8" />
        <rect x="12" y="3" width="1" height="3" fill="#94a3b8" />
        {/* Rosto bronzeado + sorrisão */}
        <rect x="4" y="4" width="8" height="6" fill="#f1b890" />
        <rect x="5" y="6" width="1" height="1" fill="#0f172a" />
        <rect x="10" y="6" width="1" height="1" fill="#0f172a" />
        <rect x="5" y="8" width="6" height="1" fill="#fff8e7" />
        <rect x="6" y="9" width="4" height="1" fill="#c2410c" />
        {/* Terno escuro + camisa branca + gravata vermelha */}
        <rect x="2" y="10" width="12" height="6" fill="#1e293b" />
        <rect x="6" y="10" width="4" height="6" fill="#f8fafc" />
        <rect x="7" y="10" width="2" height="5" fill="#dc2626" />
        {/* Lapelas */}
        <rect x="4" y="10" width="2" height="4" fill="#334155" />
        <rect x="10" y="10" width="2" height="4" fill="#334155" />
        {/* Icônico microfone prateado no peito */}
        <rect x="7" y="11" width="2" height="2" fill="#cbd5e1" />
        <rect x="8" y="12" width="1" height="1" fill="#0f172a" />
        <rect x="7" y="13" width="1" height="3" fill="#64748b" />
      </svg>
    )
  }

  if (characterId === 'vocleusa') {
    // Vó Cleusa: coque grisalho, óculos, sorriso acolhedor, corações dourados e casaco natalino
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#4a1d2e" />
        {/* Corações / brilhos */}
        <rect x="1" y="2" width="1" height="1" fill="#fde047" />
        <rect x="14" y="2" width="1" height="1" fill="#fb7185" />
        {/* Coque grisalho */}
        <rect x="5" y="1" width="6" height="2" fill="#e2e8f0" />
        <rect x="4" y="2" width="8" height="3" fill="#cbd5e1" />
        <rect x="3" y="4" width="10" height="4" fill="#f1f5f9" />
        {/* Rosto simpático */}
        <rect x="4" y="5" width="8" height="5" fill="#f5cba7" />
        {/* Óculos */}
        <rect x="4" y="6" width="3" height="2" fill="#7c2d12" />
        <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
        <rect x="7" y="7" width="2" height="1" fill="#7c2d12" />
        <rect x="9" y="6" width="3" height="2" fill="#7c2d12" />
        <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
        {/* Bochechas e sorriso */}
        <rect x="4" y="8" width="1" height="1" fill="#f9a8d4" />
        <rect x="11" y="8" width="1" height="1" fill="#f9a8d4" />
        <rect x="6" y="9" width="4" height="1" fill="#be123c" />
        {/* Colar de pérolas + casaco vermelho natalino */}
        <rect x="2" y="11" width="12" height="5" fill="#b91c1c" />
        <rect x="5" y="10" width="6" height="2" fill="#fff8e7" />
        <rect x="7" y="12" width="2" height="4" fill="#f8fafc" />
        <rect x="6" y="12" width="1" height="1" fill="#fde047" />
        <rect x="9" y="12" width="1" height="1" fill="#fde047" />
      </svg>
    )
  }

  if (characterId === 'vonilso') {
    // Vô Nilso: gorro de Noel, boné, óculos, barba grisalha e camisa tricolor do Grêmio
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect width="16" height="16" fill="#102d4d" />
        {/* Gorro de Noel */}
        <rect x="4" y="1" width="7" height="2" fill="#dc2626" />
        <rect x="3" y="2" width="9" height="2" fill="#dc2626" />
        <rect x="11" y="2" width="2" height="2" fill="#dc2626" />
        <rect x="12" y="3" width="2" height="2" fill="#fff8e7" />
        <rect x="3" y="4" width="10" height="1" fill="#fff8e7" />
        {/* Aba do boné */}
        <rect x="4" y="5" width="8" height="1" fill="#1e293b" />
        {/* Rosto + óculos + barba grisalha */}
        <rect x="4" y="6" width="8" height="4" fill="#e8b08a" />
        <rect x="4" y="6" width="3" height="2" fill="#0f172a" />
        <rect x="5" y="7" width="1" height="1" fill="#cbd5e1" />
        <rect x="7" y="7" width="2" height="1" fill="#0f172a" />
        <rect x="9" y="6" width="3" height="2" fill="#0f172a" />
        <rect x="10" y="7" width="1" height="1" fill="#cbd5e1" />
        <rect x="4" y="9" width="8" height="2" fill="#cbd5e1" />
        <rect x="6" y="9" width="4" height="1" fill="#fff8e7" />
        {/* Camisa tricolor (azul, preto, branco) */}
        <rect x="2" y="11" width="12" height="5" fill="#0ea5e9" />
        <rect x="4" y="11" width="2" height="5" fill="#0f172a" />
        <rect x="6" y="11" width="1" height="5" fill="#ffffff" />
        <rect x="9" y="11" width="1" height="5" fill="#ffffff" />
        <rect x="10" y="11" width="2" height="5" fill="#0f172a" />
      </svg>
    )
  }

  // Tiu Juh: Gorro do Noel, óculos escuros e baú dourado brilhante
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      className="block"
    >
      <rect width="16" height="16" fill="#231709" />
      {/* Gorro de Noel */}
      <rect x="4" y="1" width="7" height="2" fill="#dc2626" />
      <rect x="3" y="2" width="9" height="2" fill="#dc2626" />
      <rect x="11" y="2" width="2" height="2" fill="#dc2626" />
      <rect x="12" y="3" width="2" height="2" fill="#fff8e7" />
      <rect x="3" y="4" width="10" height="1" fill="#fff8e7" />
      {/* Rosto */}
      <rect x="4" y="5" width="8" height="6" fill="#f5c6a5" />
      {/* Óculos escuros estilosos */}
      <rect x="3" y="6" width="10" height="2" fill="#09090b" />
      <rect x="4" y="6" width="3" height="2" fill="#18181b" />
      <rect x="9" y="6" width="3" height="2" fill="#18181b" />
      <rect x="4" y="6" width="1" height="1" fill="#fde047" />
      <rect x="9" y="6" width="1" height="1" fill="#fde047" />
      {/* Barba leve + sorrisão */}
      <rect x="5" y="9" width="6" height="1" fill="#fff8e7" />
      <rect x="4" y="10" width="8" height="1" fill="#3f2d21" />
      {/* Roupa natalina */}
      <rect x="2" y="11" width="12" height="5" fill="#b91c1c" />
      <rect x="7" y="11" width="2" height="5" fill="#fff8e7" />
      {/* Mini baú dourado */}
      <rect x="9" y="11" width="6" height="4" fill="#b45309" />
      <rect x="9" y="11" width="6" height="1" fill="#fde047" />
      <rect x="11" y="12" width="2" height="2" fill="#fde047" />
      <rect x="14" y="9" width="1" height="1" fill="#fef08a" />
      <rect x="10" y="9" width="1" height="1" fill="#fef08a" />
    </svg>
  )
}

const DEFAULT_LABELS: Record<CharacterId, string> = {
  biel: 'Avatar pixel art do Biel',
  gaby: 'Avatar pixel art da Gaby',
  kalleo: 'Avatar pixel art do Kalleo',
  aimi: 'Avatar pixel art da Princesa Aimi',
  tiujuh: 'Avatar pixel art do Tiu Juh',
  tiafabe: 'Avatar pixel art da Tia Fabs',
  silvio: 'Avatar pixel art do Silvio Santos',
  vocleusa: 'Avatar pixel art da Vó Cleusa',
  vonilso: 'Avatar pixel art do Vô Nilso',
}

const AVATAR_BG_CLASSES: Record<CharacterId, string> = {
  biel: 'bg-[#173b2b]',
  gaby: 'bg-[#3b1325]',
  kalleo: 'bg-[#123859]',
  aimi: 'bg-[#451842]',
  tiujuh: 'bg-[#572911]',
  tiafabe: 'bg-[#3b1532]',
  silvio: 'bg-[#0b1f5c]',
  vocleusa: 'bg-[#4a1d2e]',
  vonilso: 'bg-[#102d4d]',
}

export function PixelAvatar({
  characterId,
  size = 80,
  alt,
  className = '',
  priority = false,
}: PixelAvatarProps) {
  const [failedCharacterId, setFailedCharacterId] = useState<CharacterId | null>(null)
  const imageFailed =
    characterId === 'silvio' || failedCharacterId === characterId
  const label = alt ?? DEFAULT_LABELS[characterId]

  return (
    <div
      className={`relative shrink-0 overflow-hidden border-4 border-[#fff8e7] ${AVATAR_BG_CLASSES[characterId]} shadow-[0_4px_0_#060c17] ${className}`}
      style={{ width: size, height: size }}
    >
      {imageFailed ? (
        <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full">
          <PixelFallbackSvg characterId={characterId} size={size} label={label} />
        </div>
      ) : (
        <Image
          key={characterId}
          src={`/avatars/${characterId}.png`}
          alt={label}
          width={size}
          height={size}
          unoptimized
          priority={priority}
          className="h-full w-full object-cover pixel-rendering"
          onError={() => setFailedCharacterId(characterId)}
        />
      )}
    </div>
  )
}
