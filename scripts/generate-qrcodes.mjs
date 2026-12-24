import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QRCodeSVG } from 'qrcode.react'

const require = createRequire(import.meta.url)
const nextEntry = require.resolve('next')
const sharp = require(require.resolve('sharp', { paths: [nextEntry] }))

const BASE_URL = 'https://tiujuh-game.vercel.app'
const ROOT_DIR = process.cwd()
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'qrcodes')
const AVATARS_DIR = path.join(ROOT_DIR, 'public', 'avatars')

const PLAYERS = [
  {
    id: 'biel',
    name: 'BIEL',
    badge: 'TRILHA NATALINA',
    theme: 'Motocross de Trilha Natalino',
    accent: '#16a34a',
    accentDark: '#14532d',
    accentSoft: '#dcfce7',
    sprite: `
      <rect width="16" height="16" fill="#0f291e" />
      <rect x="4" y="1" width="7" height="2" fill="#dc2626" />
      <rect x="3" y="2" width="9" height="2" fill="#dc2626" />
      <rect x="11" y="2" width="2" height="2" fill="#dc2626" />
      <rect x="12" y="3" width="2" height="2" fill="#fff8e7" />
      <rect x="3" y="4" width="10" height="1" fill="#fff8e7" />
      <rect x="3" y="5" width="10" height="4" fill="#16a34a" />
      <rect x="2" y="6" width="12" height="3" fill="#22c55e" />
      <rect x="4" y="6" width="8" height="3" fill="#0f172a" />
      <rect x="5" y="7" width="3" height="1" fill="#38bdf8" />
      <rect x="9" y="7" width="2" height="1" fill="#fde047" />
      <rect x="4" y="9" width="8" height="2" fill="#ea580c" />
      <rect x="6" y="10" width="4" height="1" fill="#0f172a" />
      <rect x="2" y="11" width="12" height="5" fill="#15803d" />
      <rect x="5" y="11" width="6" height="5" fill="#ea580c" />
      <rect x="7" y="12" width="2" height="3" fill="#fff8e7" />
    `,
  },
  {
    id: 'gaby',
    name: 'GABY',
    badge: 'HOGWARTS NEVADO',
    theme: 'Hogwarts em Dezembro',
    accent: '#be123c',
    accentDark: '#881337',
    accentSoft: '#ffe4e6',
    sprite: `
      <rect width="16" height="16" fill="#240b18" />
      <rect x="4" y="1" width="6" height="2" fill="#dc2626" />
      <rect x="3" y="2" width="8" height="2" fill="#be123c" />
      <rect x="10" y="2" width="2" height="2" fill="#be123c" />
      <rect x="11" y="3" width="2" height="2" fill="#fff8e7" />
      <rect x="3" y="4" width="9" height="1" fill="#fff8e7" />
      <rect x="3" y="5" width="9" height="6" fill="#451a03" />
      <rect x="2" y="6" width="1" height="5" fill="#451a03" />
      <rect x="12" y="6" width="1" height="4" fill="#451a03" />
      <rect x="4" y="5" width="7" height="5" fill="#fed7aa" />
      <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
      <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
      <rect x="6" y="9" width="3" height="1" fill="#be123c" />
      <rect x="3" y="10" width="9" height="2" fill="#9f1239" />
      <rect x="5" y="10" width="2" height="2" fill="#f59e0b" />
      <rect x="9" y="10" width="2" height="2" fill="#f59e0b" />
      <rect x="4" y="12" width="2" height="3" fill="#f59e0b" />
      <rect x="4" y="13" width="2" height="1" fill="#9f1239" />
      <rect x="2" y="12" width="10" height="4" fill="#1e1b4b" />
      <rect x="4" y="12" width="2" height="4" fill="#f59e0b" />
      <rect x="12" y="7" width="1" height="7" fill="#78350f" />
      <rect x="12" y="5" width="2" height="2" fill="#fde047" />
      <rect x="14" y="4" width="1" height="1" fill="#fef08a" />
      <rect x="11" y="4" width="1" height="1" fill="#fef08a" />
      <rect x="14" y="7" width="1" height="1" fill="#fef08a" />
    `,
  },
  {
    id: 'kalleo',
    name: 'KALLEO',
    badge: 'GRAND LINE',
    theme: 'Grand Line de Natal',
    accent: '#dc2626',
    accentDark: '#7f1d1d',
    accentSoft: '#e0f2fe',
    sprite: `
      <rect width="16" height="16" fill="#0b2239" />
      <rect x="4" y="2" width="8" height="2" fill="#facc15" />
      <rect x="3" y="3" width="10" height="2" fill="#eab308" />
      <rect x="3" y="4" width="10" height="1" fill="#dc2626" />
      <rect x="1" y="5" width="14" height="1" fill="#facc15" />
      <rect x="10" y="3" width="2" height="1" fill="#16a34a" />
      <rect x="11" y="4" width="1" height="1" fill="#ef4444" />
      <rect x="4" y="6" width="8" height="5" fill="#fed7aa" />
      <rect x="4" y="6" width="8" height="1" fill="#0f172a" />
      <rect x="5" y="8" width="1" height="1" fill="#0f172a" />
      <rect x="10" y="8" width="1" height="1" fill="#0f172a" />
      <rect x="6" y="10" width="4" height="1" fill="#fff8e7" />
      <rect x="2" y="11" width="12" height="5" fill="#dc2626" />
      <rect x="6" y="11" width="4" height="5" fill="#fed7aa" />
      <rect x="5" y="12" width="1" height="1" fill="#facc15" />
      <rect x="5" y="14" width="1" height="1" fill="#facc15" />
      <rect x="10" y="12" width="1" height="1" fill="#facc15" />
      <rect x="10" y="14" width="1" height="1" fill="#facc15" />
      <rect x="3" y="15" width="10" height="1" fill="#0ea5e9" />
    `,
  },
  {
    id: 'aimi',
    name: 'AIMI',
    badge: 'REINO ENCANTADO',
    theme: 'Castelo Encantado de Natal',
    accent: '#db2777',
    accentDark: '#831843',
    accentSoft: '#fce7f3',
    sprite: `
      <rect width="16" height="16" fill="#2a0e38" />
      <rect x="1" y="2" width="1" height="1" fill="#fef08a" />
      <rect x="14" y="3" width="1" height="1" fill="#fef08a" />
      <rect x="13" y="1" width="1" height="1" fill="#fbcfe8" />
      <rect x="5" y="2" width="1" height="2" fill="#facc15" />
      <rect x="7" y="1" width="2" height="3" fill="#fde047" />
      <rect x="10" y="2" width="1" height="2" fill="#facc15" />
      <rect x="4" y="3" width="8" height="2" fill="#facc15" />
      <rect x="7" y="3" width="2" height="1" fill="#ec4899" />
      <rect x="3" y="5" width="10" height="6" fill="#5c2d16" />
      <rect x="2" y="6" width="1" height="6" fill="#5c2d16" />
      <rect x="13" y="6" width="1" height="6" fill="#5c2d16" />
      <rect x="4" y="5" width="8" height="5" fill="#fed7aa" />
      <rect x="5" y="7" width="1" height="1" fill="#0f172a" />
      <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
      <rect x="4" y="8" width="1" height="1" fill="#f9a8d4" />
      <rect x="11" y="8" width="1" height="1" fill="#f9a8d4" />
      <rect x="6" y="9" width="4" height="1" fill="#db2777" />
      <rect x="3" y="10" width="10" height="2" fill="#fff8e7" />
      <rect x="2" y="12" width="12" height="4" fill="#ec4899" />
      <rect x="5" y="11" width="6" height="5" fill="#f472b6" />
      <rect x="7" y="11" width="2" height="5" fill="#fde047" />
      <rect x="3" y="12" width="2" height="4" fill="#db2777" />
      <rect x="11" y="12" width="2" height="4" fill="#db2777" />
      <rect x="6" y="14" width="4" height="1" fill="#fbcfe8" />
    `,
  },
]

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function renderPixelHolly(x, y, scale = 4) {
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})" shape-rendering="crispEdges">
      <rect x="0" y="2" width="3" height="2" fill="#15803d" />
      <rect x="1" y="1" width="2" height="2" fill="#16a34a" />
      <rect x="5" y="2" width="3" height="2" fill="#15803d" />
      <rect x="5" y="1" width="2" height="2" fill="#16a34a" />
      <rect x="3" y="2" width="2" height="2" fill="#dc2626" />
      <rect x="2" y="3" width="2" height="2" fill="#ef4444" />
      <rect x="4" y="3" width="2" height="2" fill="#b91c1c" />
    </g>
  `
}

function renderPixelTree(x, y, scale = 5) {
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})" shape-rendering="crispEdges">
      <rect x="4" y="0" width="2" height="2" fill="#f59e0b" />
      <rect x="3" y="2" width="4" height="2" fill="#16a34a" />
      <rect x="2" y="4" width="6" height="2" fill="#15803d" />
      <rect x="1" y="6" width="8" height="2" fill="#16a34a" />
      <rect x="0" y="8" width="10" height="2" fill="#14532d" />
      <rect x="4" y="10" width="2" height="2" fill="#78350f" />
      <rect x="3" y="5" width="1" height="1" fill="#ef4444" />
      <rect x="6" y="7" width="1" height="1" fill="#fde047" />
      <rect x="2" y="8" width="1" height="1" fill="#38bdf8" />
      <rect x="7" y="9" width="1" height="1" fill="#ef4444" />
    </g>
  `
}

