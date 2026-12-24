# 🎄 A Caça ao Tesouro de Natal do Tiu Juh

Aplicação web mobile-first em estilo **RPG 16-bit Pixel Art** feita em **Next.js (App Router) + TypeScript + Tailwind CSS**, estruturada para rodar **100% no Free Tier da Vercel** sem banco de dados (progresso salvo no `localStorage` do celular de cada jogador).

## Checklist Antes do Deploy na Vercel

Edite apenas os arquivos abaixo antes da noite de Natal:

1. **`src/config/gameConfig.ts`**
   - `TIU_JUH_WHATSAPP`: coloque seu número real no formato `55 + DDD + número` (ex.: `"5541999998888"`).
   - `SPECIAL_PASSWORDS`: lista de senhas especiais aceitas no Login Charada (padrão: `["gaby", "tiujuh", "tiu juh"]`).
   - `VO_CLEUSA_SECRET_PHRASE`: frase da Vó Cleusa (`"meus netos mimados"`) para liberar a 2ª vida na Fase 3 (`stage3Prenda` personalizada por jogador em `src/config/players.ts`).
   - *(A Fase 4 agora é a mímica interativa **"Agradar a Tia Fabs!"** — não precisa mais de senha secreta.)*

2. **`src/config/players.ts`**
   - Ajuste `acceptedLogins` (nomes completos/apelidos aceitos no campo Login).
   - Ajuste `repeatedNumberPassword` (número repetido real de `biel`, `gaby`, `kalleo` e `aimi`).
   - Se quiser, personalize os textos de `stage1Riddle` e `loginTeases`.

3. **Pasta `public/avatars/`**
   - Adicione os sprites gerados em pixel art (PNG 1:1):
     - `public/avatars/biel.png`
     - `public/avatars/gaby.png`
     - `public/avatars/kalleo.png`
     - `public/avatars/aimi.png`
     - `public/avatars/tiafabe.png`
     - `public/avatars/tiujuh.png`
     - `public/avatars/vocleusa.png`
     - `public/avatars/vonilso.png`
   - Enquanto os arquivos não estiverem lá, o jogo exibe automaticamente avatares pixel art em SVG como fallback.

4. **Variável de Ambiente Opcional (`.env.local` / Vercel Environment Variables)**
   - `GEMINI_API_KEY`: chave gratuita do [Google AI Studio](https://aistudio.google.com/apikey) para análise automática da foto na Fase 2 (`gemini-2.5-flash`).
   - Se não configurar (ou se a rede/API falhar na festa), o jogo abre automaticamente um **modal interativo de fallback** (*"Vó Lindona"* / *"Outro Matusalém"*) para nunca travar a brincadeira.

## Como Imprimir os QR Codes

Depois de fazer o deploy na Vercel (ou rodando localmente), acesse:

```
https://seu-projeto.vercel.app/qrcodes
```

A página gera automaticamente os 4 QR Codes apontando para `/play?p=biel`, `/play?p=gaby`, `/play?p=kalleo` e `/play?p=aimi` com botão **Imprimir QR Codes**.

## Desenvolvimento Local

```bash
pnpm install
pnpm dev
```

Para validar antes do deploy:

```bash
pnpm lint
pnpm build
```
