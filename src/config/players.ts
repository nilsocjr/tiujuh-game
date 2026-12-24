/**
 * Perfis centralizados dos 4 jogadores.
 * EDITE OS NOMES, SENHAS REPETIDAS E CHARADAS AQUI antes do deploy!
 */

export type PlayerId = 'biel' | 'gaby' | 'kalleo' | 'aimi'

export type MiniGameMode = 'catch' | 'snitch'

export interface Stage1RiddleConfig {
  title: string
  prompt: string
  placeholder: string
  acceptedAnswers: string[]
  keywords: string[]
  hint: string
}

export interface Stage3PrendaConfig {
  text: string
  dedicationLabel: string
  errorLabel: string
}

export interface Stage4MimicConfig {
  title: string
  action: string
  hint: string
}

export interface MiniGameConfig {
  mode: MiniGameMode
  title: string
  instruction: string
  targetCount: number
  goodLabel: string
  durationSec: number
  playerLabel: string
  goodEmoji: string
  badEmoji: string
  arenaLabel: string
}

export interface PlayerConfig {
  id: PlayerId
  displayName: string
  themeName: string
  universeBadge: string
  accentColor: string
  secondaryColor: string
  borderClass: string
  badgeClass: string
  avatarPath: string
  /**
   * Nomes aceitos no campo Login ("Seu nome é escrito, mas ninguém fala...").
   * Substitua ou adicione o nome completo/registrado de cada sobrinho(a).
   */
  acceptedLogins: string[]
  /**
   * Senha de número repetido configurada para este jogador.
   * PLACEHOLDER: edite com o número real antes da festa!
   */
  repeatedNumberPassword: string
  /** Mensagens divertidas do Tiu Juh quando o jogador erra o login/senha */
  loginTeases: string[]
  /** Charada personalizada da Fase 1 */
  stage1Riddle: Stage1RiddleConfig
  /** Configuração do mini-game da Fase 3 */
  miniGame: MiniGameConfig
  /** Prenda personalizada da Fase 3 (após perder a 1ª vida) */
  stage3Prenda: Stage3PrendaConfig
  /** Desafio de mímica da Fase 4 para agradar a Tia Fabs */
  stage4Mimic: Stage4MimicConfig
}

export const PLAYER_IDS: PlayerId[] = ['biel', 'gaby', 'kalleo', 'aimi']

