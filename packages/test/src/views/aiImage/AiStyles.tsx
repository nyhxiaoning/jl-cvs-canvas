import { Copy, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import './ai-styles.css'

type Style = { id: string, name: string, category: string, description: string, prompt: string }

// Add a style here to make it available to everyone; custom styles are stored locally.
const builtins: Style[] = [
  { id: 'tang', name: '盛唐华章', category: '东方古典', description: '大唐仕女 · 华丽盛世', prompt: '将照片转换为盛唐风格人像：人物身着唐代圆领袍或齐胸襦裙，配以符合人物气质的发髻与金饰，背景为宫苑、牡丹与暖金色帷幕，色彩丰润，光线柔和，细节精致，写实摄影质感。' },
  { id: 'song', name: '宋韵清雅', category: '东方古典', description: '宋式美学 · 留白雅致', prompt: '将照片转换为宋代雅致人像：穿着宋制褙子或文人服饰，背景为庭院、竹影与茶席，采用淡青、米白和水墨色调，构图简洁留白，自然柔光，写实摄影质感。' },
  { id: 'ming', name: '明制风华', category: '东方古典', description: '明制衣冠 · 端庄典雅', prompt: '将照片转换为明代风格人像：穿着明制立领服饰或圆领袍，搭配精致刺绣与合适的传统发饰，背景为中式园林与木质建筑，端庄沉静，层次丰富，写实摄影质感。' },
  { id: 'republic', name: '民国旧影', category: '东方古典', description: '复古街巷 · 胶片时光', prompt: '将照片转换为民国时期复古肖像：人物穿着旗袍、长衫或西装，置身老上海街巷或旧式照相馆，胶片颗粒、柔和暗角与暖褐色调，怀旧写实摄影。' },
  { id: 'han', name: '汉风古韵', category: '东方古典', description: '汉制衣袍 · 山水悠远', prompt: '将照片转换为汉代风格人像：人物身穿交领汉制服饰，衣袂自然飘逸，背景为远山、竹林与古朴建筑，色调沉稳，柔和自然光，写实摄影质感。' },
  { id: 'dunhuang', name: '敦煌飞天', category: '东方古典', description: '壁画色彩 · 丝路幻想', prompt: '以敦煌壁画和丝路艺术为灵感转换照片：融入矿物颜料色彩、飘带、莲花纹样和沙漠光影，人物姿态自然，画面梦幻而细腻，保留照片主体。' },
  { id: 'ink', name: '山水水墨', category: '东方古典', description: '笔墨山水 · 东方意境', prompt: '将照片转化为中国水墨画风格，保留人物及主体特征，以水墨晕染、宣纸肌理和远山云雾构建画面，黑白灰为主，少量淡彩，意境宁静。' },
  { id: 'wuxia', name: '江湖侠影', category: '东方古典', description: '武侠电影 · 竹林烟雨', prompt: '将照片转换为写实武侠电影剧照，人物穿着朴素古装，置身烟雨竹林或山间古道，衣料随风，电影级光影与青灰色调，画面自然克制。' },
  { id: 'film', name: '电影胶片', category: '影像艺术', description: '电影光影 · 细腻颗粒', prompt: '将照片处理为电影胶片剧照，保留场景和人物，细腻胶片颗粒，丰富暗部，柔和高光，电影级色彩与自然光影。' },
  { id: 'oil', name: '古典油画', category: '影像艺术', description: '油画笔触 · 温暖光影', prompt: '将照片转换为古典油画肖像，保留主体特征，细腻画布肌理与可见笔触，暖色侧光，深色背景，优雅构图。' },
  { id: 'watercolor', name: '清新水彩', category: '影像艺术', description: '透明水彩 · 明亮轻盈', prompt: '将照片转换为清新水彩插画，透明颜料叠色，纸张纹理，柔和边缘和淡雅明亮的色彩，保留主体轮廓。' },
  { id: 'anime', name: '日系动画', category: '幻想世界', description: '手绘动画 · 明亮色彩', prompt: '将照片转换为细腻的日系手绘动画风格，保留人物特征和构图，明亮自然的色彩，柔和阳光，丰富的环境细节。' },
  { id: 'cyber', name: '赛博霓虹', category: '幻想世界', description: '霓虹都市 · 未来质感', prompt: '将照片转换为赛博朋克风格，人物置身雨夜未来都市，青紫霓虹反射与电影光影，细节丰富，保持人物面部可辨。' },
  { id: 'fairy', name: '森林奇遇', category: '幻想世界', description: '梦幻森林 · 柔光精灵', prompt: '将照片转换为梦幻童话森林场景，柔和的林间光束、细小发光植物和自然色彩，保留主体特征，细腻幻想插画风格。' },
  { id: 'clay', name: '黏土玩偶', category: '幻想世界', description: '手工黏土 · 趣味造型', prompt: '将照片中的主体转换为手工黏土定格动画角色，保留识别特征，柔软圆润的材质，精致微缩布景，柔和摄影棚光线。' },
  { id: 'retro', name: '复古海报', category: '影像艺术', description: '印刷纹理 · 复古配色', prompt: '将照片转换为复古艺术海报，保留主体构图，使用有限的复古配色、丝网印刷纹理与简洁图形，不添加文字或水印。' },
]
const storageKey = 'jl-canvas-ai-styles-v1'
const base = '请以我上传的图片作为参考，保留主要人物的身份特征、表情及画面主体，尊重原图构图，避免多余人物、畸形手部和水印。'

function readStyles(): Style[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is Style => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.prompt === 'string').map(item => ({ ...item, category: '我的风格', description: '本地保存的自定义风格' })) : []
  }
  catch { return [] }
}

