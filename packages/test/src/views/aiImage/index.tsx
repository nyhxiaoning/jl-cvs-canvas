import { ImagePlus, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import AiStyles from './AiStyles'
import '../ccdCamera/style.css'

export default function AiImage() {
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!file) { setUrl(''); return }
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  return <div className="ccd-page ai-page">
    <header className="ccd-header"><div><div className="ccd-eyebrow"><Sparkles size={ 14 } /> AI STYLE STUDIO</div><h1>AI 图片风格</h1><p>发现灵感，制作你的图生图提示词。</p></div><span className="ccd-header-tag">STYLE PROMPT LIBRARY</span></header>
    <div className="ccd-layout">
      <section className="ccd-preview-panel"><div className="ccd-panel-heading"><div><span className="ccd-overline">01 / REFERENCE</span><h2>参考图片</h2></div></div>
        <div className="ccd-image-stage">{ url ? <img src={ url } alt="上传的参考图片" onError={ () => setError('图片无法读取，请尝试其他文件。') } /> : <label htmlFor="ai-image-upload" className="ccd-empty"><span><ImagePlus size={ 28 } /></span><strong>选择一张参考图片</strong><small>图片仅用于本地预览</small><b>选择图片</b></label> }</div>
        <div className="ccd-preview-actions"><label className="ccd-upload-button" htmlFor="ai-image-upload"><ImagePlus size={ 16 } />{ file ? '更换图片' : '上传图片' }</label><input id="ai-image-upload" className="ccd-file" type="file" accept="image/*" onChange={ e => { const next = e.target.files?.[0]; if (next) { if (!next.type.startsWith('image/')) setError('请选择图片文件。'); else { setError(''); setFile(next) } } e.target.value = '' } } />{ file && <span className="ccd-hint">{ file.name }</span> }</div>
        { error && <p className="ccd-error" role="alert">{ error }</p> }
        <p className="ai-workflow">选择风格并复制提示词后，在你使用的 AI 图生图工具中上传同一张参考图片并粘贴提示词，即可发起转换。</p>
      </section>
      <aside className="ccd-controls"><AiStyles /></aside>
    </div>
  </div>
}