function renderQrMarkup(url, size) {
  return renderToStaticMarkup(
    React.createElement(QRCodeSVG, {
      value: url,
      size,
      level: 'H',
      marginSize: 2,
      fgColor: '#000000',
      bgColor: '#FFFFFF',
    })
  )
}

function buildCardSvg(player, hasRealAvatar) {
  const width = 1000
  const height = 1300
  const url = `${BASE_URL}/play?p=${player.id}`
  const displayUrl = `tiujuh-game.vercel.app/play?p=${player.id}`
  const qrSize = 520
  const qrX = (width - qrSize) / 2 // 240
  const qrY = 534

  const rawQr = renderQrMarkup(url, qrSize)
  const positionedQr = rawQr.replace('<svg ', `<svg x="${qrX}" y="${qrY}" `)

  const fallbackSpriteSvg = hasRealAvatar
    ? ''
    : `<svg x="392" y="178" width="216" height="216" viewBox="0 0 16 16" shape-rendering="crispEdges">${player.sprite}</svg>`

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#ffffff" />

  <!-- Moldura pixel art dupla para impressão limpa -->
  <rect x="28" y="28" width="${width - 56}" height="${height - 56}" fill="#ffffff" stroke="${player.accent}" stroke-width="14" />
  <rect x="52" y="52" width="${width - 104}" height="${height - 104}" fill="none" stroke="${player.accentDark}" stroke-width="5" stroke-dasharray="18 10" />

  <!-- Faixa de destaque no topo -->
  <rect x="56" y="56" width="${width - 112}" height="96" fill="${player.accentSoft}" />
  ${renderPixelHolly(88, 88, 6)}
  ${renderPixelHolly(width - 136, 88, 6)}

  <text x="${width / 2}" y="96" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3" fill="${player.accentDark}">
    CAÇA AO TESOURO DE NATAL DO TIU JUH
  </text>
  <text x="${width / 2}" y="132" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="${player.accent}">
    ${escapeXml(player.badge)}
  </text>

  <!-- Moldura do Avatar (232x232 com portrait 216x216 composto via sharp) -->
  <rect x="384" y="170" width="232" height="232" fill="${player.accentSoft}" stroke="${player.accent}" stroke-width="8" />
  ${fallbackSpriteSvg}

  <!-- Nome e Tema -->
  <text x="${width / 2}" y="456" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="52" font-weight="900" letter-spacing="4" fill="#0f172a">
    ${escapeXml(player.name)}
  </text>
  <text x="${width / 2}" y="494" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="600" fill="#475569">
    ${escapeXml(player.theme)}
  </text>

  <!-- Moldura do QR Code -->
  <rect x="${qrX - 16}" y="${qrY - 16}" width="${qrSize + 32}" height="${qrSize + 32}" fill="#ffffff" stroke="#0f172a" stroke-width="10" />
  ${positionedQr}

  <!-- Instrução e URL -->
  <text x="${width / 2}" y="1114" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="800" fill="#0f172a">
    Aponte a câmera do celular
  </text>
  <text x="${width / 2}" y="1152" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="27" font-weight="600" fill="#334155">
    para iniciar sua Caça ao Tesouro!
  </text>

  <rect x="118" y="1176" width="${width - 236}" height="50" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="3" />
  <text x="${width / 2}" y="1209" text-anchor="middle" font-family="Menlo, Courier New, monospace" font-size="24" font-weight="700" fill="#0f172a">
    ${escapeXml(displayUrl)}
  </text>
</svg>`
}

function buildCenterBadgeFrameSvg(player, frameSize = 168) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${frameSize}" height="${frameSize}" viewBox="0 0 ${frameSize} ${frameSize}">
  <rect width="${frameSize}" height="${frameSize}" fill="#ffffff" />
  <rect x="6" y="6" width="${frameSize - 12}" height="${frameSize - 12}" fill="${player.accentSoft}" stroke="${player.accent}" stroke-width="6" />
</svg>`
}

