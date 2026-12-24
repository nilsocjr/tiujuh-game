'use client'

import { useEffect, useRef, useState } from 'react'
import { STAGES } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import { playClick, playEnterStage, playMapStep } from '@/lib/sfx'
import type { PlayerProgress, StageNumber } from '@/lib/storage'

interface Point {
  x: number
  y: number
}

interface WalkRequest {
  id: number
  waypoints: Point[]
}

interface MarioWorldMapProps {
  player: PlayerConfig
  progress: PlayerProgress
  autoWalkFromStage: StageNumber | null
  onSelectStage: (stage: StageNumber) => void
}

const VIEW_W = 360
const VIEW_H = 450

const NODE_COORDS: Record<StageNumber, Point> = {
  1: { x: 74, y: 386 },
  2: { x: 284, y: 314 },
  3: { x: 76, y: 226 },
  4: { x: 284, y: 150 },
  5: { x: 180, y: 74 },
}

const SHORT_LABELS: Record<StageNumber, string> = {
  1: 'F1',
  2: 'F2',
  3: 'F3',
  4: 'F4',
  5: 'FINAL',
}

// Segmentos da estrada (do estágio N para N+1) para o personagem seguir sempre a trilha
const ROAD_SEGMENTS: Record<1 | 2 | 3 | 4, Point[]> = {
  1: [
    { x: 74, y: 386 },
    { x: 196, y: 386 },
    { x: 284, y: 344 },
    { x: 284, y: 314 },
  ],
  2: [
    { x: 284, y: 314 },
    { x: 234, y: 276 },
    { x: 126, y: 276 }, // Travessia pela Ponte Gelada
    { x: 76, y: 248 },
    { x: 76, y: 226 },
  ],
  3: [
    { x: 76, y: 226 },
    { x: 76, y: 174 },
    { x: 194, y: 174 },
    { x: 284, y: 150 },
  ],
  4: [
    { x: 284, y: 150 },
    { x: 284, y: 108 },
    { x: 180, y: 108 },
    { x: 180, y: 74 },
  ],
}

function segmentToPath(points: Point[]): string {
  return points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ')
}

function buildWaypoints(fromStage: StageNumber, toStage: StageNumber): Point[] {
  if (fromStage === toStage) return [NODE_COORDS[toStage]]

  const route: Point[] = []
  if (toStage > fromStage) {
    for (let s = fromStage; s < toStage; s += 1) {
      const seg = ROAD_SEGMENTS[s as 1 | 2 | 3 | 4]
      for (let i = 1; i < seg.length; i += 1) {
        route.push(seg[i])
      }
    }
  } else {
    for (let s = fromStage - 1; s >= toStage; s -= 1) {
      const seg = ROAD_SEGMENTS[s as 1 | 2 | 3 | 4]
      for (let i = seg.length - 2; i >= 0; i -= 1) {
        route.push(seg[i])
      }
    }
  }
  return route
}

function PixelSnowPine({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="7" y="19" width="4" height="6" fill="#78350f" />
      {/* Copa nevada em camadas */}
      <rect x="1" y="14" width="16" height="5" fill="#14532d" />
      <rect x="2" y="13" width="14" height="2" fill="#f8fafc" />
      <rect x="3" y="9" width="12" height="5" fill="#15803d" />
      <rect x="4" y="8" width="10" height="2" fill="#f8fafc" />
      <rect x="5" y="4" width="8" height="5" fill="#166534" />
      <rect x="6" y="1" width="6" height="4" fill="#ffffff" />
      {/* Bolinhas de Natal */}
      <rect x="4" y="16" width="2" height="2" fill="#ef4444" />
      <rect x="12" y="15" width="2" height="2" fill="#fde047" />
      <rect x="9" y="10" width="2" height="2" fill="#38bdf8" />
    </g>
  )
}

