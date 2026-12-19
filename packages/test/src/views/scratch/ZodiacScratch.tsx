import { useEffect, useRef, useState } from 'react'

const zodiac = [
  { name: '鼠', icon: '🐭', title: '灵鼠纳福', wish: '灵光闪闪，好事悄然发生', words: ['灵感', '机遇', '喜悦'] },
  { name: '牛', icon: '🐮', title: '金牛迎春', wish: '步履坚定，收获满满当当', words: ['踏实', '丰收', '安康'] },
  { name: '虎', icon: '🐯', title: '瑞虎生威', wish: '勇气加满，向热爱出发', words: ['勇气', '热爱', '惊喜'] },
  { name: '兔', icon: '🐰', title: '玉兔送喜', wish: '温柔相伴，日子闪闪发光', words: ['温柔', '好运', '团圆'] },
  { name: '龙', icon: '🐲', title: '祥龙献瑞', wish: '心怀壮志，所愿皆有回响', words: ['腾飞', '顺遂', '吉祥'] },
  { name: '蛇', icon: '🐍', title: '灵蛇呈祥', wish: '智慧相随，邂逅新的美好', words: ['智慧', '焕新', '如意'] },
  { name: '马', icon: '🐴', title: '骏马迎福', wish: '奔赴山海，一路繁花相送', words: ['自在', '向前', '欢喜'] },
  { name: '羊', icon: '🐑', title: '瑞羊送暖', wish: '平安喜乐，温暖常在身边', words: ['平安', '和美', '温暖'] },
  { name: '猴', icon: '🐵', title: '灵猴献喜', wish: '奇思妙想，让生活更有趣', words: ['创意', '活力', '欢笑'] },
  { name: '鸡', icon: '🐔', title: '金鸡报晓', wish: '迎着晨光，开启崭新一天', words: ['朝气', '希望', '精彩'] },
  { name: '狗', icon: '🐶', title: '福犬迎祥', wish: '真心相伴，幸福如约而至', words: ['陪伴', '安心', '幸福'] },
  { name: '猪', icon: '🐷', title: '福猪拱喜', wish: '吃好睡好，快乐多多益善', words: ['快乐', '满足', '福气'] },
]
const themes = [
  { id: 'vermilion', name: '鎏金中国红', label: 'CLASSIC RED' },
  { id: 'indigo', name: '绮丽藏蓝', label: 'MIDNIGHT BLOOM' },
  { id: 'plum', name: '富贵紫', label: 'ROYAL PLUM' },
  { id: 'rose', name: '桃花粉', label: 'BLOSSOM PINK' },
]

const tools = [
  { id: 'coin', icon: '🪙', name: '幸运硬币', detail: '经典手感', width: 30 },
  { id: 'scraper', icon: '铲', name: '刮刮铲', detail: '宽刃顺滑', width: 50 },
  { id: 'key', icon: '🗝️', name: '神秘钥匙', detail: '细细刮开', width: 17 },
  { id: 'spoon', icon: '🥄', name: '小勺子', detail: '轻巧灵活', width: 26 },
  { id: 'paw', icon: '🐾', name: '猫猫肉垫', detail: '软萌出击', width: 46 },
  { id: 'wand', icon: '🪄', name: '魔法棒', detail: '点亮好运', width: 38 },
  { id: 'rocket', icon: '🚀', name: '好运火箭', detail: '大面积刮开', width: 64 },
]
type ScratchTool = typeof tools[number]
type Debris = { x: number, y: number, vx: number, vy: number, size: number, angle: number, color: string }

const symbols = [
  { icon: '福', label: '福气' }, { icon: '喜', label: '喜悦' }, { icon: '财', label: '财气' },
  { icon: '福', label: '福气' }, { icon: '运', label: '好运' }, { icon: '安', label: '平安' },
  { icon: '福', label: '福气' }, { icon: '乐', label: '快乐' }, { icon: '祥', label: '吉祥' },
]

