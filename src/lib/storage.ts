'use client'

import { useSyncExternalStore } from 'react'
import { isValidPlayerId, type PlayerId } from '@/config/players'

export type StageNumber = 1 | 2 | 3 | 4 | 5

export type PhotoCategory =
  | 'older_woman'
  | 'older_man'
  | 'group_mixed'
  | 'no_older_person'

export interface PlayerProgress {
  playerId: PlayerId
  isLoggedIn: boolean
  unlockedStage: StageNumber
  completedStages: StageNumber[]
  stage1Attempts: number
  stage2PhotoDataUrl: string | null
  stage2Category: PhotoCategory | null
  stage2RejectedCount: number
  stage3RunsCount: number
  stage3NeedsPrenda: boolean
  stage5WaterApproved: boolean
  pixKey: string
  completedAt: string | null
}

const ACTIVE_PLAYER_KEY = 'natal_tiujuh_active_player_v1'
const PROGRESS_PREFIX = 'natal_tiujuh_progress_v1_'

const listeners = new Set<() => void>()
const snapshotCache = new Map<string, { raw: string | null; value: PlayerProgress }>()

function emitChange(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function subscribeStorage(listener: () => void): () => void {
  listeners.add(listener)
  const onStorageEvent = () => {
    snapshotCache.clear()
    listener()
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorageEvent)
  }
  return () => {
    listeners.delete(listener)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorageEvent)
    }
  }
}

export function createDefaultProgress(playerId: PlayerId): PlayerProgress {
  return {
    playerId,
    isLoggedIn: false,
    unlockedStage: 1,
    completedStages: [],
    stage1Attempts: 0,
    stage2PhotoDataUrl: null,
    stage2Category: null,
    stage2RejectedCount: 0,
    stage3RunsCount: 0,
    stage3NeedsPrenda: false,
    stage5WaterApproved: false,
    pixKey: '',
    completedAt: null,
  }
}

function getProgressKey(playerId: PlayerId): string {
  return `${PROGRESS_PREFIX}${playerId}`
}

function parseProgress(playerId: PlayerId, raw: string | null): PlayerProgress {
  if (!raw) return createDefaultProgress(playerId)
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>
    const unlockedStage: StageNumber =
      parsed.unlockedStage === 2 ||
      parsed.unlockedStage === 3 ||
      parsed.unlockedStage === 4 ||
      parsed.unlockedStage === 5
        ? parsed.unlockedStage
        : 1

    const completedStages: StageNumber[] = Array.isArray(parsed.completedStages)
      ? parsed.completedStages.filter(
          (n): n is StageNumber =>
            n === 1 || n === 2 || n === 3 || n === 4 || n === 5
        )
      : []

    return {
      playerId,
      isLoggedIn: Boolean(parsed.isLoggedIn),
      unlockedStage,
      completedStages: Array.from(new Set(completedStages)).sort(),
      stage1Attempts: typeof parsed.stage1Attempts === 'number' ? parsed.stage1Attempts : 0,
      stage2PhotoDataUrl:
        typeof parsed.stage2PhotoDataUrl === 'string' ? parsed.stage2PhotoDataUrl : null,
      stage2Category:
        parsed.stage2Category === 'older_woman' ||
        parsed.stage2Category === 'older_man' ||
        parsed.stage2Category === 'group_mixed' ||
        parsed.stage2Category === 'no_older_person'
          ? parsed.stage2Category
          : null,
      stage2RejectedCount:
        typeof parsed.stage2RejectedCount === 'number' ? parsed.stage2RejectedCount : 0,
      stage3RunsCount:
        typeof parsed.stage3RunsCount === 'number' ? parsed.stage3RunsCount : 0,
      stage3NeedsPrenda: Boolean(parsed.stage3NeedsPrenda),
      stage5WaterApproved: Boolean(parsed.stage5WaterApproved),
      pixKey: typeof parsed.pixKey === 'string' ? parsed.pixKey : '',
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
    }
  } catch {
    return createDefaultProgress(playerId)
  }
}

export function getPlayerProgress(playerId: PlayerId): PlayerProgress {
  if (typeof window === 'undefined') {
    return createDefaultProgress(playerId)
  }
  const key = getProgressKey(playerId)
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(key)
  } catch {
    raw = null
  }
  const cached = snapshotCache.get(key)
  if (cached && cached.raw === raw) {
    return cached.value
  }
  const value = parseProgress(playerId, raw)
  snapshotCache.set(key, { raw, value })
  return value
}

export function savePlayerProgress(
  playerId: PlayerId,
  updater: (prev: PlayerProgress) => PlayerProgress
): PlayerProgress {
  const prev = getPlayerProgress(playerId)
  const next = updater(prev)
  const key = getProgressKey(playerId)
  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(next)
      window.localStorage.setItem(key, serialized)
      snapshotCache.set(key, { raw: serialized, value: next })
    } catch {
      // Se exceder cota de localStorage por causa da thumbnail, salva sem a foto
      try {
        const withoutPhoto: PlayerProgress = { ...next, stage2PhotoDataUrl: null }
        const serialized = JSON.stringify(withoutPhoto)
        window.localStorage.setItem(key, serialized)
        snapshotCache.set(key, { raw: serialized, value: withoutPhoto })
        emitChange()
        return withoutPhoto
      } catch {
        // Ignora erro em navegação privada restritiva
      }
    }
  }
  emitChange()
  return next
}

export function completeStage(playerId: PlayerId, stage: StageNumber): PlayerProgress {
  return savePlayerProgress(playerId, (prev) => {
    const completed = Array.from(new Set([...prev.completedStages, stage])).sort() as StageNumber[]
    const nextStage = Math.min(5, stage + 1) as StageNumber
    const unlockedStage: StageNumber =
      prev.unlockedStage > nextStage ? prev.unlockedStage : nextStage
    return {
      ...prev,
      completedStages: completed,
      unlockedStage,
      completedAt: stage === 5 ? new Date().toISOString() : prev.completedAt,
    }
  })
}

export function resetPlayerProgress(playerId: PlayerId): void {
  const key = getProgressKey(playerId)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Ignora erro
    }
    snapshotCache.delete(key)
  }
  emitChange()
}

export function getActivePlayer(): PlayerId | null {
  if (typeof window === 'undefined') return null
  try {
    const val = window.localStorage.getItem(ACTIVE_PLAYER_KEY)
    return isValidPlayerId(val) ? val : null
  } catch {
    return null
  }
}

export function setActivePlayer(playerId: PlayerId): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(ACTIVE_PLAYER_KEY, playerId)
  } catch {
    // Ignora erro
  }
  emitChange()
}

const serverDefaults: Record<PlayerId, PlayerProgress> = {
  biel: createDefaultProgress('biel'),
  gaby: createDefaultProgress('gaby'),
  kalleo: createDefaultProgress('kalleo'),
  aimi: createDefaultProgress('aimi'),
}

export function usePlayerProgress(playerId: PlayerId): PlayerProgress {
  return useSyncExternalStore(
    subscribeStorage,
    () => getPlayerProgress(playerId),
    () => serverDefaults[playerId]
  )
}

export function useActivePlayer(): PlayerId | null {
  return useSyncExternalStore(
    subscribeStorage,
    () => getActivePlayer(),
    () => null
  )
}

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeStorage,
    () => true,
    () => false
  )
}