function buildPureQrSvg(player) {
  const url = `${BASE_URL}/play?p=${player.id}`
  return renderQrMarkup(url, 800)
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })

  const cardBuffers = []

  for (const player of PLAYERS) {
    const avatarPath = path.join(AVATARS_DIR, `${player.id}.png`)
    const hasRealAvatar = fs.existsSync(avatarPath)

    // 1. QR Code puro (preto no branco)
    const pureSvg = buildPureQrSvg(player)
    const pureOut = path.join(OUTPUT_DIR, `qr-puro-${player.id}.png`)
    const pureBuffer = await sharp(Buffer.from(pureSvg))
      .resize(800, 800, { kernel: sharp.kernel.nearest })
      .png()
      .toBuffer()
    fs.writeFileSync(pureOut, pureBuffer)

    // 2. QR Code com avatar no centro (level H = 30% correção de erro)
    const badgeSize = 168
    const badgeAvatarSize = 152
    const badgePos = Math.round((800 - badgeSize) / 2) // 316
    const badgeFrameBuf = await sharp(
      Buffer.from(buildCenterBadgeFrameSvg(player, badgeSize))
    )
      .png()
      .toBuffer()

    const badgeAvatarBuf = hasRealAvatar
      ? await sharp(avatarPath)
          .resize(badgeAvatarSize, badgeAvatarSize, {
            kernel: sharp.kernel.nearest,
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .png()
          .toBuffer()
      : await sharp(
          Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${badgeAvatarSize}" height="${badgeAvatarSize}" viewBox="0 0 16 16" shape-rendering="crispEdges">${player.sprite}</svg>`
          )
        )
          .png()
          .toBuffer()

    const centerBadgeBuf = await sharp(badgeFrameBuf)
      .composite([
        {
          input: badgeAvatarBuf,
          left: Math.round((badgeSize - badgeAvatarSize) / 2),
          top: Math.round((badgeSize - badgeAvatarSize) / 2),
        },
      ])
      .png()
      .toBuffer()

    const qrAvatarOut = path.join(OUTPUT_DIR, `qr-avatar-${player.id}.png`)
    await sharp(pureBuffer)
      .composite([{ input: centerBadgeBuf, left: badgePos, top: badgePos }])
      .png()
      .toFile(qrAvatarOut)

    // 3. Cartão individual completo (1000x1300) com retrato 216x216
    const cardSvg = buildCardSvg(player, hasRealAvatar)
    let cardBuffer = await sharp(Buffer.from(cardSvg))
      .resize(1000, 1300)
      .png()
      .toBuffer()

    if (hasRealAvatar) {
      const cardAvatarBuf = await sharp(avatarPath)
        .resize(216, 216, {
          kernel: sharp.kernel.nearest,
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer()

      cardBuffer = await sharp(cardBuffer)
        .composite([{ input: cardAvatarBuf, left: 392, top: 178 }])
        .png()
        .toBuffer()
    }

    const cardOut = path.join(OUTPUT_DIR, `qrcode-${player.id}.png`)
    fs.writeFileSync(cardOut, cardBuffer)
    cardBuffers.push(cardBuffer)

    console.log(
      `Gerado: ${path.basename(cardOut)}, ${path.basename(qrAvatarOut)} e ${path.basename(pureOut)} (avatar: ${hasRealAvatar ? 'PNG real' : 'SVG fallback'})`
    )
  }

  // 4. Folha A4 (300 DPI: 2480 x 3508 px) com grade 2x2 e linhas tracejadas de recorte
  const a4W = 2480
  const a4H = 3508
  const sheetBgSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${a4W}" height="${a4H}" viewBox="0 0 ${a4W} ${a4H}">
  <rect width="${a4W}" height="${a4H}" fill="#ffffff" />

  ${renderPixelTree(120, 86, 12)}
  ${renderPixelTree(a4W - 240, 86, 12)}

  <text x="${a4W / 2}" y="138" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="52" font-weight="900" letter-spacing="4" fill="#991b1b">
    A CAÇA AO TESOURO DE NATAL DO TIU JUH
  </text>
  <text x="${a4W / 2}" y="198" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="32" font-weight="600" fill="#334155">
    Recorte nas linhas tracejadas e entregue para cada jogador!  •  tiujuh-game.vercel.app
  </text>

  <!-- Guias de recorte 2x2 -->
  <line x1="${a4W / 2}" y1="260" x2="${a4W / 2}" y2="${a4H - 120}" stroke="#94a3b8" stroke-width="4" stroke-dasharray="22 18" />
  <line x1="100" y1="1825" x2="${a4W - 100}" y2="1825" stroke="#94a3b8" stroke-width="4" stroke-dasharray="22 18" />

  <text x="${a4W / 2}" y="${a4H - 58}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#64748b">
    Biel  •  Gaby  •  Kalleo  •  Aimi   |   Natal em Família 2026
  </text>
</svg>`

  const cardPositions = [
    { left: 150, top: 320 },
    { left: 1330, top: 320 },
    { left: 150, top: 1920 },
    { left: 1330, top: 1920 },
  ]

  const sheetOut = path.join(OUTPUT_DIR, 'folha-a4-qrcodes.png')
  await sharp(Buffer.from(sheetBgSvg))
    .composite(
      cardBuffers.map((input, idx) => ({
        input,
        left: cardPositions[idx].left,
        top: cardPositions[idx].top,
      }))
    )
    .png()
    .toFile(sheetOut)

  console.log(`Gerado: ${path.basename(sheetOut)} (${a4W}x${a4H}px)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