function ScratchCell({ item, tool, revealAll, onReveal, index, cleanVersion }: { item: typeof symbols[number], tool: ScratchTool, revealAll: boolean, onReveal: (index: number) => void, index: number, cleanVersion: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const debrisCanvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<[number, number] | null>(null)
  const debris = useRef<Debris[]>([])
  const frame = useRef<number | null>(null)
  const lastTime = useRef(0)
  const [revealed, setRevealed] = useState(false)
  const [cursor, setCursor] = useState<{ x: number, y: number } | null>(null)
  useEffect(() => {
    const layer = debrisCanvas.current
    layer?.getContext('2d')?.clearRect(0, 0, layer.width, layer.height)
    debris.current = []
  }, [cleanVersion])
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current) }, [])
  function animateDebris() {
    if (frame.current !== null) return
    let lastFrame = 0
    const tick = (time: number) => {
      const layer = debrisCanvas.current
      const ctx = layer?.getContext('2d')
      if (!layer || !ctx) { frame.current = null; return }
      const dt = lastFrame ? Math.min((time - lastFrame) / 16.67, 2) : 1
      lastFrame = time
      ctx.clearRect(0, 0, layer.width, layer.height)
      let moving = false
      debris.current = debris.current.filter((p) => {
        p.x += p.vx * dt; p.y += p.vy * dt
        p.vx *= Math.pow(.86, dt); p.vy *= Math.pow(.86, dt)
        if (Math.abs(p.vx) + Math.abs(p.vy) < .06) { p.vx = 0; p.vy = 0 }
        else moving = true
        if (p.x < -4 || p.x > layer.width + 4 || p.y < -4 || p.y > layer.height + 4) return false
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle)
        ctx.fillStyle = p.color; ctx.shadowColor = '#4a392f88'; ctx.shadowBlur = 1; ctx.shadowOffsetY = 1
        ctx.fillRect(0, 0, p.size, Math.max(.8, p.size * .4)); ctx.restore()
        return true
      })
      if (moving) frame.current = requestAnimationFrame(tick)
      else frame.current = null
    }
    frame.current = requestAnimationFrame(tick)
  }
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d', { willReadFrequently: true })
    if (!el || !ctx) return
    const gradient = ctx.createLinearGradient(0, 0, el.width, el.height)
    gradient.addColorStop(0, '#f3e6bf'); gradient.addColorStop(.22, '#c4b385'); gradient.addColorStop(.48, '#eee0b8'); gradient.addColorStop(.72, '#aa9870'); gradient.addColorStop(1, '#eee0b8')
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, el.width, el.height)
    ctx.strokeStyle = 'rgba(110, 93, 59, .16)'; ctx.lineWidth = 1
    for (let x = -el.height; x < el.width; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + el.height, el.height); ctx.stroke() }
    ctx.fillStyle = '#6d5739'; ctx.textAlign = 'center'; ctx.font = 'bold 19px serif'; ctx.fillText('✦ 福 ✦', el.width / 2, 39)
    ctx.font = '10px sans-serif'; ctx.fillText('刮开有喜', el.width / 2, 57)
    ctx.globalCompositeOperation = 'destination-out'
  }, [])
  function point(event: React.PointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = event.currentTarget.getBoundingClientRect()
    return [(event.clientX - rect.left) * event.currentTarget.width / rect.width, (event.clientY - rect.top) * event.currentTarget.height / rect.height]
  }
  function scratch(event: React.PointerEvent<HTMLCanvasElement>) {
    const [x, y] = point(event)
    setCursor({ x: x / event.currentTarget.width * 100, y: y / event.currentTarget.height * 100 })
    if (!drawing.current) return
    const ctx = event.currentTarget.getContext('2d')
    if (!ctx) return
    const previous = last.current || [x, y]
    const dx = x - previous[0]; const dy = y - previous[1]
    const distance = Math.hypot(dx, dy)
    const elapsed = lastTime.current ? Math.max(8, event.timeStamp - lastTime.current) : 16
    const speed = Math.min(distance / elapsed, 1.5)
    const ux = distance > .1 ? dx / distance : 0
    const uy = distance > .1 ? dy / distance : 0
    lastTime.current = event.timeStamp
    // Sweep particles along the full pointer segment, including fast movements.
    const radius = tool.width * (tool.id === 'scraper' ? .55 : .3)
    for (const p of debris.current) {
      const t = distance ? Math.max(0, Math.min(1, ((p.x - previous[0]) * dx + (p.y - previous[1]) * dy) / (distance * distance))) : 0
      if (Math.hypot(p.x - (previous[0] + dx * t), p.y - (previous[1] + dy * t)) < radius) {
        const force = (tool.id === 'scraper' ? 1.8 : .55) + speed * (tool.id === 'scraper' ? 5 : 2)
        p.vx += ux * force; p.vy += uy * force
      }
    }
    if (!revealed && !revealAll) {
      const sampleX = Math.max(0, Math.min(127, Math.floor(x)))
      const sampleY = Math.max(0, Math.min(79, Math.floor(y)))
      const hasCoating = ctx.getImageData(sampleX, sampleY, 1, 1).data[3] > 30
      ctx.lineWidth = tool.width * (0.48 + speed * .10); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath(); ctx.moveTo(...previous); ctx.lineTo(x + .01, y + .01); ctx.stroke()
      if (hasCoating && debris.current.length < 180) {
        const count = Math.min(8, 2 + Math.floor(distance / 4))
        for (let i = 0; i < count && debris.current.length < 180; i++) {
          const t = (i + 1) / count
          debris.current.push({ x: previous[0] + dx * t + (Math.random() - .5) * radius, y: previous[1] + dy * t + (Math.random() - .5) * radius, vx: ux * (0.3 + speed * 2) + (Math.random() - .5) * .7, vy: uy * (0.3 + speed * 2) + (Math.random() - .5) * .7, size: 1.5 + Math.random() * 2.5, angle: Math.random() * Math.PI, color: ['#aa956a', '#d1be8f', '#7e6c4f', '#e5d8b2'][Math.floor(Math.random() * 4)] })
        }
      }
    }
    last.current = [x, y]
    animateDebris()
  }
  function finish(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    drawing.current = false; last.current = null; lastTime.current = 0
    if (event.pointerType !== 'mouse') setCursor(null)
    const ctx = event.currentTarget.getContext('2d')
    if (!ctx) return
    const pixels = ctx.getImageData(0, 0, event.currentTarget.width, event.currentTarget.height).data
    let clear = 0
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 128) clear++
    if (clear / (pixels.length / 4) >= .78) { setRevealed(true); onReveal(index) }
  }
  return <div className="scratch-cell"><div className="scratch-symbol"><strong>{ item.icon }</strong><small>{ item.label }</small></div><canvas ref={ canvas } width={ 128 } height={ 80 } aria-label={ `用${tool.name}刮开第${index + 1}个图案` } style={ { opacity: revealed || revealAll ? 0 : 1, pointerEvents: (revealed || revealAll) && tool.id !== 'scraper' ? 'none' : 'auto' } } onPointerDown={ e => { e.preventDefault(); drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratch(e) } } onPointerMove={ scratch } onPointerUp={ finish } onPointerCancel={ finish } onPointerLeave={ () => { if (!drawing.current) setCursor(null) } } onLostPointerCapture={ () => { drawing.current = false; last.current = null; setCursor(null) } } /><canvas ref={ debrisCanvas } className="scratch-debris" width={ 128 } height={ 80 } aria-hidden="true" />{ cursor && ((!revealed && !revealAll) || tool.id === 'scraper') && <span aria-hidden="true" className={ `scratch-tool-cursor scratch-tool-${tool.id}` } style={ { left: `${cursor.x}%`, top: `${cursor.y}%` } }>{ tool.id === 'coin' ? '福' : tool.id === 'scraper' ? <span className="scraper-shape" /> : tool.icon }</span> }</div>
}

