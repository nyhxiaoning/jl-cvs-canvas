import { Camera, Download, ImagePlus, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { controls, presets, render } from './effects'
import type { Config } from './effects'
import './style.css'

export default function CcdCamera() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [error, setError] = useState('')
  const [preset, setPreset] = useState(0)
  const [config, setConfig] = useState<Config>({ ...presets[0].config })
  const [strength, setStrength] = useState(100)
  const [modified, setModified] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const [exporting, setExporting] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const uploadId = useRef(0)

  useEffect(() => () => { uploadId.current++; if (image) URL.revokeObjectURL(image.src) }, [image])
  useEffect(() => {
    if (!image || !canvasRef.current) return
    const frame = requestAnimationFrame(() => {
      try { if (canvasRef.current) render(canvasRef.current, image, config, strength, 1600) }
      catch { setError('预览失败，请尝试较小的图片') }
    })
    return () => cancelAnimationFrame(frame)
  }, [image, config, strength])

  function selectPreset(index: number) {
    setPreset(index)
    setConfig({ ...presets[index].config })
    setStrength(100)
    setModified(false)
  }

  function upload(file?: File) {
    if (!file) return
    const id = ++uploadId.current
    if (!file.type.startsWith('image/')) { setError('请选择图片文件'); return }
    const url = URL.createObjectURL(file)
    const next = new Image()
    next.onload = () => { if (id === uploadId.current) { setImage(next); setError('') } else { URL.revokeObjectURL(url) } }
    next.onerror = () => { URL.revokeObjectURL(url); if (id === uploadId.current) setError('图片无法读取，请尝试其他文件') }
    next.src = url
  }

  function download() {
    if (!image || exporting) return
    setError('')
    setExporting(true)
    // Let the browser display the exporting state before processing the full image.
    setTimeout(() => {
      try {
        const canvas = document.createElement('canvas')
        render(canvas, image, config, strength)
        canvas.toBlob((blob) => {
          setExporting(false)
          if (!blob) { setError('导出失败，请尝试较小的图片'); return }
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = 'ccd-photo.png'
          link.click()
          setTimeout(() => URL.revokeObjectURL(url), 1000)
        }, 'image/png')
      }
      catch { setExporting(false); setError('导出失败，请尝试较小的图片') }
    }, 30)
  }

  return (
    <div className="ccd-page">
      <header className="ccd-header"><div><div className="ccd-eyebrow"><Camera size={ 14 } /> DIGITAL MEMORY LAB</div><h1>CCD 相机</h1><p>把日常照片，调成喜欢的复古色彩。</p></div><span className="ccd-header-tag">CANVAS PHOTO STUDIO</span></header>
      <div className="ccd-layout">
        <section className="ccd-preview-panel" aria-label="照片预览">
          <div className="ccd-panel-heading"><div><span className="ccd-overline">01 / PREVIEW</span><h2>照片预览</h2></div>{ image && <span className="ccd-size">{ image.naturalWidth } × { image.naturalHeight }</span> }</div>
          <div className="ccd-image-stage">
            { image ? <><canvas ref={ canvasRef } aria-label="效果预览" style={ { visibility: showOriginal ? 'hidden' : 'visible' } } />{ showOriginal && <img src={ image.src } alt="原图" /> }<span className="ccd-image-label">{ showOriginal ? 'ORIGINAL' : 'CCD EFFECT' }</span></> : <label htmlFor="ccd-upload" className="ccd-empty"><span><ImagePlus size={ 28 } /></span><strong>上传一张照片，开始创作</strong><small>支持浏览器可读取的图片格式</small><b>选择图片</b></label> }
          </div>
          <div className="ccd-preview-actions"><label htmlFor="ccd-upload" className="ccd-upload-button"><ImagePlus size={ 16 } /> { image ? '更换图片' : '上传图片' }</label><input id="ccd-upload" type="file" accept="image/*" className="ccd-file" onChange={ e => { upload(e.target.files?.[0]); e.target.value = '' } } /><button type="button" className="ccd-compare" disabled={ !image } aria-pressed={ showOriginal } onClick={ () => setShowOriginal(!showOriginal) }>{ showOriginal ? '查看效果' : '查看原图' }</button><span className="ccd-hint">预览经过缩放，导出保留原始尺寸</span></div>
          { error && <p role="alert" className="ccd-error">{ error }</p> }
        </section>
        <aside className="ccd-controls">
          <div className="ccd-panel-heading"><div><span className="ccd-overline">02 / CAMERA LOOKS</span><h2>选择相机风格</h2></div><span className="ccd-count">{ presets.length } LOOKS</span></div>
          <div className="ccd-presets">{ presets.map((item, index) => <button key={ item.name } type="button" aria-pressed={ preset === index } className={ `ccd-preset ${preset === index ? 'selected' : ''}` } onClick={ () => selectPreset(index) }><span className="ccd-swatch" style={ { background: `linear-gradient(135deg, ${item.color}, #26364b)` } }><Camera size={ 16 } /></span><span><strong>{ item.name }</strong><small>{ item.description }</small></span></button>) }</div>
          <div className="ccd-adjust-title"><div><SlidersHorizontal size={ 17 } /><h2>效果调节</h2></div><button type="button" onClick={ () => selectPreset(preset) }><RotateCcw size={ 13 } /> 重置预设</button></div>
          <p className="ccd-adjust-description">{ presets[preset].name }{ modified ? ' · 已调整' : ' · 默认参数' }</p>
          <label className="ccd-slider ccd-strength"><span><strong>效果强度</strong><output>{ strength }%</output></span><input type="range" min="0" max="100" value={ strength } onChange={ e => { setStrength(Number(e.target.value)); setModified(true) } } /></label>
          <div className="ccd-sliders">{ controls.map(({ key, label, min, max }) => <label key={ key } className="ccd-slider"><span><span>{ label }</span><output>{ config[key] > 0 && min < 0 ? '+' : '' }{ config[key] }</output></span><input type="range" min={ min } max={ max } value={ config[key] } onChange={ e => { setConfig(previous => ({ ...previous, [key]: Number(e.target.value) })); setModified(true) } } /></label>) }</div>
          <button type="button" className="ccd-download" disabled={ !image || exporting } onClick={ download }><Download size={ 17 } />{ exporting ? '正在导出…' : '下载原尺寸 PNG' }</button>
        </aside>
      </div>
    </div>
  )
}
