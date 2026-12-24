/**
 * Banco de perguntas 100% no tema Natal no estilo "Show do Milhão" para o bônus da Fase 1.
 * Todas as 16 perguntas são leves, natalinas e divertidas para toda a família.
 */

export interface ShowDoMilhaoQuestion {
  id: string
  question: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
}

export const SHOW_DO_MILHAO_QUESTIONS: ShowDoMilhaoQuestion[] = [
  {
    id: 'topo-arvore',
    question: 'O que tradicionalmente colocamos bem no topo da árvore de Natal?',
    options: ['Uma estrela', 'Uma melancia', 'Um guarda-chuva', 'Uma chuteira'],
    correctIndex: 0,
  },
  {
    id: 'data-natal',
    question: 'Em que dia e mês é comemorado o Dia de Natal?',
    options: ['24 de novembro', '25 de dezembro', '31 de dezembro', '12 de outubro'],
    correctIndex: 1,
  },
  {
    id: 'estacao-natal',
    question: 'Em qual estação do ano o Natal acontece aqui no Brasil?',
    options: ['Inverno', 'Outono', 'Verão', 'Primavera'],
    correctIndex: 2,
  },
  {
    id: 'rena-nariz',
    question: 'Qual é a cor do nariz brilhante da famosa rena Rodolfo (Rudolph)?',
    options: ['Azul', 'Verde', 'Dourado', 'Vermelho'],
    correctIndex: 3,
  },
  {
    id: 'boneco-neve',
    question: 'O que tradicionalmente é usado para fazer o nariz de um boneco de neve?',
    options: ['Uma cenoura', 'Uma banana', 'Um abacaxi', 'Um pepino'],
    correctIndex: 0,
  },
  {
    id: 'polo-norte',
    question: 'Onde fica tradicionalmente a fábrica de brinquedos do Papai Noel?',
    options: ['Deserto do Saara', 'Polo Norte', 'Floresta Amazônica', 'Ilha de Páscoa'],
    correctIndex: 1,
  },
  {
    id: 'treno-animais',
    question: 'Quais animais mágicos puxam o trenó voador do Papai Noel?',
    options: ['Cavalos-marinhos', 'Camelos', 'Renas', 'Cangurus'],
    correctIndex: 2,
  },
  {
    id: 'ajudantes-noel',
    question: 'Quem são os pequenos ajudantes mágicos que fabricam brinquedos com o Papai Noel?',
    options: ['Piratas', 'Astronautas', 'Bombeiros', 'Duendes (Elfos)'],
    correctIndex: 3,
  },
  {
    id: 'vespera-ceia',
    question: 'Em que noite as famílias brasileiras costumam se reunir para a Ceia de Natal?',
    options: ['Noite de 24 de dezembro', 'Noite de 1º de janeiro', 'Noite de 15 de novembro', 'Noite de 10 de dezembro'],
    correctIndex: 0,
  },
  {
    id: 'risada-noel',
    question: 'Qual é a famosa risada tradicional do Papai Noel?',
    options: ['Ha Ha Ha!', 'Ho Ho Ho!', 'Hi Hi Hi!', 'He He He!'],
    correctIndex: 1,
  },
  {
    id: 'grinch',
    question: 'No cinema, qual personagem verde e rabugento tentou roubar o Natal?',
    options: ['Shrek', 'Hulk', 'O Grinch', 'Yoda'],
    correctIndex: 2,
  },
  {
    id: 'cores-noel',
    question: 'Quais são as duas cores clássicas da roupa tradicional do Papai Noel?',
    options: ['Roxo e amarelo', 'Azul e laranja', 'Rosa e cinza', 'Vermelho e branco'],
    correctIndex: 3,
  },
  {
    id: 'panetone',
    question: 'Qual é o pão doce típico de Natal com frutas cristalizadas ou gotas de chocolate?',
    options: ['Panetone', 'Pão de queijo', 'Coxinha', 'Pamonha'],
    correctIndex: 0,
  },
  {
    id: 'chamine',
    question: 'Por onde o Papai Noel entra nas casas nas histórias clássicas de Natal?',
    options: ['Pelo ralo da pia', 'Pela chaminé', 'Pela caixa de correio', 'Pela geladeira'],
    correctIndex: 1,
  },
  {
    id: 'amigo-secreto',
    question: 'Como se chama a brincadeira de Natal em que sorteamos nomes para trocar presentes?',
    options: ['Esconde-esconde', 'Queimada', 'Amigo Secreto', 'Cabo de guerra'],
    correctIndex: 2,
  },
  {
    id: 'tres-reis',
    question: 'Segundo a tradição natalina do presépio, quantos eram os Reis Magos?',
    options: ['Dois', 'Quatro', 'Sete', 'Três'],
    correctIndex: 3,
  },
]

function pickRandomFromPool(pool: ShowDoMilhaoQuestion[]): ShowDoMilhaoQuestion {
  const index = Math.floor(Math.random() * pool.length)
  return pool[index]
}

/**
 * Sorteia 2 perguntas distintas do Show do Milhão.
 * Chamar APENAS dentro de event handlers (nunca durante render).
 */
export function pickInitialShowQuestions(): {
  questions: [ShowDoMilhaoQuestion, ShowDoMilhaoQuestion]
  usedIds: string[]
} {
  const first = pickRandomFromPool(SHOW_DO_MILHAO_QUESTIONS)
  const remaining = SHOW_DO_MILHAO_QUESTIONS.filter((q) => q.id !== first.id)
  const second = pickRandomFromPool(remaining)
  return {
    questions: [first, second],
    usedIds: [first.id, second.id],
  }
}

/**
 * Sorteia uma pergunta nova evitando repetir as já usadas.
 * Se todas as 16 tiverem sido usadas, reinicia o baralho.
 */
export function pickReplacementShowQuestion(usedIds: string[]): {
  question: ShowDoMilhaoQuestion
  usedIds: string[]
} {
  const usedSet = new Set(usedIds)
  const available = SHOW_DO_MILHAO_QUESTIONS.filter((q) => !usedSet.has(q.id))
  const pool = available.length > 0 ? available : SHOW_DO_MILHAO_QUESTIONS
  const question = pickRandomFromPool(pool)
  const nextUsedIds = available.length > 0 ? [...usedIds, question.id] : [question.id]
  return { question, usedIds: nextUsedIds }
}