function ScratchArea({ animal, tool, round }: { animal: typeof zodiac[number], tool: ScratchTool, round: number }) {
  const [revealed, setRevealed] = useState<number[]>([])
  const [revealAll, setRevealAll] = useState(false)
  const [cleanVersion, setCleanVersion] = useState(0)
  const order = symbols.map((_, i) => symbols[(i + round * 2) % symbols.length])
  const complete = revealAll || revealed.length === symbols.length
  return <>
    <div className="scratch-game-title"><span>慢慢刮开涂层</span><strong>集齐 3 个「福」字，收获生肖福签</strong></div>
    <div className="scratch-grid">{ order.map((item, index) => <ScratchCell key={ index } index={ index } item={ item } tool={ tool } revealAll={ revealAll } cleanVersion={ cleanVersion } onReveal={ i => setRevealed(previous => previous.includes(i) ? previous : [...previous, i]) } />) }</div>
    <div className="zodiac-progress"><span>{ complete ? '图案已全部揭晓' : `已揭晓 ${revealed.length} / 9` }</span><div className="scratch-actions"><button type="button" onClick={ () => setCleanVersion(value => value + 1) }>清扫刮屑</button><button type="button" onClick={ () => setRevealAll(true) }>全部揭晓</button></div></div>
    { complete && <div className="ticket-result"><strong>✦ { animal.title } · 生肖福签 ✦</strong><span>{ animal.wish }</span><small>趣味祝福 · 无实物或现金奖励</small></div> }
  </>
}

