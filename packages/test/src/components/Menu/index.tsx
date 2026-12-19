import { Aperture, ArrowUpRight, Camera, CircleDashed, Clapperboard, Code2, Crop, Crosshair, Dices, Expand, Flame, Focus, Github, Globe2, Grid3X3, Image, Layers, Menu as MenuIcon, MousePointer2, ScanLine, Sparkles, Stars, Type, Waves, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ThemeToggle } from '../ThemeToggle'
import './menu.css'

const groups = [
  {
    title: '场景与粒子', subtitle: 'SCENES & PARTICLES',
    items: [
      { path: '/waterRipple', name: '水波纹', icon: Waves },
      { path: '/starField', name: '星际穿梭', icon: Stars },
      { path: '/firework', name: '烟花', icon: Sparkles },
      { path: '/halftoneWave', name: '半调波浪', icon: CircleDashed },
      { path: '/globeSphere', name: '球体地球仪', icon: Globe2 },
      { path: '/wavyLines', name: '波浪线条', icon: Waves },
      { path: '/grid', name: '网格', icon: Grid3X3 },
      { path: '/techNum', name: '科技数字', icon: Code2 },
    ],
  },
  {
    title: '图像工具', subtitle: 'IMAGE TOOLS',
    items: [
      { path: '/cutoutImg', name: '智能抠图', icon: Focus },
      { path: '/smartSelection', name: '智能选区', icon: MousePointer2 },
      { path: '/imgToTxt', name: '图像转字符', icon: Type },
      { path: '/imgToFade', name: '灰飞烟灭', icon: Flame },
      { path: '/imgEdgeDetection', name: '边缘检测', icon: ScanLine },
      { path: '/imgProcessing', name: '图像处理', icon: Image },
      { path: '/imgDataProcessing', name: '像素数据操作', icon: Layers },
      { path: '/shotImg', name: '截图取帧', icon: Crop },
      { path: '/captureVideoFrame', name: '视频帧提取', icon: Clapperboard },
      { path: '/ccdCamera', name: 'CCD 相机', icon: Camera },
      { path: '/aiImage', name: 'AI 图片风格', icon: Sparkles },
    ],
  },
  {
    title: '互动玩法', subtitle: 'INTERACTIVE',
    items: [
      { path: '/noteBoard', name: '无限画布', icon: Expand },
      { path: '/scratch', name: '刮刮卡', icon: Dices },
    ],
  },
]

export function Menu() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.key === 'Enter') setOpen(true)
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <div className="mobile-nav-bar">
        <span className="mobile-nav-brand"><Aperture size={ 19 } /> JL CANVAS</span>
        <button type="button" className="mobile-nav-toggle" onClick={ () => setOpen(!open) } aria-expanded={ open } aria-controls="canvas-navigation" aria-label={ open ? '关闭导航' : '打开导航' }>{ open ? <X size={ 20 } /> : <MenuIcon size={ 20 } /> }</button>
      </div>
      { open && <button className="nav-backdrop" type="button" aria-label="关闭导航" onClick={ () => setOpen(false) } /> }
      <aside id="canvas-navigation" className={ `canvas-sidebar ${open ? 'is-open' : ''}` }>
        <div className="sidebar-brand">
          <div className="brand-icon"><Aperture size={ 22 } strokeWidth={ 1.7 } /></div>
          <div><div className="brand-name">JL <span>CANVAS</span></div><div className="brand-caption">CREATIVE PLAYGROUND</div></div>
          <span className="brand-status" title="Canvas 工具集" />
        </div>
        <div className="sidebar-intro"><span className="intro-dot" /> EXPLORE THE POSSIBILITIES <Crosshair size={ 13 } /></div>
        <nav className="sidebar-nav" aria-label="功能导航">
          { groups.map((group, index) => (
            <section className="nav-group" key={ group.title }>
              <div className="nav-heading"><div><h2>{ group.title }</h2><p>{ group.subtitle }</p></div><span>0{ index + 1 }</span></div>
              <div className="nav-items">{ group.items.map(({ path, name, icon: Icon }) => (
                <NavLink key={ path } to={ path } className={ ({ isActive }) => `nav-item ${isActive ? 'active' : ''}` }>
                  <Icon size={ 16 } strokeWidth={ 1.7 } /><span>{ name }</span><ArrowUpRight className="nav-arrow" size={ 14 } />
                </NavLink>
              )) }</div>
            </section>
          )) }
        </nav>
        <div className="sidebar-footer"><div><span className="footer-label">APPEARANCE</span><ThemeToggle size={ 53 } className="!m-0" /></div><a href="https://github.com/beixiyo/jl-cvs" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看项目"><Github size={ 18 } /><ArrowUpRight size={ 12 } /></a></div>
      </aside>
    </>
  )
}
