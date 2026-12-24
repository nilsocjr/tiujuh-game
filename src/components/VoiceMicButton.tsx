'use client'

import { useEffect, useRef, useState } from 'react'
import { setBgmMicPaused } from '@/lib/bgm'
import { playClick } from '@/lib/sfx'
import { stopSilvioNarration } from '@/lib/silvioNarration'

export type VoiceInputMode = 'text' | 'code' | 'pix'

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  readonly length: number
  [index: number]: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionResultListLike {
  readonly length: number
  [index: number]: SpeechRecognitionResultLike
}

interface WebSpeechRecognitionEvent {
  results: SpeechRecognitionResultListLike
}

interface WebSpeechRecognitionErrorEvent {
  error: string
}

interface WebSpeechRecognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onresult: ((event: WebSpeechRecognitionEvent) => void) | null
  onerror: ((event: WebSpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionConstructor = new () => WebSpeechRecognition

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

const DIGIT_WORDS: Record<string, string> = {
  zero: '0',
  um: '1',
  uma: '1',
  dois: '2',
  duas: '2',
  tres: '3',
  três: '3',
  quatro: '4',
  cinco: '5',
  seis: '6',
  meia: '6',
  sete: '7',
  oito: '8',
  nove: '9',
}

function formatVoiceTranscript(raw: string, mode: VoiceInputMode): string {
  let cleaned = raw.trim().replace(/[.!?]+$/g, '').trim()
  if (!cleaned) return ''

  if (mode === 'code') {
    const tokens = cleaned
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.replace(/[^a-zà-ú0-9]/g, ''))
      .filter(Boolean)

    if (tokens.length > 0 && tokens.every((t) => t in DIGIT_WORDS)) {
      return tokens.map((t) => DIGIT_WORDS[t]).join('')
    }
    return cleaned
  }

  if (mode === 'pix') {
    cleaned = cleaned
      .replace(/\s+arroba\s+/gi, '@')
      .replace(/\s+ponto\s+com\s+ponto\s+br\b/gi, '.com.br')
      .replace(/\s+ponto\s+com\b/gi, '.com')
      .replace(/\s+ponto\s+br\b/gi, '.br')
      .replace(/\s+ponto\s+/gi, '.')
      .replace(/\s+tra[cç]o\s+/gi, '-')
      .replace(/\s+underline\s+/gi, '_')
    return cleaned.trim()
  }

  return cleaned
}

export interface VoiceInputController {
  isListening: boolean
  statusError: string | null
  toggleListening: () => void
}

export function useVoiceInput({
  onTranscript,
  mode = 'text',
}: {
  onTranscript: (text: string) => void
  mode?: VoiceInputMode
}): VoiceInputController {
  const [isListening, setIsListening] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)
  const recognitionRef = useRef<WebSpeechRecognition | null>(null)
  const onTranscriptRef = useRef(onTranscript)

  useEffect(() => {
    onTranscriptRef.current = onTranscript
  }, [onTranscript])

  useEffect(() => {
    return () => {
      setBgmMicPaused(false)
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignora erro ao abortar reconhecimento no unmount
        }
        recognitionRef.current = null
      }
    }
  }, [])

  const toggleListening = () => {
    playClick()
    stopSilvioNarration()

    if (isListening) {
      try {
        recognitionRef.current?.stop()
      } catch {
        // Ignora erro ao parar
      }
      setBgmMicPaused(false)
      setIsListening(false)
      return
    }

    if (typeof window === 'undefined') return
    const win = window as WindowWithSpeech
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition

    if (!SpeechCtor) {
      setStatusError(
        'Microfone por voz não suportado neste navegador — use o teclado!'
      )
      return
    }

    setStatusError(null)

    try {
      const recognition = new SpeechCtor()
      recognition.lang = 'pt-BR'
      recognition.interimResults = true
      recognition.continuous = false
      recognition.maxAlternatives = 1

      recognition.onresult = (event) => {
        const parts: string[] = []
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i]
          if (result && result.length > 0 && result[0]?.transcript) {
            parts.push(result[0].transcript)
          }
        }
        const formatted = formatVoiceTranscript(parts.join(' '), mode)
        if (formatted) {
          onTranscriptRef.current(formatted)
        }
      }

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setStatusError(
            'Permissão do microfone negada! Libere o microfone no navegador ou use o teclado.'
          )
        } else if (event.error === 'no-speech') {
          setStatusError('Não ouvi nada! Toque no 🎤 e fale pertinho.')
        } else if (event.error !== 'aborted') {
          setStatusError('Não consegui entender agora. Tente falar novamente ou digite!')
        }
        setBgmMicPaused(false)
        setIsListening(false)
      }

      recognition.onend = () => {
        setBgmMicPaused(false)
        setIsListening(false)
        recognitionRef.current = null
      }

      recognitionRef.current = recognition
      setBgmMicPaused(true)
      setIsListening(true)
      recognition.start()
    } catch {
      setBgmMicPaused(false)
      setIsListening(false)
      setStatusError('Não foi possível abrir o microfone agora — use o teclado!')
    }
  }

  return { isListening, statusError, toggleListening }
}

interface VoiceMicButtonProps {
  voice: VoiceInputController
  label: string
}

export function VoiceMicButton({ voice, label }: VoiceMicButtonProps) {
  return (
    <button
      type="button"
      onClick={voice.toggleListening}
      aria-label={voice.isListening ? 'Parar de ouvir' : label}
      aria-pressed={voice.isListening}
      className={`pixel-btn min-h-[52px] shrink-0 px-3.5 text-lg ${
        voice.isListening
          ? 'pixel-btn-red animate-pulse'
          : 'pixel-btn-gold'
      }`}
    >
      {voice.isListening ? '⏹️' : '🎤'}
    </button>
  )
}

export function VoiceStatusHint({ voice }: { voice: VoiceInputController }) {
  if (!voice.isListening && !voice.statusError) return null

  return (
    <p
      role="status"
      aria-live="polite"
      className={`text-lg leading-snug ${
        voice.isListening ? 'text-amber-300' : 'text-rose-200'
      }`}
    >
      {voice.isListening
        ? '🎙️ Ouvindo... pode falar agora!'
        : voice.statusError}
    </p>
  )
}
