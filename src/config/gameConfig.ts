/**
 * Configurações globais da Caça ao Tesouro de Natal do Tiu Juh.
 * Edite este arquivo antes do deploy na Vercel!
 */

export const GAME_TITLE = 'A Caça ao Tesouro de Natal do Tiu Juh'
export const GAME_SUBTITLE = 'Edição Especial RPG 16-Bit'

/**
 * URL pública oficial do jogo na Vercel (usada por padrão nos QR Codes para impressão).
 */
export const PUBLIC_GAME_URL = 'https://tiujuh-game.vercel.app'

/**
 * Senhas especiais aceitas no Login Charada para QUALQUER jogador
 * ("...ou, se não quiser apanhar, escreva o nome de uma pessoa especial.")
 * A comparação ignora maiúsculas, acentos e espaços extras.
 */
export const SPECIAL_PASSWORDS: string[] = [
  'gaby',
  'gabi',
  'tiujuh',
  'tiu juh',
  'tio ju',
  'tioju',
  'tiu ju',
]

/**
 * Palavra-chave da Vó Cleusa na Fase 3 (Desafio Relâmpago — 1 Vida).
 */
export const VO_CLEUSA_SECRET_PHRASE = 'meus netos mimados'

/**
 * Número do WhatsApp do Tiu Juh (formato internacional sem + ou espaços: 55 + DDD + número).
 * PLACEHOLDER: substitua pelo seu número real antes de subir para a Vercel!
 */
export const TIU_JUH_WHATSAPP = '5541999999999'

export interface NpcProfile {
  id: 'tiujuh' | 'tiafabe'
  displayName: string
  subtitle: string
  accentHex: string
  avatarPath: string
}

export const TIU_JUH_PROFILE: NpcProfile = {
  id: 'tiujuh',
  displayName: 'Tiu Juh',
  subtitle: 'Mestre do Tesouro',
  accentHex: '#f59e0b',
  avatarPath: '/avatars/tiujuh.png',
}

export const TIA_FABS_PROFILE: NpcProfile = {
  id: 'tiafabe',
  displayName: 'Tia Fabs',
  subtitle: 'Patroa da Rodada',
  accentHex: '#ec4899',
  avatarPath: '/avatars/tiafabe.png',
}

export interface StageDefinition {
  number: 1 | 2 | 3 | 4 | 5
  shortTitle: string
  title: string
  icon: string
}

export const STAGES: StageDefinition[] = [
  {
    number: 1,
    shortTitle: 'Fase 1',
    title: 'Enigma do Universo',
    icon: '📜',
  },
  {
    number: 2,
    shortTitle: 'Fase 2',
    title: 'Experiência ou Véice',
    icon: '📸',
  },
  {
    number: 3,
    shortTitle: 'Fase 3',
    title: 'Desafio Relâmpago',
    icon: '🎮',
  },
  {
    number: 4,
    shortTitle: 'Fase 4',
    title: 'Mímica da Tia Fabs',
    icon: '🎭',
  },
  {
    number: 5,
    shortTitle: 'Final',
    title: 'O Baú do Tiu Juh',
    icon: '💰',
  },
]
