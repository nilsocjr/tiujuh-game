function PixelReindeer({
  x,
  y,
  rudolph = false,
}: {
  x: number
  y: number
  rudolph?: boolean
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Galhos / chifres dourados */}
      <rect x="25" y="1" width="2" height="5" fill="#fcd34d" />
      <rect x="23" y="2" width="2" height="2" fill="#fcd34d" />
      <rect x="28" y="0" width="2" height="6" fill="#f59e0b" />
      <rect x="30" y="1" width="2" height="2" fill="#f59e0b" />
      {/* Cabeça e focinho */}
      <rect x="24" y="6" width="8" height="6" fill="#b45309" />
      <rect x="30" y="8" width="4" height="4" fill="#92400e" />
      <rect x="28" y="7" width="1.5" height="1.5" fill="#0f172a" />
      {/* Nariz vermelho brilhante do Rudolph */}
      {rudolph ? (
        <>
          <rect x="33" y="8" width="3" height="3" fill="#ef4444" />
          <rect x="36" y="8" width="2" height="2" fill="#fca5a5" opacity="0.7" />
        </>
      ) : (
        <rect x="33" y="9" width="2" height="2" fill="#451a03" />
      )}
      {/* Pescoço e coleira natalina dourada */}
      <rect x="21" y="10" width="5" height="6" fill="#92400e" />
      <rect x="20" y="13" width="6" height="2" fill="#dc2626" />
      <rect x="24" y="14" width="2" height="2" fill="#fde047" />
      {/* Corpo + rabinho branco */}
      <rect x="7" y="14" width="16" height="8" fill="#92400e" />
      <rect x="9" y="19" width="12" height="3" fill="#fde68a" />
      <rect x="5" y="14" width="3" height="3" fill="#fff8e7" />
      {/* Perninhas galopando */}
      <g className="reindeer-legs">
        <rect x="6" y="21" width="3" height="5" fill="#78350f" />
        <rect x="3" y="24" width="4" height="3" fill="#451a03" />
        <rect x="11" y="22" width="3" height="4" fill="#78350f" />
        <rect x="19" y="21" width="3" height="5" fill="#78350f" />
        <rect x="22" y="24" width="4" height="3" fill="#451a03" />
        <rect x="16" y="22" width="3" height="4" fill="#78350f" />
      </g>
    </g>
  )
}

/**
 * Animação surpresa em pixel art: um VW Santana Quantum (perua quadrada clássica
 * com bagageiro cheio de presentes) voando pelos céus puxado por renas!
 */
