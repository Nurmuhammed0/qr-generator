export interface BizInfo {
  name: string
  email: string
  phone: string
  website: string
}

export interface TemplateExtra {
  bizInfo?: BizInfo
}

export interface Template {
  id: string
  label: string
  category: string
  emoji: string
  width: number
  height: number
  hasBizInfo?: boolean
  render: (
    ctx: CanvasRenderingContext2D,
    w: number, h: number,
    accent: string,
    label: string,
    qrCanvas: HTMLCanvasElement,
    extra?: TemplateExtra
  ) => void
}

// ── helpers ──────────────────────────────────────────────────
function rr(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
  fill?: string, stroke?: string, lw = 2
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
  if (fill) { ctx.fillStyle = fill; ctx.fill() }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke() }
}

function sh(ctx: CanvasRenderingContext2D, b = 16, oy = 5, c = 'rgba(0,0,0,0.13)') {
  ctx.shadowBlur = b; ctx.shadowOffsetY = oy; ctx.shadowColor = c
}
function ns(ctx: CanvasRenderingContext2D) {
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent'
}

// White card + QR — returns bottom Y of the card
function placeQR(
  ctx: CanvasRenderingContext2D, qr: HTMLCanvasElement,
  x: number, y: number, size: number, radius = 16
): number {
  ctx.save()
  sh(ctx, 20, 6)
  rr(ctx, x - 10, y - 10, size + 20, size + 20, radius, '#ffffff')
  ns(ctx)
  ctx.drawImage(qr, x, y, size, size)
  ctx.restore()
  return y + size + 10   // bottom of card
}

// Single line text — returns next Y
function txt(
  ctx: CanvasRenderingContext2D, t: string,
  x: number, y: number, font: string, color: string,
  align: CanvasTextAlign = 'center'
): number {
  ctx.save()
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align
  const m = ctx.measureText('M')
  const lineH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  ctx.fillText(t, x, y)
  ctx.restore()
  return y + lineH + 6
}

// Multi-line: splits on \n AND word-wraps within maxW. Returns final bottom Y
function multiTxt(
  ctx: CanvasRenderingContext2D, t: string,
  x: number, y: number, font: string, color: string,
  maxW: number, lineGap = 8,
  align: CanvasTextAlign = 'center'
): number {
  if (!t.trim()) return y
  ctx.save()
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align
  const m = ctx.measureText('M')
  const lineH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + lineGap
  let curY = y
  for (const para of t.split('\n')) {
    if (!para.trim()) { curY += Math.round(lineH * 0.6); continue }
    const words = para.split(' ')
    let line = ''
    for (const word of words) {
      const test = line ? line + ' ' + word : word
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, curY); curY += lineH; line = word
      } else { line = test }
    }
    if (line) { ctx.fillText(line, x, curY); curY += lineH }
  }
  ctx.restore()
  return curY
}

function steam(ctx: CanvasRenderingContext2D, cx: number, y: number, color: string) {
  ctx.save()
  ctx.strokeStyle = color; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.5
  for (const [dx, i] of [[-20, 0], [0, 1], [20, 0]] as [number, number][]) {
    ctx.beginPath()
    ctx.moveTo(cx + dx, y)
    ctx.bezierCurveTo(cx + dx - 9, y - 16, cx + dx + 9, y - 32, cx + dx, y - 50 - i * 4)
    ctx.stroke()
  }
  ctx.restore()
}

// ── object drawing helpers ────────────────────────────────────

