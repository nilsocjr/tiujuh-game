'use client'

export interface CompressedPhotoResult {
  apiBase64: string
  mimeType: 'image/jpeg'
  thumbnailDataUrl: string
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Não foi possível abrir a imagem selecionada.'))
    }
    img.src = objectUrl
  })
}

function drawResizedJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): string {
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height

  const scale = Math.min(1, maxDimension / Math.max(width, height))
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Falha ao preparar canvas de compressão.')
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
  return canvas.toDataURL('image/jpeg', quality)
}

/**
 * Comprime a foto no client-side em duas versões:
 * 1. Versão API (max 800px, JPEG 0.7) para envio rápido no 4G/Wi-Fi.
 * 2. Versão thumbnail (max 360px, JPEG 0.65) para caber com folga no localStorage.
 */
export async function compressPhotoFile(file: File): Promise<CompressedPhotoResult> {
  const img = await loadImageElement(file)
  const apiDataUrl = drawResizedJpeg(img, 800, 0.7)
  const thumbnailDataUrl = drawResizedJpeg(img, 360, 0.65)
  const apiBase64 = apiDataUrl.split(',')[1] ?? ''

  return {
    apiBase64,
    mimeType: 'image/jpeg',
    thumbnailDataUrl,
  }
}
