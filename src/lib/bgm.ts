'use client'

import { getSharedAudioContext, isSoundMuted } from '@/lib/sfx'

/**
 * Música natalina 16-bit em loop contínuo via Web Audio API pura (zero MP3s).
 * Medley: "Jingle Bells (Bate o Sino)" + "We Wish You a Merry Christmas".
 * Timbre suave de caixinha de música + celesta + baixo aconchegante.
 */

type NoteTuple = readonly [string | null, number, string | null] // [melodia, duração em beats, baixo]

const NOTE_FREQ: Record<string, number> = {
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
}

const BPM = 138
const BEAT_SEC = 60 / BPM
const SCHEDULE_INTERVAL_MS = 120
const LOOKAHEAD_SEC = 0.28
const BASE_VOLUME = 1.0

// Parte A: "Jingle Bells" (Bate o Sino) em Dó Maior
const JINGLE_BELLS: readonly NoteTuple[] = [
  ['E5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 2, 'G3'],
  ['E5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 2, 'G3'],
  ['E5', 1, 'C3'],
  ['G5', 1, null],
  ['C5', 1.5, 'E3'],
  ['D5', 0.5, 'G3'],
  ['E5', 3, 'C3'],
  [null, 1, 'G3'],

  ['F5', 1, 'F3'],
  ['F5', 1, null],
  ['F5', 1.5, 'C3'],
  ['F5', 0.5, null],
  ['F5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 1, 'G3'],
  ['E5', 0.5, null],
  ['E5', 0.5, null],
  ['E5', 1, 'D3'],
  ['D5', 1, null],
  ['D5', 1, 'G3'],
  ['E5', 1, null],
  ['D5', 2, 'G3'],
  ['G5', 2, 'B2'],

  ['E5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 2, 'G3'],
  ['E5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 2, 'G3'],
  ['E5', 1, 'C3'],
  ['G5', 1, null],
  ['C5', 1.5, 'E3'],
  ['D5', 0.5, 'G3'],
  ['E5', 3, 'C3'],
  [null, 1, 'G3'],

  ['F5', 1, 'F3'],
  ['F5', 1, null],
  ['F5', 1.5, 'C3'],
  ['F5', 0.5, null],
  ['F5', 1, 'C3'],
  ['E5', 1, null],
  ['E5', 1, 'G3'],
  ['E5', 0.5, null],
  ['E5', 0.5, null],
  ['G5', 1, 'G3'],
  ['G5', 1, null],
  ['F5', 1, 'B2'],
  ['D5', 1, 'G3'],
  ['C5', 3, 'C3'],
  [null, 1, null],
]

// Parte B: "We Wish You a Merry Christmas" em Dó Maior
const WE_WISH_YOU: readonly NoteTuple[] = [
  ['G4', 1, 'G3'],
  ['C5', 1, 'C3'],
  ['C5', 0.5, null],
  ['D5', 0.5, null],
  ['C5', 0.5, null],
  ['B4', 0.5, null],
  ['A4', 1, 'F3'],
  ['A4', 1, null],
  ['A4', 1, 'D3'],
  ['D5', 1, 'D3'],
  ['D5', 0.5, null],
  ['E5', 0.5, null],
  ['D5', 0.5, null],
  ['C5', 0.5, null],
  ['B4', 1, 'G3'],
  ['G4', 1, null],
  ['G4', 1, 'G3'],
  ['E5', 1, 'C3'],
  ['E5', 0.5, null],
  ['F5', 0.5, null],
  ['E5', 0.5, null],
  ['D5', 0.5, null],
  ['C5', 1, 'A2'],
  ['A4', 1, 'F3'],
  ['G4', 0.5, 'G3'],
  ['G4', 0.5, null],
  ['A4', 1, 'F3'],
  ['D5', 1, 'G3'],
  ['B4', 1, 'G3'],
  ['C5', 2.5, 'C3'],
  [null, 1.5, null],
]

const MEDLEY: readonly NoteTuple[] = [...JINGLE_BELLS, ...WE_WISH_YOU]

let masterGain: GainNode | null = null
let schedulerTimer: number | null = null
let noteIndex = 0
let nextNoteTime = 0
let isRouteEnabled = true
let isUnlocked = false
let speechDucked = false
let micPaused = false

function ensureMasterGain(ctx: AudioContext): GainNode {
  if (!masterGain || masterGain.context !== ctx) {
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.0001
    masterGain.connect(ctx.destination)
  }
  return masterGain
}

function getTargetGain(): number {
  if (
    !isUnlocked ||
    !isRouteEnabled ||
    isSoundMuted() ||
    micPaused ||
    (typeof document !== 'undefined' && document.hidden)
  ) {
    return 0
  }
  if (speechDucked) {
    return BASE_VOLUME * 0.16
  }
  return BASE_VOLUME
}

function applyGainRamp(ctx: AudioContext): void {
  const gain = ensureMasterGain(ctx)
  const target = getTargetGain()
  gain.gain.setTargetAtTime(target, ctx.currentTime, 0.045)
}

function scheduleSingleNote(
  ctx: AudioContext,
  destination: AudioNode,
  note: string | null,
  startTime: number,
  durationSec: number,
  bassNote: string | null
): void {
  if (note && NOTE_FREQ[note]) {
    const freq = NOTE_FREQ[note]

    // Melodia principal suave (triangle)
    const leadOsc = ctx.createOscillator()
    const leadGain = ctx.createGain()
    leadOsc.type = 'triangle'
    leadOsc.frequency.setValueAtTime(freq, startTime)
    leadGain.gain.setValueAtTime(0.0001, startTime)
    leadGain.gain.linearRampToValueAtTime(0.036, startTime + 0.018)
    leadGain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec * 0.92)
    leadOsc.connect(leadGain)
    leadGain.connect(destination)
    leadOsc.start(startTime)
    leadOsc.stop(startTime + durationSec + 0.03)

    // Brilho sutil de celesta / sininho natalino (sine 1 oitava acima)
    const chimeOsc = ctx.createOscillator()
    const chimeGain = ctx.createGain()
    chimeOsc.type = 'sine'
    chimeOsc.frequency.setValueAtTime(freq * 2, startTime)
    chimeGain.gain.setValueAtTime(0.0001, startTime)
    chimeGain.gain.linearRampToValueAtTime(0.011, startTime + 0.012)
    chimeGain.gain.exponentialRampToValueAtTime(0.0005, startTime + Math.min(durationSec * 0.72, 0.35))
    chimeOsc.connect(chimeGain)
    chimeGain.connect(destination)
    chimeOsc.start(startTime)
    chimeOsc.stop(startTime + durationSec + 0.02)
  }

  if (bassNote && NOTE_FREQ[bassNote]) {
    const bFreq = NOTE_FREQ[bassNote]
    const bassOsc = ctx.createOscillator()
    const bassGain = ctx.createGain()
    bassOsc.type = 'triangle'
    bassOsc.frequency.setValueAtTime(bFreq, startTime)
    bassGain.gain.setValueAtTime(0.0001, startTime)
    bassGain.gain.linearRampToValueAtTime(0.025, startTime + 0.02)
    bassGain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec * 1.4)
    bassOsc.connect(bassGain)
    bassGain.connect(destination)
    bassOsc.start(startTime)
    bassOsc.stop(startTime + durationSec * 1.45)
  }
}

function stopScheduler(): void {
  if (schedulerTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(schedulerTimer)
    schedulerTimer = null
  }
}

function runSchedulerTick(): void {
  if (getTargetGain() <= 0) {
    stopScheduler()
    return
  }

  const ctx = getSharedAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const dest = ensureMasterGain(ctx)
  if (nextNoteTime < ctx.currentTime) {
    nextNoteTime = ctx.currentTime + 0.05
  }

  while (nextNoteTime < ctx.currentTime + LOOKAHEAD_SEC) {
    const [melody, beats, bass] = MEDLEY[noteIndex]
    const durationSec = beats * BEAT_SEC
    scheduleSingleNote(ctx, dest, melody, nextNoteTime, durationSec, bass)
    nextNoteTime += durationSec
    noteIndex = (noteIndex + 1) % MEDLEY.length
  }
}

function ensureScheduler(): void {
  if (typeof window === 'undefined') return
  if (schedulerTimer !== null) return
  if (getTargetGain() <= 0) return

  const ctx = getSharedAudioContext()
  if (!ctx) return
  applyGainRamp(ctx)
  nextNoteTime = Math.max(nextNoteTime, ctx.currentTime + 0.05)
  runSchedulerTick()
  schedulerTimer = window.setInterval(runSchedulerTick, SCHEDULE_INTERVAL_MS)
}

export function startBgm(): void {
  if (typeof window === 'undefined') return
  isUnlocked = true
  if (isSoundMuted()) return
  syncBgmState()
}

export function stopBgm(): void {
  stopScheduler()
  const ctx = masterGain?.context as AudioContext | undefined
  if (ctx && masterGain) {
    masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
  }
}

export function setBgmRouteEnabled(enabled: boolean): void {
  isRouteEnabled = enabled
  syncBgmState()
}

export function setBgmSpeechDucked(ducked: boolean): void {
  speechDucked = ducked
  syncBgmState()
}

export function setBgmMicPaused(paused: boolean): void {
  micPaused = paused
  syncBgmState()
}

export function syncBgmState(): void {
  if (typeof window === 'undefined') return
  const target = getTargetGain()
  if (target <= 0) {
    stopScheduler()
    const ctx = masterGain?.context as AudioContext | undefined
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
    }
    return
  }

  ensureScheduler()
  const ctx = getSharedAudioContext()
  if (ctx) {
    applyGainRamp(ctx)
  }
}