function PixelGiftBlock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="18" height="18" fill="#7f1d1d" />
      <rect x="1" y="1" width="16" height="16" fill="#dc2626" />
      <rect x="7" y="1" width="4" height="16" fill="#fbbf24" />
      <rect x="1" y="7" width="16" height="4" fill="#fbbf24" />
      <rect x="5" y="-2" width="3" height="3" fill="#fde047" />
      <rect x="10" y="-2" width="3" height="3" fill="#fde047" />
    </g>
  )
}

function PixelSnowman({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Sombra */}
      <ellipse cx="10" cy="28" rx="8" ry="2.5" fill="#64748b" opacity="0.4" />
      {/* Corpo */}
      <rect x="4" y="17" width="12" height="11" rx="3" fill="#ffffff" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* Botões */}
      <rect x="9" y="20" width="2" height="2" fill="#0f172a" />
      <rect x="9" y="24" width="2" height="2" fill="#0f172a" />
      {/* Cachecol vermelho */}
      <rect x="4" y="15" width="12" height="3" fill="#dc2626" />
      <rect x="12" y="17" width="3" height="5" fill="#b91c1c" />
      {/* Cabeça */}
      <rect x="5" y="7" width="10" height="9" rx="3" fill="#ffffff" stroke="#1e3a8a" strokeWidth="1.5" />
      <rect x="7" y="10" width="2" height="2" fill="#0f172a" />
      <rect x="11" y="10" width="2" height="2" fill="#0f172a" />
      {/* Nariz de cenoura */}
      <rect x="9" y="12" width="4" height="2" fill="#f97316" />
      {/* Gorro de Noel */}
      <rect x="4" y="5" width="12" height="3" fill="#f1f5f9" />
      <rect x="5" y="2" width="9" height="4" fill="#dc2626" />
      <rect x="13" y="3" width="3" height="3" fill="#ffffff" />
    </g>
  )
}

function PixelIgloo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="22" cy="24" rx="22" ry="4" fill="#64748b" opacity="0.35" />
      <path
        d="M 2 24 A 20 20 0 0 1 42 24 Z"
        fill="#f8fafc"
        stroke="#1e3a8a"
        strokeWidth="2"
      />
      {/* Linhas dos blocos de gelo */}
      <path d="M 6 14 L 38 14" stroke="#93c5fd" strokeWidth="1.5" />
      <path d="M 10 8 L 34 8" stroke="#93c5fd" strokeWidth="1.5" />
      <path d="M 16 14 L 16 24" stroke="#93c5fd" strokeWidth="1.5" />
      <path d="M 28 14 L 28 24" stroke="#93c5fd" strokeWidth="1.5" />
      {/* Entrada do iglu */}
      <path
        d="M 15 24 L 15 17 A 7 7 0 0 1 29 17 L 29 24 Z"
        fill="#1e3a8a"
        stroke="#e0f2fe"
        strokeWidth="1.5"
      />
      <rect x="18" y="19" width="8" height="5" fill="#0c192c" />
    </g>
  )
}

