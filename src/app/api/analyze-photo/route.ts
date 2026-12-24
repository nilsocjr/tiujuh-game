import { NextResponse } from 'next/server'

type PhotoCategory =
  | 'older_woman'
  | 'older_man'
  | 'group_mixed'
  | 'no_older_person'

interface AnalyzePhotoRequest {
  imageBase64?: unknown
  mimeType?: unknown
}

interface GeminiAnalysisResult {
  hasOlderPerson: boolean
  category: PhotoCategory
  confidence: number
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string
      }>
    }
  }>
}

const VALID_CATEGORIES = new Set<PhotoCategory>([
  'older_woman',
  'older_man',
  'group_mixed',
  'no_older_person',
])

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const GEMINI_PROMPT = `Você está ajudando em uma brincadeira de Natal em família no Brasil.
Analise esta foto para identificar se existe pelo menos UMA pessoa mais velha (idoso(a), avó, avô, tio/tia mais velho(a), cabelos grisalhos ou aparentemente 55+ anos) na imagem.

Responda SOMENTE com um objeto JSON válido exatamente neste formato:
{
  "hasOlderPerson": boolean,
  "category": "older_woman" | "older_man" | "group_mixed" | "no_older_person",
  "confidence": number
}

Regras:
- "older_woman": aparece uma mulher mais velha (sozinha ou com crianças/jovens).
- "older_man": aparece um homem mais velho (sozinho ou com crianças/jovens).
- "group_mixed": aparecem tanto mulher mais velha quanto homem mais velho na foto.
- "no_older_person": não há pessoa mais velha visível (ex: só criança, teto, chão, objeto, foto borrada demais ou animal).
- "confidence": número de 0 a 1.`

function parseGeminiJson(rawText: string): GeminiAnalysisResult | null {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  try {
    const parsed = JSON.parse(cleaned) as Partial<GeminiAnalysisResult>
    if (typeof parsed.hasOlderPerson !== 'boolean') return null
    if (
      typeof parsed.category !== 'string' ||
      !VALID_CATEGORIES.has(parsed.category as PhotoCategory)
    ) {
      return null
    }
    const confidence =
      typeof parsed.confidence === 'number' && Number.isFinite(parsed.confidence)
        ? Math.max(0, Math.min(1, parsed.confidence))
        : 0.5

    return {
      hasOlderPerson: parsed.hasOlderPerson,
      category: parsed.category as PhotoCategory,
      confidence,
    }
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim()

  if (!apiKey) {
    return NextResponse.json({
      fallback: true,
      reason: 'no_api_key',
    })
  }

  let body: AnalyzePhotoRequest
  try {
    body = (await request.json()) as AnalyzePhotoRequest
  } catch {
    return NextResponse.json(
      { fallback: true, reason: 'invalid_body' },
      { status: 400 }
    )
  }

  if (typeof body.imageBase64 !== 'string' || body.imageBase64.length < 100) {
    return NextResponse.json(
      { fallback: true, reason: 'invalid_image' },
      { status: 400 }
    )
  }

  // Limite de segurança (~4 MB base64)
  if (body.imageBase64.length > 4_000_000) {
    return NextResponse.json({
      fallback: true,
      reason: 'image_too_large',
    })
  }

  const mimeType =
    typeof body.mimeType === 'string' && ALLOWED_MIME_TYPES.has(body.mimeType)
      ? body.mimeType
      : 'image/jpeg'

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 12000)

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: GEMINI_PROMPT },
                {
                  inlineData: {
                    mimeType,
                    data: body.imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      }
    )

    if (!response.ok) {
      return NextResponse.json({
        fallback: true,
        reason: 'api_error',
      })
    }

    const data = (await response.json()) as GeminiApiResponse
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawText) {
      return NextResponse.json({
        fallback: true,
        reason: 'empty_response',
      })
    }

    const parsed = parseGeminiJson(rawText)
    if (!parsed) {
      return NextResponse.json({
        fallback: true,
        reason: 'parse_error',
      })
    }

    return NextResponse.json({
      fallback: false,
      ...parsed,
    })
  } catch {
    return NextResponse.json({
      fallback: true,
      reason: 'network_error',
    })
  } finally {
    clearTimeout(timeoutId)
  }
}
