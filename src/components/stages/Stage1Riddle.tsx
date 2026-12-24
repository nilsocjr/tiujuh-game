'use client'

import { useEffect, useState, type FormEvent } from 'react'
import confetti from 'canvas-confetti'
import { TIU_JUH_PROFILE } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'
import {
  pickInitialShowQuestions,
  pickReplacementShowQuestion,
  type ShowDoMilhaoQuestion,
} from '@/config/showDoMilhao'
import { PixelAvatar } from '@/components/PixelAvatar'
import {
  useVoiceInput,
  VoiceMicButton,
  VoiceStatusHint,
} from '@/components/VoiceMicButton'
import {
  playCertaResposta,
  playCertainQuestion,
  playClick,
  playError,
  playShowIntro,
  playVictory,
} from '@/lib/sfx'
import {
  buildSilvioCertainText,
  buildSilvioCorrect1Text,
  buildSilvioFinaleText,
  buildSilvioIntroText,
  buildSilvioQuestionText,
  buildSilvioSkipText,
  buildSilvioWrongText,
  speakSilvio,
  stopSilvioNarration,
} from '@/lib/silvioNarration'
import {
  completeStage,
  savePlayerProgress,
  usePlayerProgress,
} from '@/lib/storage'
import { validateStage1Answer } from '@/lib/textUtils'

interface Stage1RiddleProps {
  player: PlayerConfig
  onComplete: () => void
  onBackToMap: () => void
}

type Stage1Phase =
  | 'riddle'
  | 'quiz'
  | 'between_questions'
  | 'wrong_answer'
  | 'completed'