function PixelCandyCane({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y}) ${flip ? 'scale(-1, 1)' : ''}`}>
      <rect x="2" y="4" width="4" height="16" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
      <rect x="2" y="7" width="4" height="3" fill="#dc2626" />
      <rect x="2" y="13" width="4" height="3" fill="#dc2626" />
      <path d="M 2 5 A 5 5 0 0 1 12 5 L 12 8 L 8 8 L 8 5 A 1.5 1.5 0 0 0 6 5 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="1" />
    </g>
  )
}

function NorthPolePost({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="10" y="6" width="8" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="10" y="11" width="8" height="5" fill="#dc2626" />
      <rect x="10" y="21" width="8" height="5" fill="#dc2626" />
      <rect x="10" y="31" width="8" height="5" fill="#dc2626" />
      <rect x="10" y="41" width="8" height="5" fill="#dc2626" />
      {/* Globo dourado no topo */}
      <circle cx="14" cy="5" r="5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="12.5" cy="3.5" r="1.5" fill="#fef08a" />
      {/* Placa NORTE */}
      <rect x="-2" y="14" width="32" height="11" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="1.5" />
      <text
        x="14"
        y="22"
        textAnchor="middle"
        fontSize="6.5"
        fontWeight="900"
        fill="#fef08a"
        fontFamily="monospace"
      >
        NORTE
      </text>
    </g>
  )
}

function PixelSantaSleigh({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Patins dourados */}
      <path d="M 2 20 L 36 20 Q 42 20 42 14" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="8" y="16" width="3" height="4" fill="#b45309" />
      <rect x="28" y="16" width="3" height="4" fill="#b45309" />
      {/* Corpo vermelho do trenó */}
      <path d="M 4 16 L 34 16 L 34 9 L 26 9 L 22 12 L 10 12 L 6 7 L 2 7 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="10" y="7" width="8" height="6" fill="#16a34a" stroke="#fde047" strokeWidth="1" />
      <rect x="19" y="5" width="7" height="7" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
    </g>
  )
}

function GlacierHill({
  x,
  y,
  w,
  h,
}: {
  x: number
  y: number
  w: number
  h: number
}) {
  const rx = w / 2
  const eyeY = y + h * 0.46
  return (
    <g>
      <path
        d={`M ${x} ${y + h} A ${rx} ${h} 0 0 1 ${x + w} ${y + h} Z`}
        fill="#93c5fd"
        stroke="#1e3a8a"
        strokeWidth="2"
      />
      <path
        d={`M ${x + w * 0.14} ${y + h * 0.36} Q ${x + rx} ${y - h * 0.08} ${x + w * 0.86} ${y + h * 0.36} Q ${x + rx} ${y + h * 0.25} ${x + w * 0.14} ${y + h * 0.36} Z`}
        fill="#ffffff"
      />
      {/* Olhinhos clássicos estilo Super Mario */}
      <rect x={x + rx - 6} y={eyeY} width="3" height="9" fill="#0f172a" />
      <rect x={x + rx + 3} y={eyeY} width="3" height="9" fill="#0f172a" />
    </g>
  )
}

function NorthPoleWorkshopCastle({ wonAll }: { wonAll: boolean }) {
  return (
    <g transform="translate(132, 4)">
      {/* Torres laterais com listras natalinas */}
      <rect x="4" y="18" width="20" height="40" fill="#b91c1c" stroke="#0f172a" strokeWidth="2" />
      <rect x="72" y="18" width="20" height="40" fill="#b91c1c" stroke="#0f172a" strokeWidth="2" />
      <rect x="4" y="34" width="20" height="4" fill="#ffffff" />
      <rect x="72" y="34" width="20" height="4" fill="#ffffff" />
      {/* Corpo central da Oficina/Castelo */}
      <rect x="22" y="10" width="52" height="48" fill="#991b1b" stroke="#0f172a" strokeWidth="2" />
      <rect x="22" y="22" width="52" height="4" fill="#f59e0b" />
      {/* Ameias cheias de neve */}
      <rect x="2" y="12" width="7" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="14" y="12" width="7" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="20" y="4" width="9" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="35" y="4" width="9" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="52" y="4" width="9" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="67" y="4" width="9" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="75" y="12" width="7" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="87" y="12" width="7" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      {/* Janelas iluminadas */}
      <rect x="30" y="28" width="7" height="9" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="59" y="28" width="7" height="9" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
      {/* Portão dourado em arco */}
      <path d="M 35 58 L 35 42 A 13 13 0 0 1 61 42 L 61 58 Z" fill="#0f172a" />
      <rect x="42" y="45" width="12" height="8" fill="#fbbf24" />
      {/* Bandeira no topo */}
      <rect x="47" y="-5" width="2" height="12" fill="#e2e8f0" />
      <polygon
        points="49,-5 65,0 49,5"
        fill={wonAll ? '#facc15' : '#22c55e'}
      />
    </g>
  )
}

export function MarioWorldMap({
  player,
  progress,
  autoWalkFromStage,
  onSelectStage,
}: MarioWorldMapProps) {
  const shouldAutoWalk =
    autoWalkFromStage !== null &&
    autoWalkFromStage !== progress.unlockedStage &&
    progress.unlockedStage <= 5

  const [activeStage, setActiveStage] = useState<StageNumber>(
    progress.unlockedStage
  )
  const [walkerPos, setWalkerPos] = useState<Point>(() =>
    shouldAutoWalk && autoWalkFromStage
      ? NODE_COORDS[autoWalkFromStage]
      : NODE_COORDS[progress.unlockedStage]
  )
  const [isWalking, setIsWalking] = useState<boolean>(shouldAutoWalk)
  const [hopOffset, setHopOffset] = useState<number>(0)
  const [facingLeft, setFacingLeft] = useState<boolean>(false)
  const [walkRequest, setWalkRequest] = useState<WalkRequest | null>(() =>
    shouldAutoWalk && autoWalkFromStage
      ? {
          id: 1,
          waypoints: buildWaypoints(autoWalkFromStage, progress.unlockedStage),
        }
      : null
  )

  const walkerPosRef = useRef<Point>(walkerPos)
  const walkIdRef = useRef<number>(shouldAutoWalk ? 1 : 0)

  useEffect(() => {
    walkerPosRef.current = walkerPos
  }, [walkerPos])

  useEffect(() => {
    if (!walkRequest || walkRequest.waypoints.length === 0) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let stopped = false
    let wpIndex = 0
    let lastTs = performance.now()
    let stepSoundAcc = 0
    let totalWalkTime = 0
    let currentX = walkerPosRef.current.x
    let currentY = walkerPosRef.current.y
    const speed = reducedMotion ? 900 : 310

    const tick = (ts: number) => {
      if (stopped) return
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      totalWalkTime += dt
      stepSoundAcc += dt

      const target = walkRequest.waypoints[wpIndex]
      const dx = target.x - currentX
      const dy = target.y - currentY
      const dist = Math.hypot(dx, dy)

      if (Math.abs(dx) > 1) {
        setFacingLeft(dx < 0)
      }

      const stepDist = speed * dt
      if (dist <= stepDist) {
        currentX = target.x
        currentY = target.y
        wpIndex += 1
      } else {
        currentX += (dx / dist) * stepDist
        currentY += (dy / dist) * stepDist
      }

      walkerPosRef.current = { x: currentX, y: currentY }
      setWalkerPos({ x: currentX, y: currentY })

      if (!reducedMotion) {
        setHopOffset(Math.abs(Math.sin(totalWalkTime * 16)) * 8)
      }

      if (stepSoundAcc >= 0.13) {
        stepSoundAcc = 0
        playMapStep()
      }

      if (wpIndex >= walkRequest.waypoints.length) {
        stopped = true
        setIsWalking(false)
        setHopOffset(0)
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      stopped = true
      cancelAnimationFrame(rafId)
    }
  }, [walkRequest])

  const walkToStage = (targetStage: StageNumber) => {
    if (targetStage > progress.unlockedStage) return
    if (targetStage === activeStage && !isWalking) {
      playEnterStage()
      onSelectStage(targetStage)
      return
    }

    const waypoints = buildWaypoints(activeStage, targetStage)
    setActiveStage(targetStage)
    setIsWalking(true)
    walkIdRef.current += 1
    setWalkRequest({ id: walkIdRef.current, waypoints })
  }

  const moveStep = (delta: -1 | 1) => {
    const next = activeStage + delta
    if (next < 1 || next > progress.unlockedStage) return
    playClick()
    walkToStage(next as StageNumber)
  }

  const activeStageDef =
    STAGES.find((s) => s.number === activeStage) ?? STAGES[0]
  const activeCompleted = progress.completedStages.includes(activeStage)
  const wonAll = progress.completedStages.includes(5)

  return (
    <section aria-labelledby="map-heading" className="space-y-3">
      <div className="text-center">
        <h1
          id="map-heading"
          className="font-pixel text-xs leading-relaxed text-amber-300"
        >
          🧭 Mapa do Polo Norte
        </h1>
        <p className="text-lg text-slate-200">{player.themeName}</p>
      </div>

      {/* Palco 2D estilo Super Mario no Polo Norte */}
      <div className="relative mx-auto aspect-[36/45] w-full overflow-hidden border-4 border-[#fff8e7] bg-[#0f295c] shadow-[0_0_0_4px_#091221,0_8px_0_4px_#060c17]">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="block h-full w-full"
        >
          <defs>
            <linearGradient id="polarSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#061026" />
              <stop offset="100%" stopColor="#0f295c" />
            </linearGradient>
            <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eff6ff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
          </defs>

          {/* Céu Ártico + Aurora Boreal */}
          <rect x="0" y="0" width={VIEW_W} height="122" fill="url(#polarSky)" />
          <path
            d="M -10 56 Q 60 22 140 50 T 290 34 T 370 52 L 370 72 Q 290 54 140 72 T -10 74 Z"
            fill="#34d399"
            opacity="0.28"
          />
          <path
            d="M -10 38 Q 90 12 190 42 T 370 24 L 370 40 Q 220 56 110 34 T -10 52 Z"
            fill="#38bdf8"
            opacity="0.26"
          />
          <path
            d="M 10 24 Q 110 6 220 28 T 360 14 L 360 22 Q 220 38 110 16 T 10 32 Z"
            fill="#c084fc"
            opacity="0.22"
          />

          {/* Estrelas árticas */}
          <rect x="20" y="14" width="3" height="3" fill="#fef08a" />
          <rect x="64" y="34" width="2" height="2" fill="#ffffff" />
          <rect x="108" y="16" width="3" height="3" fill="#fde047" />
          <rect x="248" y="18" width="3" height="3" fill="#fef08a" />
          <rect x="298" y="36" width="2" height="2" fill="#ffffff" />
          <rect x="336" y="14" width="3" height="3" fill="#fde047" />

          {/* Planície de Neve e Gelo do Polo Norte */}
          <rect x="0" y="114" width={VIEW_W} height="336" fill="url(#snowGround)" />
          {/* Dunas / relevos de neve */}
          <ellipse cx="70" cy="180" rx="95" ry="26" fill="#bfdbfe" opacity="0.45" />
          <ellipse cx="290" cy="235" rx="90" ry="24" fill="#bfdbfe" opacity="0.42" />
          <ellipse cx="90" cy="360" rx="110" ry="30" fill="#bfdbfe" opacity="0.45" />
          <ellipse cx="280" cy="405" rx="105" ry="32" fill="#bfdbfe" opacity="0.5" />
          {/* Cristais de gelo cintilantes */}
          <rect x="34" y="200" width="4" height="4" fill="#ffffff" />
          <rect x="198" y="138" width="4" height="4" fill="#93c5fd" />
          <rect x="256" y="370" width="4" height="4" fill="#ffffff" />
          <rect x="128" y="424" width="5" height="5" fill="#93c5fd" />

          {/* Geleiras estilo Mario com olhinhos */}
          <GlacierHill x={8} y={76} w={74} h={46} />
          <GlacierHill x={278} y={72} w={74} h={50} />
          <GlacierHill x={144} y={182} w={68} h={44} />

          {/* Rio Ártico com blocos de gelo flutuantes */}
          <rect x="0" y="260" width={VIEW_W} height="34" fill="#0369a1" />
          <rect x="0" y="260" width={VIEW_W} height="4" fill="#e0f2fe" />
          <rect x="0" y="290" width={VIEW_W} height="4" fill="#0c4a6e" />
          {/* Blocos de gelo */}
          <rect x="14" y="270" width="26" height="10" fill="#e0f2fe" opacity="0.88" />
          <rect x="64" y="276" width="22" height="8" fill="#bae6fd" opacity="0.82" />
          <rect x="262" y="268" width="28" height="10" fill="#e0f2fe" opacity="0.88" />
          <rect x="314" y="277" width="26" height="8" fill="#bae6fd" opacity="0.82" />

          {/* Ponte Gelada com postes de bengala doce (F2 -> F3) */}
          <rect x="122" y="256" width="116" height="42" fill="#92400e" stroke="#0f172a" strokeWidth="2" />
          {[132, 148, 164, 180, 196, 212, 226].map((px) => (
            <rect key={px} x={px} y="260" width="3" height="34" fill="#78350f" />
          ))}
          <rect x="122" y="256" width="116" height="6" fill="#f8fafc" />
          <rect x="122" y="292" width="116" height="6" fill="#bae6fd" />
          {/* Postes listrados */}
          <rect x="119" y="251" width="7" height="12" fill="#dc2626" stroke="#0f172a" strokeWidth="1" />
          <rect x="119" y="255" width="7" height="3" fill="#ffffff" />
          <rect x="234" y="251" width="7" height="12" fill="#dc2626" stroke="#0f172a" strokeWidth="1" />
          <rect x="234" y="255" width="7" height="3" fill="#ffffff" />

          {/* Placa do Polo Norte + Iglu perto da Fase 1 */}
          <NorthPolePost x={16} y={358} />
          <PixelIgloo x={118} y={336} />

          {/* Presentes no lugar dos blocos ? */}
          <PixelGiftBlock x={196} y={348} />
          <PixelGiftBlock x={218} y={348} />

          {/* Trenó do Papai Noel perto da Fase 3 */}
          <PixelSantaSleigh x={14} y={196} />

          {/* Boneco de neve + Bengalas Doces */}
          <PixelSnowman x={238} y={392} />
          <PixelCandyCane x={312} y={338} />
          <PixelCandyCane x={38} y={298} flip />

          {/* Pinheiros cobertos de neve */}
          <PixelSnowPine x={320} y={368} />
          <PixelSnowPine x={14} y={302} />
          <PixelSnowPine x={320} y={198} />
          <PixelSnowPine x={10} y={142} />

          {/* Estradas do trenó (vermelho natalino desbloqueado / cinza gelo bloqueado) */}
          {([1, 2, 3, 4] as const).map((segIdx) => {
            const unlocked = progress.unlockedStage > segIdx
            const d = segmentToPath(ROAD_SEGMENTS[segIdx])
            return (
              <g key={segIdx}>
                <path
                  d={d}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={unlocked ? '#dc2626' : '#64748b'}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={unlocked ? '#fef08a' : '#e2e8f0'}
                  strokeWidth="3"
                  strokeDasharray="6 9"
                  strokeLinecap="round"
                />
              </g>
            )
          })}

          {/* Chalé aconchegante da Tia Fabs (perto da Fase 4) */}
          <g transform="translate(304, 114)">
            {/* Chaminé com fumacinha */}
            <rect x="30" y="1" width="7" height="10" fill="#78350f" stroke="#0f172a" strokeWidth="1" />
            <rect x="32" y="-5" width="5" height="4" rx="2" fill="#e2e8f0" opacity="0.85" />
            <rect x="6" y="16" width="34" height="24" fill="#831843" stroke="#0f172a" strokeWidth="2" />
            <polygon points="-1,18 23,2 47,18" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <rect x="18" y="26" width="10" height="14" fill="#fbbf24" />
            <rect x="10" y="22" width="5" height="5" fill="#fef08a" />
            <rect x="31" y="22" width="5" height="5" fill="#fef08a" />
          </g>

          {/* Grande Oficina / Castelo do Polo Norte do Tiu Juh */}
          <NorthPoleWorkshopCastle wonAll={wonAll} />
        </svg>

        {/* Botões interativos das 5 fases */}
        {STAGES.map((stage) => {
          const coord = NODE_COORDS[stage.number]
          const isCompleted = progress.completedStages.includes(stage.number)
          const isUnlocked = stage.number <= progress.unlockedStage
          const isSelected = activeStage === stage.number
          const isFrontier =
            stage.number === progress.unlockedStage && !isCompleted

          return (
            <button
              key={stage.number}
              type="button"
              disabled={!isUnlocked}
              onClick={() => walkToStage(stage.number)}
              aria-label={`${stage.shortTitle}: ${stage.title}${
                isCompleted
                  ? ' (concluída)'
                  : isUnlocked
                    ? ' (liberada)'
                    : ' (bloqueada)'
              }`}
              style={{
                left: `${(coord.x / VIEW_W) * 100}%`,
                top: `${(coord.y / VIEW_H) * 100}%`,
              }}
              className={`absolute z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 text-xl transition-transform ${
                isCompleted
                  ? 'border-[#0f172a] bg-amber-400 shadow-[0_4px_0_#78350f]'
                  : isFrontier
                    ? 'animate-chest-pulse border-[#0f172a] bg-red-600 shadow-[0_4px_0_#450a0a]'
                    : isUnlocked
                      ? 'border-[#0f172a] bg-emerald-600 shadow-[0_4px_0_#064e3b]'
                      : 'cursor-not-allowed border-slate-800 bg-slate-500/90 opacity-85'
              } ${isSelected ? 'ring-4 ring-amber-400' : ''}`}
            >
              <span aria-hidden="true">
                {isCompleted ? '⭐' : isUnlocked ? stage.icon : '🔒'}
              </span>
              <span className="pointer-events-none absolute -bottom-5 whitespace-nowrap border-2 border-[#091221] bg-[#091221]/95 px-1.5 py-0.5 font-pixel text-[7px] text-[#fff8e7]">
                {SHORT_LABELS[stage.number]}
              </span>
            </button>
          )
        })}

        {/* Bonequinho 1P que anda pela estrada do Polo Norte */}
        <div
          aria-hidden="true"
          style={{
            left: `${(walkerPos.x / VIEW_W) * 100}%`,
            top: `${(walkerPos.y / VIEW_H) * 100}%`,
            transform: `translate(-50%, -84%) translateY(${-hopOffset}px)`,
          }}
          className="pointer-events-none absolute z-20 flex flex-col items-center"
        >
          <span className="mb-0.5 border-2 border-[#091221] bg-amber-400 px-1.5 py-0.5 font-pixel text-[7px] text-slate-950 shadow-[0_2px_0_#091221]">
            1P ▼
          </span>
          <div
            className={isWalking ? '' : 'animate-pixel-bounce'}
            style={{
              transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
            }}
          >
            <PixelAvatar
              characterId={player.id}
              size={46}
              priority
              className="border-[#0f172a] shadow-[0_4px_0_#091221]"
            />
          </div>
          <span
            className="mt-0.5 h-2 w-8 rounded-full bg-slate-950/45"
            style={{
              transform: `scaleX(${Math.max(0.65, 1 - hopOffset / 24)})`,
            }}
          />
        </div>
      </div>

      {/* Painel inferior estilo Super Mario World: controles ◀ / ▶ e ENTRAR */}
      <div className="pixel-panel-gold space-y-2.5 p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeStage <= 1}
            onClick={() => moveStep(-1)}
            aria-label="Andar para fase anterior"
            className="pixel-btn pixel-btn-slate min-h-[48px] shrink-0 px-3 text-base"
          >
            ◀
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="font-pixel text-[8px] uppercase text-amber-300">
              {activeStageDef.shortTitle} •{' '}
              {activeCompleted ? '✅ Concluída' : '⭐ Missão Atual'}
            </p>
            <p className="truncate font-pixel text-[11px] leading-snug text-[#fff8e7]">
              {activeStageDef.title}
            </p>
          </div>

          <button
            type="button"
            disabled={activeStage >= progress.unlockedStage}
            onClick={() => moveStep(1)}
            aria-label="Andar para próxima fase"
            className="pixel-btn pixel-btn-slate min-h-[48px] shrink-0 px-3 text-base"
          >
            ▶
          </button>
        </div>

        <button
          type="button"
          disabled={isWalking}
          onClick={() => {
            playEnterStage()
            onSelectStage(activeStage)
          }}
          className="pixel-btn pixel-btn-green w-full text-[10px]"
        >
          {isWalking
            ? '🚶 Caminhando pela neve...'
            : `▶ ENTRAR: ${activeStageDef.title}`}
        </button>
      </div>
    </section>
  )
}