function drawMug(ctx: CanvasRenderingContext2D, cx: number, topY: number,
  bw: number, bh: number, accent: string) {
  const bx = cx - bw / 2
  rr(ctx, bx, topY, bw, bh, 20, '#FFF3E6', '#C8A882', 3)
  rr(ctx, bx - 4, topY - 12, bw + 8, 22, 11, '#DBBF94')
  rr(ctx, bx + 4, topY + 12, bw - 8, 16, 4, accent)
  ctx.save()
  const hcx = cx + bw / 2 + 26
  const hcy = topY + bh * 0.45
  ctx.beginPath(); ctx.arc(hcx, hcy, 46, -0.55, 1.55)
  ctx.strokeStyle = '#C8A882'; ctx.lineWidth = 22; ctx.stroke()
  ctx.beginPath(); ctx.arc(hcx, hcy, 46, -0.55, 1.55)
  ctx.strokeStyle = '#FFF3E6'; ctx.lineWidth = 11; ctx.stroke()
  ctx.restore()
  // saucer
  ctx.save()
  ctx.beginPath(); ctx.ellipse(cx, topY + bh + 14, bw / 2 + 20, 12, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#DBBF94'; ctx.globalAlpha = 0.7; ctx.fill()
  ctx.restore()
}

function drawPlate(ctx: CanvasRenderingContext2D, cx: number, cy: number,
  radius: number, accent: string) {
  ctx.save()
  sh(ctx, 22, 8, 'rgba(0,0,0,0.10)')
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#F2E9D8'; ctx.fill(); ns(ctx)
  ctx.beginPath(); ctx.arc(cx, cy, radius - 10, 0, Math.PI * 2)
  ctx.strokeStyle = '#DDD0B8'; ctx.lineWidth = 3; ctx.stroke()
  ctx.beginPath(); ctx.arc(cx, cy, radius - 24, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'; ctx.fill()
  ctx.beginPath(); ctx.arc(cx, cy, radius, -Math.PI * 0.78, -Math.PI * 0.22)
  ctx.strokeStyle = accent; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke()
  ctx.restore()
}

function drawForkKnife(ctx: CanvasRenderingContext2D, fkx: number, knx: number, y: number) {
  ctx.save(); ctx.strokeStyle = '#C0A070'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath(); ctx.moveTo(fkx + dx, y); ctx.lineTo(fkx + dx, y + 44); ctx.stroke()
  }
  ctx.beginPath(); ctx.moveTo(fkx - 7, y + 44); ctx.lineTo(fkx + 7, y + 44); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(fkx, y + 44); ctx.lineTo(fkx, y + 100); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(knx, y); ctx.lineTo(knx, y + 100); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(knx, y); ctx.bezierCurveTo(knx + 16, y + 12, knx + 16, y + 38, knx, y + 44); ctx.stroke()
  ctx.restore()
}

function drawWifiArcs(ctx: CanvasRenderingContext2D, cx: number, cy: number, accent: string) {
  ctx.save(); ctx.strokeStyle = accent; ctx.lineCap = 'round'
  for (const [r, lw] of [[56, 5], [38, 4.5], [22, 4]]) {
    ctx.beginPath(); ctx.arc(cx, cy + 10, r as number, Math.PI * 1.12, Math.PI * 1.88)
    ctx.lineWidth = lw as number; ctx.stroke()
  }
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx, cy + 10, 6, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

function drawBag(ctx: CanvasRenderingContext2D, cx: number, topY: number,
  bw: number, bh: number, accent: string) {
  const bx = cx - bw / 2
  ctx.save(); ctx.strokeStyle = accent + 'bb'; ctx.lineWidth = 10; ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - 64, topY)
  ctx.quadraticCurveTo(cx - 72, topY - 52, cx - 24, topY - 58)
  ctx.quadraticCurveTo(cx, topY - 62, cx + 24, topY - 58)
  ctx.quadraticCurveTo(cx + 72, topY - 52, cx + 64, topY)
  ctx.stroke(); ctx.restore()
  ctx.save()
  sh(ctx, 18, 6, 'rgba(0,0,0,0.08)')
  rr(ctx, bx, topY, bw, bh, 26, accent + '15', accent + '55', 3)
  ns(ctx)
  rr(ctx, bx + 2, topY, bw - 4, 26, 0, accent + '25')
  sh(ctx, 10, 3)
  ctx.beginPath(); ctx.arc(cx, topY, 28, 0, Math.PI * 2)
  ctx.fillStyle = accent; ctx.fill(); ns(ctx)
  txt(ctx, '★', cx, topY + 8, `bold 22px Inter,sans-serif`, '#ffffff')
  ctx.restore()
}

function drawScooter(ctx: CanvasRenderingContext2D, sx: number, sy: number, accent: string) {
  ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.arc(sx + 28, sy, 26, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(sx + 28, sy, 12, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(sx + 168, sy, 26, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(sx + 168, sy, 12, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(sx + 28, sy - 26); ctx.lineTo(sx + 72, sy - 42)
  ctx.lineTo(sx + 140, sy - 42); ctx.lineTo(sx + 168, sy - 26); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(sx + 72, sy - 42); ctx.lineTo(sx + 72, sy - 26)
  ctx.lineTo(sx + 140, sy - 26); ctx.lineTo(sx + 168, sy - 26)
  ctx.fillStyle = accent + '22'; ctx.fill(); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(sx + 140, sy - 42); ctx.lineTo(sx + 168, sy - 58)
  ctx.moveTo(sx + 164, sy - 50); ctx.lineTo(sx + 174, sy - 66); ctx.stroke()
  rr(ctx, sx + 88, sy - 52, 46, 12, 6, accent)
  rr(ctx, sx + 34, sy - 86, 44, 48, 6, accent + '33', accent, 3)
  ctx.beginPath()
  ctx.moveTo(sx + 34, sy - 62); ctx.lineTo(sx + 78, sy - 62)
  ctx.moveTo(sx + 56, sy - 86); ctx.lineTo(sx + 56, sy - 62); ctx.stroke()
  ctx.restore()
}

function drawBuilding(ctx: CanvasRenderingContext2D, cx: number, topY: number,
  bw: number, bh: number, accent: string) {
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = accent
  ctx.fillRect(cx - bw / 2, topY, bw, bh)
  ctx.beginPath()
  ctx.moveTo(cx - bw / 2 - 10, topY); ctx.lineTo(cx, topY - 44)
  ctx.lineTo(cx + bw / 2 + 10, topY); ctx.closePath(); ctx.fill()
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++)
      ctx.fillRect(cx - bw / 2 + 14 + col * 46, topY + 14 + row * 52, 24, 30)
  ctx.restore()
}

function drawPhone(ctx: CanvasRenderingContext2D, cx: number, y: number) {
  rr(ctx, cx - 36, y, 72, 52, 10, '#1a1a2e')
  rr(ctx, cx - 28, y + 7, 56, 38, 6, '#2d2d44')
  ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(cx, y + 4, 3, 0, Math.PI * 2); ctx.fill()
  rr(ctx, cx - 12, y, 24, 7, 3.5, '#111')
}

// Header bar helper — draws accent gradient bar, returns content start Y
function headerBar(ctx: CanvasRenderingContext2D, w: number, accent: string,
  iconFn: () => void, labelText: string): number {
  const barH = 80
  const g = ctx.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, accent); g.addColorStop(1, accent + 'aa')
  rr(ctx, 20, 18, w - 40, barH, 18); ctx.fillStyle = g; ctx.fill()
  iconFn()
  // Single-line truncate for header label
  ctx.save(); ctx.font = `bold 18px Inter,sans-serif`
  let headerLabel = labelText
  while (ctx.measureText(headerLabel).width > w - 80 && headerLabel.length > 2)
    headerLabel = headerLabel.slice(0, -1)
  if (headerLabel !== labelText) headerLabel += '…'
  ctx.restore()
  txt(ctx, headerLabel, w / 2, 52, `bold 18px Inter,sans-serif`, '#ffffff')
  return 18 + barH + 16   // Y below header
}

// ── TEMPLATES ─────────────────────────────────────────────────
export const TEMPLATES: Template[] = [

  // 1. Жөнөкөй
  {
    id: 'plain', label: 'Жөнөкөй', category: 'Жалпы', emoji: '⬜',
    width: 400, height: 400,
    render(ctx, w, h, _a, _l, qr) {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)
      ctx.drawImage(qr, 0, 0, w, h)
    }
  },

  // 2. Кафе
  {
    id: 'cafe', label: 'Кафе / Меню', category: 'Тамак-аш', emoji: '☕',
    width: 500, height: 620,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.fillStyle = '#FFF8F0'; ctx.fillRect(0, 0, w, h)
      const cx = w / 2

      // Layout constants
      const MUG_TOP = 130
      const MUG_W = 330, MUG_H = 340
      const QS = 210
      const qx = cx - QS / 2
      const qy = MUG_TOP + 42   // inside mug, below rim+band

      // Draw mug first (behind QR)
      drawMug(ctx, cx, MUG_TOP, MUG_W, MUG_H, accent)
      steam(ctx, cx, MUG_TOP - 2, accent)

      // QR inside mug
      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 12)

      // Labels below mug (mug bottom = MUG_TOP + MUG_H + saucer ~26)
      const labelY = Math.max(qrBottom + 14, MUG_TOP + MUG_H + 40)
      let ly = labelY
      ly = multiTxt(ctx, lbl || 'Менюну ачуу үчүн скан кылыңыз', cx, ly, `bold 14px Inter,sans-serif`, accent, w - 60)
      txt(ctx, 'Scan to open menu', cx, ly, `12px Inter,sans-serif`, '#B09070')
    }
  },

  // 3. Ресторан
  {
    id: 'restaurant', label: 'Ресторан', category: 'Тамак-аш', emoji: '🍽️',
    width: 500, height: 580,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.fillStyle = '#FFFBF4'; ctx.fillRect(0, 0, w, h)
      const cx = w / 2

      // Title at top
      const titleBottom = multiTxt(ctx, lbl || '🍽️  Тапшырыс берүү', cx, 46,
        `bold 19px Inter,sans-serif`, accent, w - 60)

      // Plate center
      const PLATE_R = 210
      const plateCY = titleBottom + PLATE_R + 10
      const QS = Math.round(PLATE_R * 1.12)
      const qx = cx - QS / 2, qy = plateCY - QS / 2

      drawForkKnife(ctx, 58, w - 58, plateCY - 90)
      drawPlate(ctx, cx, plateCY, PLATE_R, accent)
      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 12)

      // Label below plate
      const labelY = Math.max(qrBottom + 16, plateCY + PLATE_R + 16)
      txt(ctx, 'Скан кылып тапшырыс бериңиз', cx, labelY, `12px Inter,sans-serif`, '#A09070')
    }
  },

  // 4. WiFi
  {
    id: 'wifi', label: 'WiFi', category: 'Технология', emoji: '📶',
    width: 460, height: 560,
    render(ctx, w, h, accent, lbl, qr) {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, accent); g.addColorStop(1, accent + 'bb')
      rr(ctx, 0, 0, w, h, 32); ctx.fillStyle = g; ctx.fill()
      const cx = w / 2

      // Top labels
      let ly = 48
      ly = multiTxt(ctx, lbl || 'WiFi кирүү', cx, ly, `bold 22px Inter,sans-serif`, '#ffffff', w - 60)
      ly = txt(ctx, 'Scan to connect', cx, ly + 4, `14px Inter,sans-serif`, 'rgba(255,255,255,0.7)')

      // Card for QR
      const CARD_PAD = 28
      const QS = 240
      const qx = cx - QS / 2, qy = ly + 42

      ctx.save(); sh(ctx, 24, 8, 'rgba(0,0,0,0.18)')
      rr(ctx, qx - CARD_PAD, qy - 68, QS + CARD_PAD * 2, QS + 96, 28, '#ffffff')
      ns(ctx); ctx.restore()

      drawWifiArcs(ctx, cx, qy - 34, accent)
      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 14)

      // Bottom label
      const labelY = Math.max(qrBottom + 16, h - 28)
      txt(ctx, 'Интернетке туташуу үчүн скан кылыңыз', cx, labelY,
        `12px Inter,sans-serif`, 'rgba(255,255,255,0.8)')
    }
  },

  // 5. Дүкөн
  {
    id: 'shop', label: 'Дүкөн', category: 'Бизнес', emoji: '🛍️',
    width: 480, height: 600,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.fillStyle = '#FFF5FB'; ctx.fillRect(0, 0, w, h)
      const cx = w / 2

      // Title
      const titleBottom = multiTxt(ctx, lbl || 'Дүкөнүбүз', cx, 40,
        `bold 20px Inter,sans-serif`, accent, w - 60)

      // Bag + QR
      const BAG_TOP = titleBottom + 52
      const BAG_W = 310, BAG_H = 320
      const QS = 220
      const qx = cx - QS / 2, qy = BAG_TOP + 52

      drawBag(ctx, cx, BAG_TOP, BAG_W, BAG_H, accent)
      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 14)

      // Labels below bag
      const labelY = Math.max(qrBottom + 14, BAG_TOP + BAG_H + 16)
      let ly = labelY
      ly = txt(ctx, 'Скан кылып дүкөнгө кириңиз', cx, ly, `bold 13px Inter,sans-serif`, accent)
      txt(ctx, 'Scan to shop', cx, ly + 2, `11px Inter,sans-serif`, '#C090A8')
    }
  },

  // 6. Визитка
  {
    id: 'bizcard', label: 'Визитка', category: 'Бизнес', emoji: '💼',
    width: 600, height: 320,
    hasBizInfo: true,
    render(ctx, w, h, accent, lbl, qr, extra) {
      const biz = extra?.bizInfo
      ctx.save(); sh(ctx, 24, 8)
      rr(ctx, 0, 0, w, h, 22, '#ffffff'); ns(ctx); ctx.restore()

      const g = ctx.createLinearGradient(0, 0, 280, 0)
      g.addColorStop(0, accent); g.addColorStop(1, accent + 'cc')
      ctx.save(); rr(ctx, 0, 0, 280, h, 22); ctx.fillStyle = g; ctx.fill(); ctx.restore()
      ctx.fillStyle = '#ffffff'; ctx.fillRect(256, 0, 24, h)

      ctx.save(); ctx.setLineDash([5, 4])
      ctx.strokeStyle = '#E4E7EC'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(356, 20); ctx.lineTo(356, h - 20); ctx.stroke(); ctx.restore()

      ctx.fillStyle = '#F7F8FA'
      ctx.beginPath(); ctx.arc(354, 0, 18, 0, Math.PI); ctx.fill()
      ctx.beginPath(); ctx.arc(354, h, 18, Math.PI, 0); ctx.fill()

      // Name — multiline, max 200px wide (left block)
      const MAX_LEFT = 210
      let nameY = multiTxt(ctx, biz?.name || lbl || 'Бизнесиңиз', 36, 56,
        `bold 20px Inter,sans-serif`, '#ffffff', MAX_LEFT, 6, 'left')
      nameY = Math.max(nameY, 80)
      txt(ctx, 'Скан кылыңыз', 36, nameY, `13px Inter,sans-serif`, 'rgba(255,255,255,0.7)', 'left')
      nameY += 22
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(36, nameY); ctx.lineTo(244, nameY); ctx.stroke(); ctx.restore()
      nameY += 14

      // Contact rows — auto-truncate to fit left block
      const rows = [
        { icon: '📧', val: biz?.email   || 'info@example.com' },
        { icon: '📞', val: biz?.phone   || '+996 700 000 000' },
        { icon: '🌐', val: biz?.website || 'example.com'      },
      ]
      rows.forEach(({ icon, val }) => {
        // Truncate value if too wide
        ctx.save(); ctx.font = `13px Inter,sans-serif`
        let display = val
        while (ctx.measureText(icon + '  ' + display).width > MAX_LEFT && display.length > 4)
          display = display.slice(0, -1)
        if (display !== val) display += '…'
        ctx.restore()
        nameY = txt(ctx, icon + '  ' + display, 36, nameY,
          `13px Inter,sans-serif`, 'rgba(255,255,255,0.88)', 'left')
        nameY += 2
      })
      txt(ctx, 'SCAN ME', w - 24, h - 14, `10px Inter,sans-serif`, '#9CA3AF', 'right')

      // Right QR
      const rightW = w - 280 - 24
      const QS = Math.min(rightW - 32, h - 40)
      const qx = 280 + Math.round((rightW - QS) / 2)
      const qy = Math.round((h - QS) / 2)
      placeQR(ctx, qr, qx, qy, QS, 12)
    }
  },

  // 7. Социал тармак
  {
    id: 'social', label: 'Социал тармак', category: 'Жеке', emoji: '📱',
    width: 460, height: 580,
    render(ctx, w, h, accent, lbl, qr) {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#833ab4'); g.addColorStop(0.45, '#fd1d1d'); g.addColorStop(1, '#fcb045')
      rr(ctx, 0, 0, w, h, 32); ctx.fillStyle = g; ctx.fill()
      const cx = w / 2

      // Top labels
      let ly = 46
      ly = multiTxt(ctx, lbl || 'Мени байкаңыз', cx, ly, `bold 20px Inter,sans-serif`, '#ffffff', w - 60)
      ly = txt(ctx, 'Follow me', cx, ly + 4, `13px Inter,sans-serif`, 'rgba(255,255,255,0.7)')

      // White card
      const CARD_PAD = 24
      const QS = 230
      const qy = ly + 62
      const qx = cx - QS / 2

      ctx.save(); sh(ctx, 28, 10, 'rgba(0,0,0,0.2)')
      rr(ctx, qx - CARD_PAD, qy - 72, QS + CARD_PAD * 2, QS + 108, 24, '#ffffff')
      ns(ctx); ctx.restore()

      drawPhone(ctx, cx, qy - 66)
      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 14)

      // Labels below card
      const labelY = Math.max(qrBottom + 16, h - 46)
      let ly2 = labelY
      ly2 = txt(ctx, 'Профилимди ачуу', cx, ly2, `bold 13px Inter,sans-serif`, '#6B7280')
      txt(ctx, 'Scan to follow', cx, ly2 + 2, `11px Inter,sans-serif`, '#9CA3AF')
    }
  },

  // 8. Иш-чара / Билет
  {
    id: 'event', label: 'Иш-чара / Билет', category: 'Жалпы', emoji: '🎟️',
    width: 600, height: 280,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.save(); sh(ctx, 24, 8)
      rr(ctx, 0, 0, w, h, 22, '#ffffff'); ns(ctx); ctx.restore()

      const DIVX = 360
      const g = ctx.createLinearGradient(0, 0, DIVX, h)
      g.addColorStop(0, accent); g.addColorStop(1, accent + 'cc')
      ctx.save(); rr(ctx, 0, 0, DIVX, h, 22); ctx.fillStyle = g; ctx.fill(); ctx.restore()
      ctx.fillStyle = '#ffffff'; ctx.fillRect(DIVX - 20, 0, 20, h)

      ctx.fillStyle = '#F7F8FA'
      ctx.beginPath(); ctx.arc(DIVX - 4, 0, 18, 0, Math.PI); ctx.fill()
      ctx.beginPath(); ctx.arc(DIVX - 4, h, 18, Math.PI, 0); ctx.fill()
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#E4E7EC'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(DIVX + 4, 18); ctx.lineTo(DIVX + 4, h - 18); ctx.stroke(); ctx.restore()

      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff'
      for (const [x, y, r] of [[50,28,10],[290,22,8],[190,200,12],[250,100,7]])
        { ctx.beginPath(); ctx.arc(x as number, y as number, r as number, 0, Math.PI * 2); ctx.fill() }
      ctx.restore()

      // Left text — stays within DIVX
      const LPAD = 30
      // Truncate event label to fit left block
      const eventLabel = '🎟️  ' + (lbl || 'Иш-чараңызга кош келиңиз')
      ctx.save(); ctx.font = `bold 18px Inter,sans-serif`
      let evLbl = eventLabel
      while (ctx.measureText(evLbl).width > DIVX - LPAD - 16 && evLbl.length > 4)
        evLbl = evLbl.slice(0, -1)
      if (evLbl !== eventLabel) evLbl += '…'
      ctx.restore()
      txt(ctx, evLbl, LPAD, 74,
        `bold 18px Inter,sans-serif`, '#ffffff', 'left')
      txt(ctx, '📅  2025  •  📍  Бишкек шаары', LPAD, 148,
        `13px Inter,sans-serif`, 'rgba(255,255,255,0.7)', 'left')
      txt(ctx, 'Скан кылып катталыңыз', LPAD, 174,
        `13px Inter,sans-serif`, 'rgba(255,255,255,0.5)', 'left')
      txt(ctx, 'SCAN', w - 24, h - 14, `10px Inter,sans-serif`, '#9CA3AF', 'right')

      // Right QR — fits in remaining width after DIVX
      const rightStart = DIVX + 8
      const rightW = w - rightStart - 16
      const QS = Math.min(rightW - 16, h - 36)
      const qx = rightStart + Math.round((rightW - QS) / 2)
      placeQR(ctx, qr, qx, Math.round((h - QS) / 2), QS, 12)
    }
  },

  // 9. Мейманкана
  {
    id: 'hotel', label: 'Мейманкана', category: 'Кызмат', emoji: '🏨',
    width: 460, height: 580,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.fillStyle = '#F8F9FF'; ctx.fillRect(0, 0, w, h)
      const cx = w / 2

      // Building bg
      drawBuilding(ctx, cx, 100, 200, 400, accent)

      // Header bar with building icon
      const contentStart = headerBar(ctx, w, accent, () => {
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'
        rr(ctx, cx - 20, 30, 40, 40, 3, undefined, 'rgba(255,255,255,0.88)', 2.5)
        ctx.beginPath(); ctx.moveTo(cx - 26, 30); ctx.lineTo(cx, 14); ctx.lineTo(cx + 26, 30); ctx.stroke()
        rr(ctx, cx - 6, 52, 12, 18, 2, 'rgba(255,255,255,0.6)')
        for (const [dx, dy] of [[-14, 30], [4, 30]])
          rr(ctx, cx + (dx as number), (dy as number), 10, 10, 2, 'rgba(255,255,255,0.45)')
        ctx.restore()
      }, lbl || 'Мейманкана')

      // QR card
      const QS = 230
      const qx = cx - QS / 2, qy = contentStart + 14

      ctx.save(); sh(ctx, 20, 6)
      rr(ctx, qx - 18, qy - 14, QS + 36, QS + 32, 20, '#ffffff')
      ns(ctx); ctx.restore()

      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 12)

      // Labels after QR
      const labelY = qrBottom + 14
      let ly = labelY
      ly = txt(ctx, 'Кызматтар жөнүндө маалымат', cx, ly, `bold 13px Inter,sans-serif`, accent)
      txt(ctx, 'Scan for services', cx, ly + 2, `11px Inter,sans-serif`, '#9CA3AF')
    }
  },

  // 10. Жеткирүү
  {
    id: 'delivery', label: 'Жеткирүү', category: 'Тамак-аш', emoji: '🛵',
    width: 480, height: 600,
    render(ctx, w, h, accent, lbl, qr) {
      ctx.fillStyle = '#F0FFF4'; ctx.fillRect(0, 0, w, h)
      const cx = w / 2

      // Header with box icon
      const contentStart = headerBar(ctx, w, accent, () => {
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.5
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'
        rr(ctx, cx - 20, 28, 40, 34, 4, undefined, 'rgba(255,255,255,0.88)', 2.5)
        ctx.beginPath(); ctx.moveTo(cx - 20, 42); ctx.lineTo(cx + 20, 42); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx - 7, 28); ctx.lineTo(cx - 7, 38); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx + 7, 28); ctx.lineTo(cx + 7, 38); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx - 20, 28); ctx.lineTo(cx, 20); ctx.lineTo(cx + 20, 28); ctx.stroke()
        ctx.restore()
      }, lbl || 'Жеткирүү')

      // QR card
      const QS = 230
      const qx = cx - QS / 2, qy = contentStart + 14

      ctx.save(); sh(ctx, 18, 5)
      rr(ctx, qx - 18, qy - 14, QS + 36, QS + 32, 18, '#ffffff')
      ns(ctx); ctx.restore()

      const qrBottom = placeQR(ctx, qr, qx, qy, QS, 12)

      // Text labels directly below QR card
      const labelY = qrBottom + 14
      let ly = labelY
      ly = txt(ctx, 'Тапшырыс берүү үчүн скан кылыңыз', cx, ly, `bold 13px Inter,sans-serif`, accent)
      txt(ctx, 'Scan to order delivery', cx, ly + 2, `11px Inter,sans-serif`, '#6B7280')

      // Scooter illustration — drawn AFTER labels, using remaining space
      const scooterY = ly + 28
      const scooterH = 100
      // Only draw if fits
      if (scooterY + scooterH < h - 10) {
        drawScooter(ctx, cx - 100, scooterY + scooterH - 20, accent)
        ctx.save(); ctx.strokeStyle = accent + '33'; ctx.lineWidth = 2; ctx.setLineDash([8, 6])
        ctx.beginPath(); ctx.moveTo(20, scooterY + scooterH); ctx.lineTo(w - 20, scooterY + scooterH); ctx.stroke()
        ctx.restore()
      }
    }
  },
]