export const PLAYERS: Record<PlayerId, PlayerConfig> = {
  biel: {
    id: 'biel',
    displayName: 'Biel',
    themeName: 'Motocross de Trilha Natalino',
    universeBadge: '🏍️ TRILHA NATALINA',
    accentColor: '#22c55e',
    secondaryColor: '#ea580c',
    borderClass: 'border-emerald-400',
    badgeClass: 'bg-emerald-950/90 text-emerald-300 border-emerald-500',
    avatarPath: '/avatars/biel.png',
    // TODO: Adicione o nome completo de registro do Biel se quiser exigir ou aceitar completo
    acceptedLogins: ['gabriel', 'biel'],
    // TODO: Edite o número repetido real do Biel
    repeatedNumberPassword: '1111',
    loginTeases: [
      'Ih, derrapou na lama antes mesmo da largada, Biel! Tenta o nome certo ou o número repetido!',
      'Calma aí piloto! Acelera o cérebro — ou chama o nome de alguém especial pra escapar da bronca!',
      'O trenó tá esperando! Confere o nome escrito no registro ou a senha de dígitos iguais!',
    ],
    stage1Riddle: {
      title: 'Resgate na Lama do Noel',
      prompt:
        'O trenó do Papai Noel atolou até o eixo na lama da trilha! Antes de acelerar a moto para puxar o Noel, qual equipamento de proteção na cabeça NUNCA pode faltar pro piloto?',
      placeholder: 'Digite o equipamento...',
      acceptedAnswers: [
        'capacete',
        'o capacete',
        'capacete de trilha',
        'capacete de motocross',
      ],
      keywords: ['capacete'],
      hint: 'Tiu Juh diz: Protege o cabeção antes de acelerar no barro! Começa com CA e termina com CETE!',
    },
    miniGame: {
      mode: 'catch',
      title: 'Trilha do Noel',
      instruction:
        'Deslize a moto para pegar 7 presentes na trilha desviando das pedras e lama!',
      targetCount: 7,
      goodLabel: 'Presentes',
      durationSec: 25,
      playerLabel: 'Moto',
      goodEmoji: '🎁',
      badEmoji: '🪨',
      arenaLabel: 'Arena da trilha de motocross',
    },
    stage3Prenda: {
      text: 'Cantar "Parabéns pra Você" em alto e bom som e dedicar para o seu Pai! 🎂🎶',
      dedicationLabel: 'ao seu Pai',
      errorLabel: 'pro seu Pai',
    },
    stage4Mimic: {
      title: 'PILOTO DE TRILHA NO BARRO! 🏍️💨',
      action:
        "Imite um piloto de motocross atolado na lama até o pescoço, acelerando com força 'BRAAAAP!', empinando a moto e saltando um barranco!",
      hint: 'Dica: Tem que fazer o som do motor com a boca e segurar o guidão imaginário!',
    },
  },
  gaby: {
    id: 'gaby',
    displayName: 'Gaby',
    themeName: 'Hogwarts em Dezembro',
    universeBadge: '⚡ HOGWARTS NEVADO',
    accentColor: '#be123c',
    secondaryColor: '#f59e0b',
    borderClass: 'border-amber-400',
    badgeClass: 'bg-rose-950/90 text-amber-300 border-amber-500',
    avatarPath: '/avatars/gaby.png',
    // TODO: Ajuste para a grafia exata do nome completo da Gaby
    acceptedLogins: [
      'gabriela',
      'gabrielle',
      'gabriely',
      'gabrielly',
      'gabi',
      'gaby',
    ],
    // TODO: Edite o número repetido real da Gaby
    repeatedNumberPassword: '2222',
    loginTeases: [
      'Quase uma bruxa de Hogwarts, mas esqueceu o feitiço do login! Tenta de novo, Gaby!',
      'Dumbledore ia rir dessa senha aí... Usa seu número repetido ou o nome de alguém muito especial!',
      'Expelliarmus no erro! Pensa no nome do registro e tenta mais uma vez!',
    ],
    stage1Riddle: {
      title: 'O Baú Enfeitiçado de Natal',
      prompt:
        'O primeiro baú mágico de Natal está trancado com feitiço de Hogwarts! Empunhe sua varinha e digite o famoso feitiço usado para destrancar portas e baús!',
      placeholder: 'Digite o feitiço...',
      acceptedAnswers: [
        'alohomora',
        'feitico alohomora',
        'alo mora',
        'alohamora',
        'alorromora',
        'alo romora',
        'alo amora',
      ],
      keywords: ['alohomora'],
      hint: 'Tiu Juh diz: A Hermione usou no primeiro ano! Começa com ALOHO... e termina com MORA!',
    },
    miniGame: {
      mode: 'snitch',
      title: 'Caça ao Pomo de Natal',
      instruction:
        'Toque 6 vezes no Pomo de Ouro natalino antes do tempo acabar!',
      targetCount: 6,
      goodLabel: 'Pomos',
      durationSec: 25,
      playerLabel: 'Varinha',
      goodEmoji: '✨',
      badEmoji: '❄️',
      arenaLabel: 'Arena mágica do Pomo de Ouro',
    },
    stage3Prenda: {
      text: 'Cantar "Parabéns pra Você" em alto e bom som e dedicar para o seu Pai! 🎂🎶',
      dedicationLabel: 'ao seu Pai',
      errorLabel: 'pro seu Pai',
    },
    stage4Mimic: {
      title: 'BRUXA NO CAMPEONATO DE QUADRIBOL! 🧙‍♀️🧹',
      action:
        'Imite voar em alta velocidade em cima de uma vassoura mágica perseguindo o Pomo de Ouro ou lançando um feitiço dramático duelando com a varinha!',
      hint: "Dica: Vale gritar 'Alohomora' ou fazer pose de quem pegou o pomo no ar!",
    },
  },
  kalleo: {
    id: 'kalleo',
    displayName: 'Kalleo',
    themeName: 'Grand Line de Natal',
    universeBadge: '🏴‍☠️ GRAND LINE',
    accentColor: '#ef4444',
    secondaryColor: '#0ea5e9',
    borderClass: 'border-sky-400',
    badgeClass: 'bg-red-950/90 text-sky-200 border-sky-400',
    avatarPath: '/avatars/kalleo.png',
    // TODO: Adicione o nome completo de registro do Kalleo se desejar
    acceptedLogins: ['kalleo', 'kaleo', 'caleo'],
    // TODO: Edite o número repetido real do Kalleo
    repeatedNumberPassword: '3333',
    loginTeases: [
      'A Marinha interceptou essa senha furada! Tenta de novo, capitão Kalleo!',
      'Seu Log Pose tá rodando em círculos! Põe seu número repetido ou o nome de alguém especial!',
      'Ei pirata! Nem o Chopper caiu nessa! Confere o nome escrito e tenta outra vez!',
    ],
    stage1Riddle: {
      title: 'A Ilha de Natal da Grand Line',
      prompt:
        "O Log Pose apontou para a Ilha de Natal na Grand Line! Para provar que você é do bando do Chapéu de Palha, complete o grito famoso do Luffy: 'Eu vou ser o ___ ___ _______!'",
      placeholder: 'Complete o grito pirata...',
      acceptedAnswers: [
        'rei dos piratas',
        'o rei dos piratas',
        'rei pirata',
        'chapeu de palha',
        'one piece',
      ],
      keywords: ['rei dos piratas', 'chapeu de palha'],
      hint: 'Tiu Juh diz: Três palavras lendárias do Luffy: R__ dos P______!',
    },
    miniGame: {
      mode: 'catch',
      title: 'Chuva na Grand Line',
      instruction:
        'Mova o barco pirata para pegar 7 Akuma no Mi natalinas desviando das bombas da Marinha!',
      targetCount: 7,
      goodLabel: 'Akuma no Mi',
      durationSec: 25,
      playerLabel: 'Barco',
      goodEmoji: '🍇',
      badEmoji: '💣',
      arenaLabel: 'Arena marítima da Grand Line',
    },
    stage3Prenda: {
      text: 'Cantar "Parabéns pra Você" em alto e bom som e dedicar para o Sogrão! 🎂🎶',
      dedicationLabel: 'ao Sogrão',
      errorLabel: 'pro Sogrão',
    },
    stage4Mimic: {
      title: 'O REI DOS PIRATAS EM AÇÃO! 🏴‍☠️🍖',
      action:
        "Imite o Luffy usando o soco esticado 'GOMU GOMU NO PISTOL!', devorando um pedaço gigante de carne de pirata e segurando o chapéu no vento!",
      hint: 'Dica: Estique bem os braços e faça pose de pirata corajoso!',
    },
  },
  aimi: {
    id: 'aimi',
    displayName: 'Aimi',
    themeName: 'Castelo Encantado de Natal',
    universeBadge: '👑 REINO ENCANTADO',
    accentColor: '#ec4899',
    secondaryColor: '#fbbf24',
    borderClass: 'border-pink-400',
    badgeClass: 'bg-pink-950/90 text-pink-200 border-pink-400',
    avatarPath: '/avatars/aimi.png',
    // TODO: Adicione o nome completo de registro da Aimi se quiser exigir ou aceitar completo
    acceptedLogins: ['aimi', 'aime', 'aimee', 'princesa aimi'],
    // TODO: Edite o número repetido real da Aimi
    repeatedNumberPassword: '4444',
    loginTeases: [
      'A carruagem virou abóbora antes da meia-noite, Aimi! Tenta o nome certo ou o número repetido!',
      'Espelho, espelho meu... essa senha tá errada! Chama o nome de alguém especial pra escapar da bronca!',
      'O Baile Real tá esperando! Confere o nome escrito no registro ou a senha de dígitos iguais!',
    ],
    stage1Riddle: {
      title: 'O Baile Real de Natal',
      prompt:
        'Os portões do Castelo Encantado congelaram na noite de Natal! Para a Fada Madrinha liberar a passagem real, responda: o que a Cinderela deixou cair na escadaria do castelo quando badalou meia-noite? (Dica: era feito de cristal!)',
      placeholder: 'Digite o objeto mágico...',
      acceptedAnswers: [
        'sapatinho',
        'sapato',
        'sapatinho de cristal',
        'sapato de cristal',
        'o sapatinho de cristal',
        'sapatinho de vidro',
        'cristal',
      ],
      keywords: ['sapatinho', 'sapato', 'cristal'],
      hint: 'Tiu Juh diz: É aquilo que ela calçava no pé e o príncipe usou pra encontrar a princesa! Um S________ de Cristal!',
    },
    miniGame: {
      mode: 'catch',
      title: 'Baile Encantado de Natal',
      instruction:
        'Deslize a carruagem real para pegar 7 coroas encantadas desviando das poções da Bruxa Má!',
      targetCount: 7,
      goodLabel: 'Coroas',
      durationSec: 25,
      playerLabel: 'Princesa',
      goodEmoji: '👑',
      badEmoji: '🧪',
      arenaLabel: 'Salão real do Castelo Encantado',
    },
    stage3Prenda: {
      text: 'Cantar "Parabéns pra Você" em alto e bom som e dedicar para o Tio Célio! 🎂🎶',
      dedicationLabel: 'ao Tio Célio',
      errorLabel: 'pro Tio Célio',
    },
    stage4Mimic: {
      title: 'A COROAÇÃO DA PRINCESA! 👑✨',
      action:
        'Imite uma princesa real em sua cerimônia de coroação: segurando as pontas do vestido longo, acenando para o reino e fazendo uma reverência real!',
      hint: 'Dica: Postura real, aceno de mão gracioso e sorrisão de realeza!',
    },
  },
}

export function isValidPlayerId(value: string | undefined | null): value is PlayerId {
  if (!value) return false
  return value === 'biel' || value === 'gaby' || value === 'kalleo' || value === 'aimi'
}
