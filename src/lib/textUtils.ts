import { SPECIAL_PASSWORDS, VO_CLEUSA_SECRET_PHRASE } from '@/config/gameConfig'
import type { PlayerConfig } from '@/config/players'

/**
 * Remove acentos, converte para minúsculas, remove espaços extras.
 */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Igual ao normalizeText, mas também remove todos os espaços (ex: "tiu juh" -> "tiujuh").
 */
export function normalizeCompact(input: string): string {
  return normalizeText(input).replace(/\s+/g, '')
}

export function validateLogin(player: PlayerConfig, rawLogin: string): boolean {
  const normalized = normalizeText(rawLogin)
  const compact = normalizeCompact(rawLogin)
  if (!compact) return false

  return player.acceptedLogins.some((accepted) => {
    const accNorm = normalizeText(accepted)
    const accComp = normalizeCompact(accepted)
    return normalized === accNorm || compact === accComp
  })
}

export function validatePassword(player: PlayerConfig, rawPassword: string): boolean {
  const normalized = normalizeText(rawPassword)
  const compact = normalizeCompact(rawPassword)
  if (!compact) return false

  if (compact === normalizeCompact(player.repeatedNumberPassword)) {
    return true
  }

  return SPECIAL_PASSWORDS.some((special) => {
    return normalized === normalizeText(special) || compact === normalizeCompact(special)
  })
}

export function validateStage1Answer(player: PlayerConfig, rawAnswer: string): boolean {
  const normalized = normalizeText(rawAnswer)
  const compact = normalizeCompact(rawAnswer)
  if (!compact) return false

  const exactMatch = player.stage1Riddle.acceptedAnswers.some((accepted) => {
    return normalized === normalizeText(accepted) || compact === normalizeCompact(accepted)
  })
  if (exactMatch) return true

  return player.stage1Riddle.keywords.some((keyword) => {
    const kwNorm = normalizeText(keyword)
    return kwNorm.length > 0 && normalized.includes(kwNorm)
  })
}

export function validateVoCleusaPhrase(rawInput: string): boolean {
  const normalized = normalizeText(rawInput)
  const compact = normalizeCompact(rawInput)
  if (!compact) return false
  return (
    normalized === normalizeText(VO_CLEUSA_SECRET_PHRASE) ||
    compact === normalizeCompact(VO_CLEUSA_SECRET_PHRASE)
  )
}