export default function AiStyles() {
  const [custom, setCustom] = useState<Style[]>(readStyles)
  const [selected, setSelected] = useState<Style>(builtins[0])
  const [category, setCategory] = useState('全部')
  const [prompt, setPrompt] = useState(`${base}\n\n${builtins[0].prompt}`)
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(false)
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(custom)) } catch { setNotice('本地保存失败，请检查浏览器存储空间。') } }, [custom])
  const styles = [...builtins, ...custom]
  const categories = ['全部', '东方古典', '影像艺术', '幻想世界', '我的风格']
  function choose(style: Style) { setSelected(style); setPrompt(style.category === '我的风格' ? style.prompt : `${base}\n\n${style.prompt}`); setNotice('') }
  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setNotice('提示词已复制，可粘贴到支持图生图的 AI 工具中。') }
    catch { setNotice('复制失败，请手动选择并复制提示词。') }
  }
  function save() {
    if (!name.trim() || !prompt.trim()) { setNotice('请填写风格名称和提示词。'); return }
    const style = { id: `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: name.trim(), category: '我的风格', description: '本地保存的自定义风格', prompt: prompt.trim() }
    setCustom(previous => [...previous, style]); setSelected(style); setCategory('我的风格'); setName(''); setEditing(false); setNotice('已保存到此浏览器。')
  }
  return <div className="ai-styles">
    <div className="ccd-panel-heading"><div><span className="ccd-overline">AI STYLE LIBRARY</span><h2>AI 风格提示词</h2></div><span className="ccd-count">{ styles.length } STYLES</span></div>
    <p className="ai-intro">选择风格并编辑提示词，再将原图和提示词上传到支持图生图的 AI 工具。此处不会自动生成图片。</p>
    <div className="ai-categories">{ categories.map(item => <button key={ item } className={ category === item ? 'active' : '' } type="button" onClick={ () => setCategory(item) }>{ item }</button>) }</div>
    <div className="ai-style-list">{ styles.filter(item => category === '全部' || item.category === category).map(item => <button key={ item.id } type="button" className={ `ai-style-card ${selected.id === item.id ? 'selected' : ''}` } onClick={ () => choose(item) } aria-pressed={ selected.id === item.id }><strong>{ item.name }</strong><small>{ item.description }</small></button>) }</div>
    <div className="ai-prompt-heading"><label htmlFor="ai-prompt">转换提示词 · { selected.name }</label><button type="button" onClick={ () => choose(selected) }><RotateCcw size={ 13 } /> 还原</button></div>
    <textarea id="ai-prompt" value={ prompt } onChange={ e => setPrompt(e.target.value) } rows={ 9 } />
    <button type="button" className="ccd-download" onClick={ copy }><Copy size={ 16 } /> 复制提示词</button>
    <div className="ai-actions"><button type="button" onClick={ () => setEditing(!editing) }><Plus size={ 14 } /> 保存为新风格</button>{ selected.category === '我的风格' && <button type="button" onClick={ () => { setCustom(previous => previous.filter(item => item.id !== selected.id)); choose(builtins[0]); setNotice('自定义风格已删除。') } }><Trash2 size={ 14 } /> 删除风格</button> }</div>
    { editing && <div className="ai-save"><label htmlFor="ai-name">风格名称</label><input id="ai-name" value={ name } maxLength={ 24 } onChange={ e => setName(e.target.value) } placeholder="例如：国风写真" /><button type="button" onClick={ save }>保存当前提示词</button></div> }
    { notice && <p className="ai-notice" role="status">{ notice }</p> }
  </div>
}