export default function ZodiacScratch() {
  const [animalIndex, setAnimalIndex] = useState(6)
  const [theme, setTheme] = useState(themes[0].id)
  const [round, setRound] = useState(0)
  const [toolId, setToolId] = useState('coin')
  const animal = zodiac[animalIndex]
  const tool = tools.find(item => item.id === toolId) || tools[0]
  return <div className="zodiac-app">
    <header className="zodiac-page-header"><span>GOOD FORTUNE STUDIO ✦</span><h1>十二生肖好运刮刮卡</h1><p>挑选你的生肖和喜欢的票面，刮开一份专属好心情。</p></header>
    <div className="zodiac-layout"><section className="zodiac-stage"><div className={ `zodiac-ticket ${theme}` }>
      <div className="ticket-top"><span>✿ 好运研究所</span><span>生肖限定 · 祝福卡</span><span>NO. { String(animalIndex + 1).padStart(2, '0') }</span></div>
      <div className="ticket-hero"><div className="ticket-side">生肖<br />好运</div><div className="ticket-flower flower-one">✿</div><div className="ticket-flower flower-two">❀</div><span className="ticket-animal-art" role="img" aria-label={ `${animal.name}生肖民俗插画` } style={ { backgroundPosition: `${animalIndex % 4 / 3 * 100}% ${Math.floor(animalIndex / 4) / 2 * 100}%` } } /><div className="ticket-cloud cloud-one">☁</div><div className="ticket-cloud cloud-two">☁</div></div>
      <div className="ticket-title"><span>✦ 十二生肖 · 好运相伴 ✦</span><h2>{ animal.title }</h2><p>把一整年的好心情，刮给你看</p></div>
      <div className="ticket-divider">✦　好运揭晓　✦</div>
      <ScratchArea key={ `${animal.name}-${round}` } animal={ animal } round={ round } tool={ tool } />
      <div className="ticket-instructions"><strong>玩法说明</strong> 刮开全部图案，集齐 3 个「福」字，解锁生肖福签。</div>
      <div className="ticket-bottom"><span>✿ 愿你所行皆坦途</span><span>HAPPY EVERY DAY ✦</span></div>
      <div className="ticket-security"><span>趣味纪念卡<br />非彩票 · 无兑奖</span><div className="ticket-barcode" aria-hidden="true" /></div>
      <div className="ticket-disclaimer">趣味互动 · 仅供娱乐 · 无真实奖品</div>
    </div></section>
    <aside className="zodiac-settings"><div className="settings-kicker">MAKE IT YOURS / 01</div><h2>选择你的生肖</h2><p>十二生肖，十二份独一无二的祝福。</p><div className="animal-grid">{ zodiac.map((item, index) => <button key={ item.name } type="button" aria-pressed={ index === animalIndex } onClick={ () => { setAnimalIndex(index); setRound(n => n + 1) } }><span>{ item.icon }</span>{ item.name }</button>) }</div><div className="settings-divider" /><div className="settings-kicker">CHOOSE A LOOK / 02</div><h2>挑选票面风格</h2><p>换一种色彩，收藏另一份好心情。</p><div className="theme-grid">{ themes.map(item => <button key={ item.id } type="button" aria-pressed={ theme === item.id } onClick={ () => setTheme(item.id) }><span className={ `theme-swatch ${item.id}` }>✿</span><span><strong>{ item.name }</strong><small>{ item.label }</small></span></button>) }</div><div className="settings-divider" /><div className="settings-kicker">PICK A TOOL / 03</div><h2>挑选刮奖道具</h2><p>选一个顺手的道具，刮开你的好运。刮得越快碎屑飞得越远；用刮刮铲推动并扫走碎屑。</p><div className="scratch-tools">{ tools.map(item => <button key={ item.id } type="button" aria-pressed={ toolId === item.id } onClick={ () => setToolId(item.id) }><span className={ `scratch-tool-icon scratch-tool-icon-${item.id}` } aria-hidden="true">{ item.id === 'coin' ? '福' : item.icon }</span><span><strong>{ item.name }</strong><small>{ item.detail }</small></span></button>) }</div><button className="zodiac-reset" type="button" onClick={ () => setRound(n => n + 1) }>↻　重新刮一次</button><p className="settings-footnote">选择生肖或重新开始会重置刮奖区域。风格切换会保留当前进度。</p></aside></div>
  </div>
}