export function FlyingQuantumSleigh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-10 z-30 h-24 overflow-hidden print:hidden"
    >
      <div className="quantum-flyby-track w-[236px] sm:w-[272px]">
        <div className="quantum-bob">
          <svg
            viewBox="0 0 228 58"
            shapeRendering="crispEdges"
            className="block h-auto w-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)]"
          >
            {/* Poeira mágica / estrelinhas atrás do para-choque */}
            <rect x="2" y="34" width="3" height="3" fill="#fde047" />
            <rect x="8" y="28" width="2" height="2" fill="#38bdf8" />
            <rect x="12" y="38" width="3" height="3" fill="#ffffff" />
            <rect x="6" y="42" width="2" height="2" fill="#fde047" />
            <rect x="15" y="24" width="2" height="2" fill="#f59e0b" />

            {/* Presentes no bagageiro do Santana Quantum */}
            <rect x="30" y="12" width="60" height="2" fill="#334155" />
            <rect x="36" y="14" width="2" height="3" fill="#334155" />
            <rect x="82" y="14" width="2" height="3" fill="#334155" />
            {/* Presente vermelho */}
            <rect x="36" y="5" width="12" height="8" fill="#dc2626" />
            <rect x="41" y="5" width="2" height="8" fill="#fde047" />
            <rect x="36" y="8" width="12" height="2" fill="#fde047" />
            {/* Presente verde */}
            <rect x="51" y="3" width="13" height="10" fill="#16a34a" />
            <rect x="56" y="3" width="3" height="10" fill="#fbbf24" />
            <rect x="51" y="7" width="13" height="2" fill="#fbbf24" />
            {/* Presente dourado */}
            <rect x="67" y="6" width="12" height="7" fill="#f59e0b" />
            <rect x="72" y="6" width="2" height="7" fill="#ef4444" />

            {/* === VW SANTANA QUANTUM (Perua quadrada preta brilhante dos anos 90) === */}
            {/* Teto reto longo característico da Quantum (com brilho prata/cromado) */}
            <rect x="24" y="16" width="68" height="4" fill="#111827" />
            <rect x="24" y="16" width="68" height="1.5" fill="#94a3b8" />
            {/* Estrutura lateral das colunas + 3 janelões clássicos */}
            <rect x="22" y="20" width="76" height="11" fill="#0b0f17" />
            <rect x="22" y="20" width="76" height="1" fill="#475569" />
            {/* Janela traseira longa do porta-malas da Quantum */}
            <rect x="26" y="21" width="26" height="8" fill="#0f2942" />
            <rect x="28" y="22" width="10" height="2" fill="#38bdf8" opacity="0.55" />
            {/* Janela da porta traseira */}
            <rect x="55" y="21" width="16" height="8" fill="#0f2942" />
            <rect x="57" y="22" width="7" height="2" fill="#38bdf8" opacity="0.5" />
            {/* Janela da porta dianteira + motorista de gorro de Noel */}
            <rect x="74" y="21" width="19" height="8" fill="#0f2942" />
            <rect x="81" y="24" width="6" height="5" fill="#fed7aa" />
            <rect x="80" y="22" width="7" height="3" fill="#dc2626" />
            <rect x="79" y="23" width="2" height="2" fill="#ffffff" />
            {/* Coluna dianteira / para-brisa inclinado */}
            <polygon points="92,16 102,29 94,29 88,16" fill="#111827" />
            <polygon points="92,16 102,29 100,29 90,16" fill="#94a3b8" opacity="0.6" />
            <polygon points="91,18 98,28 95,28 89,18" fill="#38bdf8" opacity="0.65" />

            {/* Lataria principal preta brilhante */}
            <rect x="20" y="29" width="102" height="11" fill="#0b0f17" />
            <rect x="20" y="29" width="102" height="3" fill="#1e293b" />
            <rect x="20" y="29" width="102" height="1" fill="#94a3b8" />
            <rect x="20" y="39" width="102" height="2" fill="#111827" />
            <rect x="20" y="40" width="102" height="1" fill="#475569" />

            {/* Faixa/borrachão lateral + para-choques quadrados */}
            <rect x="18" y="35" width="106" height="3" fill="#1e293b" />
            <rect x="18" y="35" width="106" height="1" fill="#475569" />
            <rect x="16" y="36" width="8" height="5" fill="#020617" />
            <rect x="118" y="35" width="8" height="6" fill="#020617" />

            {/* Plaquinha legível "QUANTUM" na lateral */}
            <rect x="46" y="30" width="44" height="8" fill="#fde047" stroke="#0f172a" strokeWidth="1" />
            <text
              x="68"
              y="36.5"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="900"
              fill="#0f172a"
              fontFamily="monospace"
            >
              QUANTUM
            </text>

            {/* Lanterna traseira tricolor clássica (vermelho/âmbar) */}
            <rect x="19" y="29" width="4" height="6" fill="#dc2626" />
            <rect x="19" y="31" width="4" height="2" fill="#f59e0b" />

            {/* Farol dianteiro retangular + feixe de luz */}
            <rect x="118" y="29" width="5" height="5" fill="#fef08a" />
            <polygon points="123,29 138,24 138,39 123,34" fill="#fef08a" opacity="0.22" />

            {/* Rodas quadradinhas / calotas prata */}
            <rect x="33" y="36" width="15" height="12" fill="#0f172a" />
            <rect x="35" y="38" width="11" height="8" fill="#1e293b" />
            <rect x="38" y="40" width="5" height="4" fill="#cbd5e1" />

            <rect x="92" y="36" width="15" height="12" fill="#0f172a" />
            <rect x="94" y="38" width="11" height="8" fill="#1e293b" />
            <rect x="97" y="40" width="5" height="4" fill="#cbd5e1" />

            {/* Rédeas douradas brilhantes ligando o Santana Quantum às renas */}
            <path
              d="M 122 33 L 154 27 L 198 25"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.8"
            />
            <path
              d="M 122 35 L 156 30 L 200 28"
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Duas renas puxando a Quantum (Rudolph na frente!) */}
            <PixelReindeer x={138} y={14} />
            <PixelReindeer x={182} y={12} rudolph />
          </svg>
        </div>
      </div>
    </div>
  )
}
