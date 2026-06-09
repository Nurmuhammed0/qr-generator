import QRCode from 'qrcode'
import type { Template, TemplateExtra } from './templates'

export interface QROptions {
  url: string
  size: number
  darkColor: string
  lightColor: string
  errorLevel: 'L' | 'M' | 'Q' | 'H'
  margin: number
}
export interface BgOptions {
  imageData: string | null
  opacity: number
  mode: 'cover' | 'contain' | 'center'
  blend: boolean
}

export async function generateQRCanvas(o: QROptions, bg: BgOptions): Promise<string> {
  const raw = document.createElement('canvas')
  await QRCode.toCanvas(raw, o.url, {
    width: o.size, margin: Math.round(o.margin / 8),
    color: { dark: o.darkColor, light: o.lightColor },
    errorCorrectionLevel: o.errorLevel,
  })
  if (!bg.imageData) return raw.toDataURL('image/png')

  const fc = document.createElement('canvas')
  fc.width = o.size; fc.height = o.size
  const ctx = fc.getContext('2d')!
  ctx.fillStyle = o.lightColor; ctx.fillRect(0, 0, fc.width, fc.height)
  const img = await loadImage(bg.imageData)
  ctx.save(); ctx.globalAlpha = bg.opacity / 100
  drawMode(ctx, img, o.size, bg.mode); ctx.restore()
  if (bg.blend) ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(raw, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  return fc.toDataURL('image/png')
}

export async function generateTemplateCanvas(
  tpl: Template, o: QROptions, bg: BgOptions,
  accent: string, customLabel: string, extra?: TemplateExtra
): Promise<string> {
  const { width, height } = tpl

  const innerSize = Math.round(Math.min(width, height) * 0.55)
  const rawQr = document.createElement('canvas')
  await QRCode.toCanvas(rawQr, o.url, {
    width: innerSize, margin: 1,
    color: { dark: o.darkColor, light: o.lightColor },
    errorCorrectionLevel: o.errorLevel,
  })

  const fc = document.createElement('canvas')
  fc.width = width; fc.height = height
  const ctx = fc.getContext('2d')!

  if (bg.imageData) {
    const bgImg = await loadImage(bg.imageData)
    ctx.save(); ctx.globalAlpha = bg.opacity / 100
    drawMode(ctx, bgImg, Math.max(width, height), bg.mode); ctx.restore()
  }

  tpl.render(ctx, width, height, accent, customLabel, rawQr, extra)
  return fc.toDataURL('image/png')
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src
  })
}

function drawMode(ctx: CanvasRenderingContext2D, img: HTMLImageElement, size: number, mode: string) {
  if (mode === 'cover') {
    const s = Math.max(size / img.width, size / img.height)
    ctx.drawImage(img, (size - img.width * s) / 2, (size - img.height * s) / 2, img.width * s, img.height * s)
  } else if (mode === 'contain') {
    const s = Math.min(size / img.width, size / img.height)
    ctx.drawImage(img, (size - img.width * s) / 2, (size - img.height * s) / 2, img.width * s, img.height * s)
  } else {
    ctx.drawImage(img, (size - img.width) / 2, (size - img.height) / 2)
  }
}
