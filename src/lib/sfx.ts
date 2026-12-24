'use client'

import { useSyncExternalStore } from 'react'

/**
 * Efeitos sonoros 8-bit gerados via Web Audio API pura (zero arquivos MP3).
 * AudioContext é criado preguiçosamente apenas após interação do usuário (compatível com iOS Safari).
 */

const MUTE_KEY = 'natal_tiujuh_muted_v1'

let audioCtx: AudioContext | null = null
const muteListeners = new Set<() => void>()

function emitMuteChange(): void {
  for (const listener of muteListeners) {
    listener()
  }
}

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctx) return null
    try {
      audioCtx = new Ctx()
    } catch {
      return null
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {
      // Silencia erro de autoplay bloqueado
    })
  }
  return audioCtx
}

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  emitMuteChange()
}

export function subscribeSoundMuted(listener: () => void): () => void {
  muteListeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === MUTE_KEY) {
      listener()
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage)
  }
  return () => {
    muteListeners.delete(listener)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage)
    }
  }
}

export function useSoundMuted(): boolean {
  return useSyncExternalStore(
    subscribeSoundMuted,
    isSoundMuted,
    () => false
  )
}

function playTone(
  frequency: number,
  durationSec: number,
  startOffsetSec = 0,
  type: OscillatorType = 'square',
  volume = 0.08
): void {
  if (isSoundMuted()) return
  const ctx = getSharedAudioContext()
  if (!ctx) return

  const start = ctx.currentTime + startOffsetSec
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(start)
  osc.stop(start + durationSec + 0.02)
}

export function playClick(): void {
  playTone(660, 0.055, 0, 'square', 0.05)
}

export function playCatch(): void {
  playTone(587.33, 0.07, 0, 'square', 0.06)
  playTone(880, 0.1, 0.055, 'square', 0.06)
}

export function playHit(): void {
  playTone(180, 0.14, 0, 'sawtooth', 0.07)
  playTone(120, 0.12, 0.08, 'sawtooth', 0.06)
}

export function playSuccess(): void {
  playTone(523.25, 0.11, 0, 'square', 0.07) // C5
  playTone(659.25, 0.11, 0.09, 'square', 0.07) // E5
  playTone(783.99, 0.22, 0.18, 'square', 0.08) // G5
}

export function playError(): void {
  playTone(260, 0.12, 0, 'sawtooth', 0.07)
  playTone(190, 0.2, 0.11, 'sawtooth', 0.07)
}

export function playVictory(): void {
  const notes: Array<[number, number, number]> = [
    [523.25, 0.11, 0], // C5
    [659.25, 0.11, 0.11], // E5
    [783.99, 0.11, 0.22], // G5
    [1046.5, 0.18, 0.33], // C6
    [783.99, 0.12, 0.52], // G5
    [1046.5, 0.42, 0.65], // C6
  ]
  for (const [freq, dur, offset] of notes) {
    playTone(freq, dur, offset, 'square', 0.08)
  }
}

/** Vinheta animada de abertura do Show do Milhão */
export function playShowIntro(): void {
  const notes: Array<[number, number, number, OscillatorType]> = [
    [392.0, 0.09, 0, 'sawtooth'], // G4
    [523.25, 0.09, 0.09, 'sawtooth'], // C5
    [659.25, 0.09, 0.18, 'sawtooth'], // E5
    [783.99, 0.22, 0.27, 'square'], // G5
  ]
  for (const [freq, dur, offset, type] of notes) {
    playTone(freq, dur, offset, type, 0.06)
  }
}

/** Suspense clássico de "Você está certo disso?" */
export function playCertainQuestion(): void {
  playTone(220, 0.14, 0, 'triangle', 0.09)
  playTone(207.65, 0.26, 0.13, 'triangle', 0.09)
}

/** Fanfarra vibrante de "Certa a resposta!" */
export function playCertaResposta(): void {
  const notes: Array<[number, number, number]> = [
    [523.25, 0.08, 0], // C5
    [659.25, 0.08, 0.08], // E5
    [783.99, 0.08, 0.16], // G5
    [1046.5, 0.26, 0.24], // C6
  ]
  for (const [freq, dur, offset] of notes) {
    playTone(freq, dur, offset, 'square', 0.075)
  }
}

/** Passinho retrô estilo mapa 2D do Mario enquanto caminha pela estrada */
export function playMapStep(): void {
  playTone(330, 0.028, 0, 'triangle', 0.045)
  playTone(440, 0.028, 0.022, 'triangle', 0.035)
}

/** Efeito curto ao entrar em uma fase no mapa 2D */
export function playEnterStage(): void {
  playTone(659.25, 0.065, 0, 'square', 0.06) // E5
  playTone(783.99, 0.065, 0.06, 'square', 0.06) // G5
  playTone(1046.5, 0.14, 0.12, 'square', 0.07) // C6
}
