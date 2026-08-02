const CANVAS_W = 941
const CANVAS_H = 1672

// 布局常量 —— 基于 941×1672 母版（二维码已嵌入模板，无需叠加）
const LAYOUT = {
  avatar: {
    center: [468, 698],
    radius: 194,
  },
  name: {
    center: [470, 1025],
    fontSize2: 102,
    fontSize3: 78,
    fontSize4: 64,
    fontSizeMax: 44,
    fill: '#FBC71A',
    stroke: '#566CD9',
    strokeWidth: 3,
  },
  date: {
    center: [650, 1600],
    fontSize: 31,
    fill: '#2149BD',
  },
}

/* --------------- 头像处理 --------------- */

function cropToSquare(img, focusX = 0.5, focusY = 0.43) {
  const size = Math.min(img.width, img.height)
  const isWide = img.width > img.height
  let sx, sy
  if (isWide) {
    sx = Math.max(0, Math.min(img.width - size, Math.round((img.width - size) * focusX)))
    sy = 0
  } else {
    sx = 0
    sy = Math.max(0, Math.min(img.height - size, Math.round((img.height - size) * focusY)))
  }
  return { sx, sy, size }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/* --------------- 字体加载 --------------- */

async function waitForFonts() {
  await document.fonts.load('900 16px "Noto Serif SC Black"')
  await document.fonts.load('700 16px "Noto Sans SC Bold"')
  await document.fonts.ready
}

/* --------------- 海报渲染 --------------- */

export async function renderPoster({ avatar, avatarFile, nickname, joinDate }) {
  const avatarSource = avatarFile || avatar
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_W
  canvas.height = CANVAS_H
  const ctx = canvas.getContext('2d', { alpha: false })

  await waitForFonts()

  // 1. 绘制模板底图（941×1672，二维码已嵌入）
  const templateImg = await loadImage(new URL('./assets/images/template.png', import.meta.url).href)
  ctx.drawImage(templateImg, 0, 0)

  // 2. 绘制头像（圆形裁切，居于第二层圆环内）
  if (avatarSource) {
    const avatarImg = avatarSource instanceof Blob
      ? await fileToImage(avatarSource)
      : await loadImage(avatarSource)
    const { sx, sy, size } = cropToSquare(avatarImg, 0.5, 0.43)

    ctx.save()
    const cx = LAYOUT.avatar.center[0]
    const cy = LAYOUT.avatar.center[1]
    const r = LAYOUT.avatar.radius

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()

    // 计算缩放，让裁剪后的正方形填满圆形
    const scale = (r * 2) / size
    const destSize = size * scale
    const offset = (destSize - r * 2) / 2
    ctx.drawImage(avatarImg, sx, sy, size, size, cx - r - offset, cy - r - offset, destSize, destSize)
    ctx.restore()
  }

  // 3. 绘制昵称（黄色填充 + 蓝色描边）
  drawNickname(ctx, nickname)

  // 4. 绘制日期
  drawDate(ctx, joinDate)

  // 5. 二维码已嵌入模板，无需叠加

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Canvas toBlob 失败，可能是跨域污染'))
      },
      'image/png',
      0.95
    )
  })
}

function drawNickname(ctx, nickname) {
  const nl = LAYOUT.name

  const cjkCount = [...nickname].filter(ch => /\p{Unified_Ideograph}/u.test(ch)).length
  const totalChars = [...nickname].length
  const displayLen = cjkCount + (totalChars - cjkCount) * 0.6

  let fontSize = nl.fontSize2
  if (displayLen <= 2.5) fontSize = nl.fontSize2
  else if (displayLen <= 3.5) fontSize = nl.fontSize3
  else if (displayLen <= 4.5) fontSize = nl.fontSize4
  else fontSize = Math.max(nl.fontSizeMax, Math.floor(nl.fontSize4 * 4.5 / displayLen))

  ctx.font = `900 ${fontSize}px "Noto Serif SC Black", serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  const metrics = ctx.measureText(nickname)
  const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.85
  const descent = metrics.actualBoundingBoxDescent || fontSize * 0.15

  const centerX = nl.center[0]
  const centerY = nl.center[1]
  const baselineY = centerY + (ascent - descent) / 2

  ctx.lineJoin = 'round'
  ctx.lineWidth = nl.strokeWidth * 2
  ctx.strokeStyle = nl.stroke
  ctx.strokeText(nickname, centerX, baselineY)

  ctx.fillStyle = nl.fill
  ctx.fillText(nickname, centerX, baselineY)
}

function drawDate(ctx, joinDate) {
  const dateStr = joinDate.replace(/-/g, '.')
  const dl = LAYOUT.date

  ctx.font = `700 ${dl.fontSize}px "Noto Sans SC Bold", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  const metrics = ctx.measureText(dateStr)
  const ascent = metrics.actualBoundingBoxAscent || dl.fontSize * 0.8
  const descent = metrics.actualBoundingBoxDescent || dl.fontSize * 0.2

  const centerX = dl.center[0]
  const centerY = dl.center[1]
  const baselineY = centerY + (ascent - descent) / 2

  ctx.fillStyle = dl.fill
  ctx.fillText(dateStr, centerX, baselineY)
}

export function downloadPoster(canvas, nickname) {
  const link = document.createElement('a')
  const safeName = nickname.replace(/[^\w\u4e00-\u9fa5]/g, '')
  link.download = `5年知行社欢迎海报_${safeName}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
