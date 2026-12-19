export type Config = {
  exposure: number
  contrast: number
  saturation: number
  warmth: number
  fade: number
  grain: number
  vignette: number
  highlights: number
  shadows: number
  glow: number
}

export const neutral: Config = { exposure: 0, contrast: 0, saturation: 0, warmth: 0, fade: 0, grain: 0, vignette: 0, highlights: 0, shadows: 0, glow: 0 }

export const presets: { name: string, description: string, color: string, config: Config }[] = [
  { name: '经典 CCD', description: '鲜亮色彩 · 轻微颗粒', color: '#d9ae80', config: { exposure: 6, contrast: 14, saturation: 16, warmth: 8, fade: 5, grain: 13, vignette: 15, highlights: 10, shadows: -5, glow: 8 } },
  { name: '暖调复古', description: '暖金色调 · 柔和褪色', color: '#c78a62', config: { exposure: 3, contrast: 3, saturation: -10, warmth: 24, fade: 22, grain: 20, vignette: 23, highlights: -8, shadows: 12, glow: 14 } },
  { name: '冷调夜景', description: '冷蓝暗调 · 都市夜色', color: '#718bb8', config: { exposure: -8, contrast: 19, saturation: -8, warmth: -24, fade: 5, grain: 22, vignette: 27, highlights: 8, shadows: -9, glow: 12 } },
  { name: '闪光灯', description: '明亮高光 · 强烈反差', color: '#e7d5c9', config: { exposure: 15, contrast: 23, saturation: 9, warmth: -5, fade: 0, grain: 9, vignette: 10, highlights: 23, shadows: -15, glow: 18 } },
  { name: '清透日系', description: '轻盈低反差 · 柔光', color: '#b4c8b7', config: { exposure: 12, contrast: -15, saturation: -16, warmth: 7, fade: 18, grain: 7, vignette: 6, highlights: -15, shadows: 18, glow: 12 } },
  { name: '黑白纪实', description: '黑白影调 · 胶片颗粒', color: '#8a8f96', config: { exposure: 0, contrast: 24, saturation: -100, warmth: 0, fade: 8, grain: 25, vignette: 20, highlights: -5, shadows: -10, glow: 0 } },
  { name: '落日胶片', description: '夕阳暖光 · 浓郁色彩', color: '#d78a70', config: { exposure: 4, contrast: 10, saturation: 20, warmth: 30, fade: 12, grain: 16, vignette: 18, highlights: -12, shadows: 8, glow: 18 } },
  { name: '青蓝回忆', description: '清冷青调 · 低饱和', color: '#77a4aa', config: { exposure: 5, contrast: -5, saturation: -22, warmth: -20, fade: 20, grain: 12, vignette: 14, highlights: -12, shadows: 14, glow: 8 } },
]

export const controls: { key: keyof Config, label: string, min: number, max: number }[] = [
  { key: 'exposure', label: '曝光', min: -50, max: 50 },
  { key: 'contrast', label: '对比度', min: -50, max: 50 },
  { key: 'saturation', label: '饱和度', min: -100, max: 100 },
  { key: 'warmth', label: '色温', min: -50, max: 50 },
  { key: 'highlights', label: '高光', min: -50, max: 50 },
  { key: 'shadows', label: '阴影', min: -50, max: 50 },
  { key: 'fade', label: '褪色', min: 0, max: 100 },
  { key: 'grain', label: '颗粒', min: 0, max: 100 },
  { key: 'vignette', label: '暗角', min: 0, max: 100 },
  { key: 'glow', label: '柔光', min: 0, max: 100 },
]

export function render(canvas: HTMLCanvasElement, image: HTMLImageElement, config: Config, strength: number, maxSize = Infinity) {
  const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight))
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height)
  const data = pixels.data
  const amount = strength / 100
  const contrast = 1 + config.contrast / 100 * amount
  const saturation = 1 + config.saturation / 100 * amount
  for (let i = 0; i < data.length; i += 4) {
    const pixel = i / 4
    const x = pixel % width
    const y = Math.floor(pixel / width)
    const nx = (x + 0.5) / width * 2 - 1
    const ny = (y + 0.5) / height * 2 - 1
    const shade = 1 - config.vignette / 100 * amount * Math.min(1, (nx * nx + ny * ny) / 2)
    // Sample a fixed grid in image space so preview and full-resolution export share the same grain pattern.
    const gx = Math.floor(x / width * 1200)
    const gy = Math.floor(y / height * 1200)
    let hash = Math.imul(gx ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(gy, 0xc2b2ae35)
    hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d)
    const noise = ((hash >>> 0) / 4294967295 * 2 - 1) * config.grain * amount * 0.45
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
    const luminance = gray / 255
    const tonal = (config.highlights * luminance * luminance + config.shadows * (1 - luminance) * (1 - luminance))
    for (let c = 0; c < 3; c++) {
      let value = gray + (data[i + c] - gray) * saturation
      value = (value - 128) * contrast + 128 + (config.exposure * 2 + tonal + (c === 0 ? config.warmth : c === 2 ? -config.warmth : 0)) * amount
      value = value * (1 - config.fade * amount / 250) + config.fade * amount * 0.45
      data[i + c] = value * shade + noise
    }
  }
  ctx.putImageData(pixels, 0, 0)
  if (config.glow > 0 && strength > 0) {
    const copy = document.createElement('canvas')
    copy.width = width
    copy.height = height
    const copyCtx = copy.getContext('2d')
    if (!copyCtx) throw new Error('Canvas unavailable')
    copyCtx.drawImage(canvas, 0, 0)
    ctx.save()
    ctx.globalAlpha = config.glow / 100 * amount * 0.35
    ctx.globalCompositeOperation = 'screen'
    ctx.filter = `blur(${Math.max(1, Math.round(Math.max(width, height) * 0.004))}px)`
    ctx.drawImage(copy, 0, 0)
    ctx.restore()
  }
}
