'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { GAME_TITLE, PUBLIC_GAME_URL } from '@/config/gameConfig'
import { PLAYER_IDS, PLAYERS } from '@/config/players'
import { PixelAvatar } from '@/components/PixelAvatar'
import { playClick } from '@/lib/sfx'

function subscribeNoop() {
  return () => {}
}

export function QrCodesView() {
  const localOrigin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => ''
  )
  const [useLocalOrigin, setUseLocalOrigin] = useState(false)

  const baseUrl =
    useLocalOrigin && localOrigin ? localOrigin : PUBLIC_GAME_URL

  return (
    <main className="mx-auto min-h-dvh w-full max-w-4xl px-4 py-8">
      <header className="mb-6 flex flex-col items-center gap-4 text-center print:mb-4">
        <p className="font-pixel text-[10px] uppercase tracking-widest text-emerald-300 print:text-black">
          🎄 Folha de Impressão do Tiu Juh
        </p>
        <h1 className="font-pixel text-base leading-relaxed text-amber-300 print:text-black">
          QR Codes — {GAME_TITLE}
        </h1>
        <p className="max-w-xl text-2xl text-slate-200 print:hidden">
          Recorte os 4 cartões abaixo e esconda ou entregue para cada sobrinho(a)
          na noite de Natal!
        </p>

        <div className="flex flex-wrap justify-center gap-3 print:hidden">
          <a
            href="/qrcodes/folha-a4-qrcodes.png"
            download="folha-a4-qrcodes.png"
            onClick={() => playClick()}
            className="pixel-btn pixel-btn-gold"
          >
            ⬇️ Baixar Folha A4 (PNG)
          </a>
          <button
            type="button"
            onClick={() => {
              playClick()
              window.print()
            }}
            className="pixel-btn pixel-btn-green"
          >
            🖨️ Imprimir QR Codes
          </button>
          <Link href="/" className="pixel-btn pixel-btn-slate">
            ← Voltar ao Jogo
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-lg text-slate-300 print:hidden">
          <span>
            URL dos QR Codes:{' '}
            <strong className="font-mono text-sm text-amber-200">
              {baseUrl}
            </strong>
          </span>
          {localOrigin && localOrigin !== PUBLIC_GAME_URL && (
            <button
              type="button"
              onClick={() => {
                playClick()
                setUseLocalOrigin((prev) => !prev)
              }}
              aria-pressed={useLocalOrigin}
              className="underline underline-offset-4 hover:text-amber-300"
            >
              {useLocalOrigin
                ? 'Usar URL oficial (tiujuh-game.vercel.app)'
                : 'Usar URL local atual'}
            </button>
          )}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-4">
        {PLAYER_IDS.map((id) => {
          const player = PLAYERS[id]
          const url = `${baseUrl}/play?p=${id}`

          return (
            <article
              key={id}
              className="pixel-panel flex flex-col items-center gap-4 p-5 text-center break-inside-avoid print:border-dashed print:border-black"
            >
              <div className="print:hidden">
                <PixelAvatar characterId={id} size={64} />
              </div>

              <div>
                <p className="font-pixel text-[10px] uppercase text-amber-300 print:text-black">
                  {player.universeBadge}
                </p>
                <h2 className="mt-1 font-pixel text-lg text-[#fff8e7] print:text-black">
                  {player.displayName}
                </h2>
                <p className="text-xl text-slate-300 print:text-neutral-700">
                  {player.themeName}
                </p>
              </div>

              <div className="border-4 border-slate-900 bg-white p-3">
                <QRCodeSVG
                  value={url}
                  size={176}
                  level="H"
                  includeMargin={false}
                  fgColor="#000000"
                  bgColor="#ffffff"
                />
              </div>

              <p className="text-xl leading-tight text-amber-200 print:text-black">
                Aponte a câmera do celular para iniciar sua Caça ao Tesouro!
              </p>

              <p className="break-all font-mono text-xs text-slate-400 print:text-neutral-700">
                {url}
              </p>

              <a
                href={`/qrcodes/qrcode-${id}.png`}
                download={`qrcode-${id}.png`}
                onClick={() => playClick()}
                className="pixel-btn pixel-btn-slate min-h-[42px] px-3 py-1.5 text-[9px] print:hidden"
              >
                ⬇️ Baixar PNG
              </a>
            </article>
          )
        })}
      </section>
    </main>
  )
}
