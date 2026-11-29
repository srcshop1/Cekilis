const PALET = [
  ['#6d28d9', '#4c1d95'],
  ['#0891b2', '#155e75'],
  ['#be123c', '#881337'],
  ['#b45309', '#78350f'],
  ['#047857', '#064e3b'],
  ['#4338ca', '#312e81'],
  ['#a21caf', '#701a75'],
  ['#0f766e', '#134e4a'],
]

const TAM_TUR = Math.PI * 2

export class Cark {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.segments = []
    this.araliklar = []
    this.rotation = 0
    this.kazananlar = new Set()
    this.spinning = false
    this._boyutla()
    this._resizeDinle = () => this._boyutla()
    window.addEventListener('resize', this._resizeDinle)
  }

  yokEt() {
    window.removeEventListener('resize', this._resizeDinle)
  }

  _boyutla() {
    const kap = this.canvas.parentElement
    const genislik = kap ? kap.clientWidth : 420
    const boy = Math.max(240, Math.min(genislik, 560))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(boy * dpr)
    this.canvas.height = Math.round(boy * dpr)
    this.canvas.style.width = boy + 'px'
    this.canvas.style.height = boy + 'px'
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.size = boy
    this.ciz()
  }

  /** segments: [{kod, agirlik}], kazananlar: ['KOD-...'] */
  ayarla(segments, kazananlar = []) {
    this.segments = segments || []
    const toplam = this.segments.reduce((t, s) => t + Math.max(0.0001, s.agirlik), 0) || 1
    let a = 0
    this.araliklar = this.segments.map((s) => {
      const aci = (Math.max(0.0001, s.agirlik) / toplam) * TAM_TUR
      const aralik = { bas: a, aci, orta: a + aci / 2 }
      a += aci
      return aralik
    })
    this.kazananlar = new Set(kazananlar || [])
    if (!this.spinning) this.ciz()
  }

  _merkez() {
    const s = this.size || 420
    return { cx: s / 2, cy: s / 2, outerR: s / 2 - 4, carkR: s / 2 - 22 }
  }

  ciz() {
    const ctx = this.ctx
    const { cx, cy, outerR, carkR } = this._merkez()
    const boy = this.size

    ctx.clearRect(0, 0, boy, boy)

    // --- dış halka ---
    const halka = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR)
    halka.addColorStop(0, '#2e1065')
    halka.addColorStop(0.5, '#1e1b4b')
    halka.addColorStop(1, '#0b0616')

    ctx.beginPath()
    ctx.arc(cx, cy, (outerR + carkR) / 2, 0, TAM_TUR)
    ctx.lineWidth = outerR - carkR
    ctx.strokeStyle = halka
    ctx.stroke()

    // ampuller
    const ampulSayisi = 24
    const ampulR = (outerR + carkR) / 2
    for (let i = 0; i < ampulSayisi; i++) {
      const aci = (i / ampulSayisi) * TAM_TUR
      const x = cx + Math.cos(aci) * ampulR
      const y = cy + Math.sin(aci) * ampulR
      ctx.beginPath()
      ctx.arc(x, y, 3.4, 0, TAM_TUR)
      ctx.fillStyle = i % 2 === 0 ? '#fcd34d' : 'rgba(255,255,255,0.75)'
      ctx.shadowColor = i % 2 === 0 ? '#fbbf24' : 'rgba(255,255,255,0.6)'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // --- dilimler ---
    if (this.segments.length === 0) {
      ctx.beginPath()
      ctx.arc(cx, cy, carkR, 0, TAM_TUR)
      ctx.fillStyle = 'rgba(255,255,255,0.04)'
      ctx.fill()
      ctx.setLineDash([6, 8])
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.setLineDash([])
    } else {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(this.rotation)

      const etiketVar = this.segments.length <= 60
      const fontBoy = Math.max(
        9,
        Math.min(19, ((TAM_TUR * carkR) / this.segments.length) * 0.4)
      )

      this.segments.forEach((seg, i) => {
        const { bas, aci } = this.araliklar[i]
        const renk = PALET[i % PALET.length]
        const kazandi = this.kazananlar.has(seg.kod)

        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.arc(0, 0, carkR, bas, bas + aci)
        ctx.closePath()

        if (kazandi) {
          const g = ctx.createLinearGradient(0, 0, carkR, 0)
          g.addColorStop(0, '#f59e0b')
          g.addColorStop(1, '#fde68a')
          ctx.fillStyle = g
        } else {
          const g = ctx.createRadialGradient(0, 0, carkR * 0.1, 0, 0, carkR)
          g.addColorStop(0, renk[1])
          g.addColorStop(1, renk[0])
          ctx.fillStyle = g
        }
        ctx.fill()

        if (this.segments.length <= 80) {
          ctx.strokeStyle = 'rgba(255,255,255,0.13)'
          ctx.lineWidth = 1
          ctx.stroke()
        }

        // etiket
        if (etiketVar && aci > 0.045) {
          const orta = bas + aci / 2
          ctx.save()
          ctx.rotate(orta)
          let enlem = ((orta % TAM_TUR) + TAM_TUR) % TAM_TUR
          const ters = enlem > Math.PI / 2 && enlem < (3 * Math.PI) / 2
          let x = carkR - 18
          ctx.textBaseline = 'middle'
          if (ters) {
            ctx.rotate(Math.PI)
            ctx.textAlign = 'left'
            x = -(carkR - 18)
          } else {
            ctx.textAlign = 'right'
          }

          ctx.font = `700 ${fontBoy}px ui-sans-serif, system-ui, -apple-system, sans-serif`
          const yazi = seg.kod
          ctx.lineWidth = 3
          ctx.strokeStyle = 'rgba(0,0,0,0.45)'
          ctx.strokeText(yazi, x, 0)
          ctx.fillStyle = kazandi ? '#3b0764' : seg.sans_artis > 0 ? '#fde68a' : '#ffffff'
          ctx.fillText(yazi, x, 0)

          if (seg.sans_artis > 0 && aci > 0.12) {
            ctx.font = `600 ${Math.max(8, fontBoy - 4)}px ui-sans-serif, system-ui, sans-serif`
            ctx.fillStyle = '#fbbf24'
            ctx.fillText(`+%${seg.sans_artis}`, x, fontBoy + 3)
          }
          ctx.restore()
        }
      })

      ctx.restore()

      // derinlik için iç ışık
      const isik = ctx.createRadialGradient(cx, cy - carkR * 0.25, carkR * 0.05, cx, cy, carkR)
      isik.addColorStop(0, 'rgba(255,255,255,0.16)')
      isik.addColorStop(0.55, 'rgba(255,255,255,0.02)')
      isik.addColorStop(1, 'rgba(0,0,0,0.28)')
      ctx.beginPath()
      ctx.arc(cx, cy, carkR, 0, TAM_TUR)
      ctx.fillStyle = isik
      ctx.fill()
    }

    // --- göbek ---
    const gobekR = carkR * 0.19
    const gobek = ctx.createRadialGradient(cx - gobekR * 0.4, cy - gobekR * 0.5, 2, cx, cy, gobekR)
    gobek.addColorStop(0, '#3b2d7a')
    gobek.addColorStop(1, '#0b0616')
    ctx.beginPath()
    ctx.arc(cx, cy, gobekR, 0, TAM_TUR)
    ctx.fillStyle = gobek
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.stroke()

    ctx.fillStyle = '#e9d5ff'
    ctx.font = `800 ${Math.max(10, gobekR * 0.34)}px ui-sans-serif, system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(this.spinning ? '...' : 'ÇEK', cx, cy)

    // --- ibre ---
    const ibreUst = cy - outerR - 2
    const ibreUcu = cy - carkR + 16
    ctx.beginPath()
    ctx.moveTo(cx - 15, ibreUst)
    ctx.lineTo(cx + 15, ibreUst)
    ctx.lineTo(cx, ibreUcu)
    ctx.closePath()
    ctx.fillStyle = '#fbbf24'
    ctx.shadowColor = 'rgba(251,191,36,0.85)'
    ctx.shadowBlur = 18
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.lineWidth = 2
    ctx.strokeStyle = 'rgba(120,53,15,0.8)'
    ctx.stroke()
  }

  indexBul(kod) {
    return this.segments.findIndex((s) => s.kod === kod)
  }

  /** Çarkı verilen koda doğru döndürür. Bulunamazsa false döner. */
  async dondur(kod, sureMs = 6000) {
    const i = this.indexBul(kod)
    if (i === -1 || this.segments.length === 0) return false

    const aralik = this.araliklar[i]
    const mevcut = this.rotation
    const jitter = (Math.random() - 0.5) * aralik.aci * 0.66
    const hedefRot = -Math.PI / 2 - aralik.orta + jitter

    let delta = (hedefRot - mevcut) % TAM_TUR
    if (delta < 0) delta += TAM_TUR

    const turlar = 5 + Math.floor(Math.random() * 2)
    const toplam = delta + turlar * TAM_TUR

    this.spinning = true
    const baslangic = performance.now()
    const baslangicRot = mevcut

    return new Promise((cozum) => {
      const adim = (simdi) => {
        const p = Math.min(1, (simdi - baslangic) / sureMs)
        const e = 1 - Math.pow(1 - p, 4)
        this.rotation = baslangicRot + toplam * e
        this.ciz()
        if (p < 1) {
          requestAnimationFrame(adim)
        } else {
          this.rotation = baslangicRot + toplam
          this.ciz()
          this.spinning = false
          cozum(true)
        }
      }
      requestAnimationFrame(adim)
    })
  }
}
