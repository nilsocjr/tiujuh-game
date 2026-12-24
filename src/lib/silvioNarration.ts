'use client'

import { setBgmSpeechDucked } from '@/lib/bgm'
import { isSoundMuted } from '@/lib/sfx'
import type { ShowDoMilhaoQuestion } from '@/config/showDoMilhao'

/**
 * Narração do Silvio Santos usando Web Speech API (window.speechSynthesis) em pt-BR.
 * Sem arquivos externos — funciona offline/online em celulares modernos e desktop.
 */

const PREFERRED_MALE_BR_HINTS = [
  'daniel',
  'felipe',
  'luciano',
  'ricardo',
  'reed',
  'eddy',
  'google português do brasil',
]

function pickPortugueseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const ptBrVoices = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('pt-br')
  )
  const pool =
    ptBrVoices.length > 0
      ? ptBrVoices
      : voices.filter((v) => v.lang.toLowerCase().startsWith('pt'))

  if (pool.length === 0) return null

  for (const hint of PREFERRED_MALE_BR_HINTS) {
    const match = pool.find((v) => v.name.toLowerCase().includes(hint))
    if (match) return match
  }

  return pool[0]
}

export function stopSilvioNarration(): void {
  setBgmSpeechDucked(false)
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // Ignora erro caso navegador bloqueie síntese
  }
}

export function speakSilvio(text: string, force = false): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  if (!force && isSoundMuted()) return

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'pt-BR'
    utterance.rate = 1.08
    utterance.pitch = 1.12
    utterance.volume = 1

    const voice = pickPortugueseVoice(window.speechSynthesis.getVoices())
    if (voice) {
      utterance.voice = voice
    }

    utterance.onend = () => {
      setBgmSpeechDucked(false)
    }
    utterance.onerror = () => {
      setBgmSpeechDucked(false)
    }

    setBgmSpeechDucked(true)
    window.speechSynthesis.speak(utterance)
  } catch {
    setBgmSpeechDucked(false)
  }
}

export function buildSilvioIntroText(
  playerName: string,
  firstQuestion: ShowDoMilhaoQuestion
): string {
  return `Ma ôe! Quem quer dinheiro?! Bem-vindo ao Show do Milhão de Natal, ${playerName}! Primeira pergunta valendo quinhentas mil barras de ouro! ${buildSilvioQuestionText(firstQuestion)}`
}

export function buildSilvioQuestionText(question: ShowDoMilhaoQuestion): string {
  const optionsText = question.options
    .map((option, idx) => `Número ${idx + 1}: ${option}.`)
    .join(' ')
  return `${question.question} ${optionsText} Qual é a resposta certa?`
}

export function buildSilvioCertainText(
  playerName: string,
  optionNumber: number,
  optionLabel: string
): string {
  return `Ma ôe! Resposta número ${optionNumber}: ${optionLabel}. Você está certo disso, ${playerName}? Posso perguntar?`
}

export function buildSilvioCorrect1Text(): string {
  return 'Ceeerta a resposta! Ma ôe, que beleza! Agora prepare-se para a pergunta final de um milhão!'
}

export function buildSilvioWrongText(
  playerName: string,
  correctAnswer: string
): string {
  return `Que peeena, ${playerName}, você errou! A resposta certa era ${correctAnswer}! Mas hoje é Natal e o patrão ficou maluco: vamos sortear outra pergunta pra você!`
}

export function buildSilvioSkipText(newQuestion: ShowDoMilhaoQuestion): string {
  return `Vai pulaaar? Roda outra pergunta na tela, Roque! ${buildSilvioQuestionText(newQuestion)}`
}

export function buildSilvioFinaleText(playerName: string): string {
  return `Ceeerta a resposta! Parabéns, ${playerName}, você ganhou um milhão de carisma no Natal do Tiu Juh! Hi-hi!`
}