export function Stage1Riddle({
  player,
  onComplete,
  onBackToMap,
}: Stage1RiddleProps) {
  const progress = usePlayerProgress(player.id)
  const alreadyCompleted = progress.completedStages.includes(1)

  const [phase, setPhase] = useState<Stage1Phase>(
    alreadyCompleted ? 'completed' : 'riddle'
  )

  // Estado do Enigma do Universo
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isInvalid, setIsInvalid] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const answerVoice = useVoiceInput({
    mode: 'text',
    onTranscript: (text) => {
      setAnswer(text)
      setIsInvalid(false)
    },
  })

  // Estado do Show do Milhão
  const [quizQuestions, setQuizQuestions] = useState<
    [ShowDoMilhaoQuestion, ShowDoMilhaoQuestion] | null
  >(null)
  const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>([])
  const [questionIndex, setQuestionIndex] = useState<0 | 1>(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [skipsLeft, setSkipsLeft] = useState(1)
  const [silvioLine, setSilvioLine] = useState('')
  const [lastWrongCorrectLabel, setLastWrongCorrectLabel] = useState('')

  useEffect(() => {
    return () => {
      stopSilvioNarration()
    }
  }, [])

  const attempts = progress.stage1Attempts
  const hintUnlocked = attempts >= 2
  const currentQuestion = quizQuestions ? quizQuestions[questionIndex] : null

  const startShowDoMilhao = () => {
    const picked = pickInitialShowQuestions()
    setQuizQuestions(picked.questions)
    setUsedQuestionIds(picked.usedIds)
    setQuestionIndex(0)
    setSelectedOption(null)
    setSkipsLeft(1)
    setLastWrongCorrectLabel('')

    const line = buildSilvioIntroText(player.displayName, picked.questions[0])
    setSilvioLine(line)
    setPhase('quiz')
    playShowIntro()
    speakSilvio(line)
  }

  const handleRiddleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!answer.trim()) {
      playError()
      setIsInvalid(true)
      setFeedback('Escreve alguma coisa primeiro, aventureiro(a)!')
      return
    }

    const ok = validateStage1Answer(player, answer)
    if (!ok) {
      playError()
      setIsInvalid(true)
      const nextAttempts = attempts + 1
      savePlayerProgress(player.id, (prev) => ({
        ...prev,
        stage1Attempts: nextAttempts,
      }))
      if (nextAttempts >= 2) {
        setFeedback(
          'Quase lá! Agora o botão "Dica do Tiu Juh" tá liberado logo abaixo!'
        )
      } else {
        setFeedback(
          'Hmm, não foi dessa vez... Pensa bem no seu universo e tenta de novo!'
        )
      }
      return
    }

    setIsInvalid(false)
    setFeedback(null)
    startShowDoMilhao()
  }

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion) return
    setSelectedOption(optionIdx)
    playCertainQuestion()
    const line = buildSilvioCertainText(
      player.displayName,
      optionIdx + 1,
      currentQuestion.options[optionIdx]
    )
    setSilvioLine(line)
    speakSilvio(line)
  }

  const handleConfirmOption = () => {
    if (!currentQuestion || selectedOption === null) return

    if (selectedOption === currentQuestion.correctIndex) {
      if (questionIndex === 0) {
        playCertaResposta()
        const line = buildSilvioCorrect1Text()
        setSilvioLine(line)
        setPhase('between_questions')
        speakSilvio(line)
        return
      }

      playVictory()
      try {
        void confetti({
          particleCount: 95,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#fbbf24', '#2563eb', '#dc2626', '#22c55e', '#fff8e7'],
        })
      } catch {
        // Ignora erro caso confetti falhe
      }
      const line = buildSilvioFinaleText(player.displayName)
      setSilvioLine(line)
      completeStage(player.id, 1)
      setPhase('completed')
      speakSilvio(line)
      return
    }

    playError()
    const correctLabel = currentQuestion.options[currentQuestion.correctIndex]
    setLastWrongCorrectLabel(correctLabel)
    const line = buildSilvioWrongText(player.displayName, correctLabel)
    setSilvioLine(line)
    setPhase('wrong_answer')
    speakSilvio(line)
  }

  const handleAdvanceToMillionQuestion = () => {
    if (!quizQuestions) return
    playShowIntro()
    setQuestionIndex(1)
    setSelectedOption(null)
    const nextLine = `Pergunta final valendo UM MILHÃO de carisma no Natal! ${buildSilvioQuestionText(quizQuestions[1])}`
    setSilvioLine(nextLine)
    setPhase('quiz')
    speakSilvio(nextLine)
  }

  const replaceCurrentQuestion = (isSkip: boolean) => {
    if (!quizQuestions) return
    const next = pickReplacementShowQuestion(usedQuestionIds)
    const updatedPair: [ShowDoMilhaoQuestion, ShowDoMilhaoQuestion] =
      questionIndex === 0
        ? [next.question, quizQuestions[1]]
        : [quizQuestions[0], next.question]

    setQuizQuestions(updatedPair)
    setUsedQuestionIds(next.usedIds)
    setSelectedOption(null)
    if (isSkip) {
      setSkipsLeft((prev) => Math.max(0, prev - 1))
    }

    const line = isSkip
      ? buildSilvioSkipText(next.question)
      : `Atenção, nova pergunta valendo tudo! ${buildSilvioQuestionText(next.question)}`
    setSilvioLine(line)
    setPhase('quiz')
    playShowIntro()
    speakSilvio(line)
  }

  const handleReplayNarration = () => {
    if (!silvioLine) return
    speakSilvio(silvioLine, true)
  }

  const handleBackClick = () => {
    stopSilvioNarration()
    playClick()
    onBackToMap()
  }

  if (phase === 'riddle') {
    return (
      <div className="space-y-5">
        <div className="pixel-panel p-5">
          <div className="flex items-center gap-3">
            <PixelAvatar characterId={player.id} size={64} />
            <div>
              <p className="font-pixel text-[10px] uppercase text-amber-300">
                Fase 1 • Parte 1/2
              </p>
              <h2 className="mt-1 font-pixel text-sm leading-snug text-[#fff8e7]">
                {player.stage1Riddle.title}
              </h2>
            </div>
          </div>

          <p className="mt-4 border-l-4 border-amber-400 bg-[#091221]/80 p-3.5 text-2xl leading-snug text-[#fff8e7]">
            “{player.stage1Riddle.prompt}”
          </p>

          <form
            onSubmit={handleRiddleSubmit}
            noValidate
            className="mt-5 space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="stage1-answer"
                className="block font-pixel text-[10px] uppercase text-slate-200"
              >
                Sua resposta:
              </label>
              <div className="flex gap-2">
                <input
                  id="stage1-answer"
                  name="answer"
                  type="text"
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value)
                    if (isInvalid) setIsInvalid(false)
                  }}
                  placeholder={player.stage1Riddle.placeholder}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  aria-invalid={isInvalid}
                  aria-describedby={feedback ? 'stage1-feedback' : undefined}
                  className="pixel-input flex-1"
                  required
                />
                <VoiceMicButton
                  voice={answerVoice}
                  label="Falar a resposta do enigma"
                />
              </div>
              <VoiceStatusHint voice={answerVoice} />
            </div>

            <button type="submit" className="pixel-btn pixel-btn-gold w-full">
              Responder Enigma ⚡
            </button>

            {feedback && (
              <div
                id="stage1-feedback"
                role="status"
                aria-live="polite"
                className="pixel-panel-festive p-3 text-xl leading-snug text-rose-100"
              >
                {feedback}
              </div>
            )}

            {hintUnlocked && (
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  aria-expanded={showHint}
                  aria-controls="stage1-hint-box"
                  onClick={() => {
                    playClick()
                    setShowHint((prev) => !prev)
                  }}
                  className="pixel-btn pixel-btn-slate w-full text-[10px]"
                >
                  💡{' '}
                  {showHint
                    ? 'Esconder Dica do Tiu Juh'
                    : 'Pedir Dica do Tiu Juh'}
                </button>

                {showHint && (
                  <div
                    id="stage1-hint-box"
                    className="pixel-panel-gold flex items-start gap-3 p-3"
                  >
                    <PixelAvatar characterId={TIU_JUH_PROFILE.id} size={48} />
                    <p className="text-xl leading-snug text-amber-100">
                      {player.stage1Riddle.hint}
                    </p>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={handleBackClick}
            className="pixel-btn pixel-btn-slate text-[10px]"
          >
            ← Voltar ao Mapa
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'completed') {
    return (
      <div className="space-y-5">
        <div className="pixel-panel-gold space-y-4 p-5 text-center">
          <div className="flex justify-center gap-3">
            <PixelAvatar characterId={player.id} size={68} />
            <PixelAvatar characterId="silvio" size={68} />
          </div>
          <p className="font-pixel text-xs leading-relaxed text-emerald-300">
            ✅ ENIGMA + SHOW DO MILHÃO CONCLUÍDOS!
          </p>
          <p className="text-2xl leading-snug text-[#fff8e7]">
            {silvioLine ||
              `Ma ôe! Parabéns, ${player.displayName}! Você acertou o enigma e ganhou um milhão de carisma! O caminho para a Ponte Gelada está aberto!`}
          </p>

          <button
            type="button"
            onClick={() => {
              stopSilvioNarration()
              playClick()
              onComplete()
            }}
            className="pixel-btn pixel-btn-green w-full"
          >
            Voltar ao Mapa ▶
          </button>

          <button
            type="button"
            onClick={startShowDoMilhao}
            className="pixel-btn pixel-btn-slate w-full text-[10px]"
          >
            🎤 Jogar Show do Milhão de novo
          </button>
        </div>
      </div>
    )
  }

  // Telas do Show do Milhão ('quiz' | 'between_questions' | 'wrong_answer')
  const prizeLabel =
    questionIndex === 0 ? '500 MIL BARRAS DE OURO' : '1 MILHÃO DO POLO NORTE'

  return (
    <div className="space-y-5">
      <div className="space-y-4 border-4 border-amber-400 bg-[#0b1f5c] p-4 shadow-[0_0_0_4px_#091221,0_8px_0_4px_#060c17,inset_0_0_0_3px_#1d4ed8]">
        {/* Cabeçalho Show do Milhão */}
        <div className="flex items-center justify-between gap-2 border-b-4 border-amber-400/70 pb-3">
          <div>
            <p className="font-pixel text-[9px] uppercase text-amber-300">
              🎤 Show do Milhão • Pergunta {questionIndex + 1}/2
            </p>
            <p className="mt-1 font-pixel text-[10px] text-[#fff8e7]">
              Valendo: {prizeLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReplayNarration}
            aria-label="Ouvir narração do Silvio Santos"
            className="pixel-btn pixel-btn-gold min-h-[42px] shrink-0 px-3 text-[9px]"
          >
            🔊 Ouvir
          </button>
        </div>

        {/* Silvio Santos + Balão de Fala */}
        <div className="flex items-start gap-3 border-4 border-[#fff8e7] bg-[#08153f] p-3">
          <PixelAvatar
            characterId="silvio"
            size={64}
            className="animate-pixel-bounce border-amber-300"
          />
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="font-pixel text-[9px] uppercase text-amber-300">
              Silvio Santos:
            </p>
            <p className="mt-1 text-xl leading-snug text-amber-100">
              “{silvioLine}”
            </p>
          </div>
        </div>

        {phase === 'between_questions' && (
          <div className="space-y-4 pt-1 text-center">
            <div className="border-4 border-emerald-400 bg-emerald-950/80 p-4">
              <p className="font-pixel text-xs text-emerald-300">
                🎉 CEEERTA A RESPOSTA!
              </p>
              <p className="mt-2 text-2xl text-[#fff8e7]">
                Falta só 1 pergunta para levar UM MILHÃO de carisma!
              </p>
            </div>
            <button
              type="button"
              onClick={handleAdvanceToMillionQuestion}
              className="pixel-btn pixel-btn-gold w-full"
            >
              IR PARA A PERGUNTA DO MILHÃO 💰▶
            </button>
          </div>
        )}

        {phase === 'wrong_answer' && (
          <div className="space-y-4 pt-1 text-center">
            <div className="pixel-panel-festive p-4">
              <p className="font-pixel text-xs text-rose-200">
                😬 QUE PEEENA, VOCÊ ERROU!
              </p>
              <p className="mt-2 text-2xl text-[#fff8e7]">
                A resposta certa era:{' '}
                <strong className="text-amber-300">
                  {lastWrongCorrectLabel}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => replaceCurrentQuestion(false)}
              className="pixel-btn pixel-btn-gold w-full"
            >
              SORTEAR NOVA PERGUNTA 🎤
            </button>
          </div>
        )}

        {phase === 'quiz' && currentQuestion && (
          <div className="space-y-4">
            {/* Caixa da Pergunta */}
            <div className="border-4 border-amber-300 bg-[#b91c1c] p-4 shadow-[inset_0_-3px_0_rgba(0,0,0,0.3)]">
              <p className="text-center text-2xl leading-snug text-[#fff8e7]">
                {currentQuestion.question}
              </p>
            </div>

            {/* 4 Alternativas numeradas */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx
                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[52px] w-full items-center gap-3 border-4 px-3 py-2 text-left text-2xl leading-tight transition-transform active:translate-y-0.5 ${
                      isSelected
                        ? 'border-amber-200 bg-amber-500 text-slate-950 shadow-[0_3px_0_#78350f]'
                        : 'border-[#fff8e7] bg-[#1e3a8a] text-[#fff8e7] hover:bg-[#1d4ed8] shadow-[0_3px_0_#091221]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 font-pixel text-xs ${
                        isSelected
                          ? 'border-slate-950 bg-[#fff8e7] text-slate-950'
                          : 'border-amber-300 bg-[#0b1f5c] text-amber-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                )
              })}
            </div>

            {/* Confirmação "Você está certo disso?" */}
            {selectedOption !== null && (
              <div className="space-y-2.5 border-t-4 border-amber-400/70 pt-3">
                <button
                  type="button"
                  onClick={handleConfirmOption}
                  className="pixel-btn pixel-btn-green w-full text-[10px]"
                >
                  🎤 SIM, ESTOU CERTO! PODE PERGUNTAR!
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    setSelectedOption(null)
                    const line = buildSilvioQuestionText(currentQuestion)
                    setSilvioLine(line)
                  }}
                  className="block w-full text-center text-lg text-amber-200 underline underline-offset-4 hover:text-white"
                >
                  Trocar resposta
                </button>
              </div>
            )}

            {/* Ajuda clássica: Pular */}
            {skipsLeft > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => replaceCurrentQuestion(true)}
                  className="pixel-btn pixel-btn-slate w-full text-[10px]"
                >
                  🦘 PULAR PERGUNTA ({skipsLeft} pulo)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={handleBackClick}
          className="pixel-btn pixel-btn-slate text-[10px]"
        >
          ← Voltar ao Mapa
        </button>
      </div>
    </div>
  )
}
