import { useState } from 'react'
import ClassicScratch from './ClassicScratch'
import ZodiacScratch from './ZodiacScratch'
import './zodiac.css'

export default function ScratchPage() {
  const [mode, setMode] = useState<'zodiac' | 'classic'>('zodiac')
  return <div className="scratch-page">
    <div className="scratch-mode" role="group" aria-label="选择刮刮卡模式">
      <button type="button" aria-pressed={ mode === 'zodiac' } onClick={ () => setMode('zodiac') }>生肖好运卡</button>
      <button type="button" aria-pressed={ mode === 'classic' } onClick={ () => setMode('classic') }>经典刮刮卡</button>
    </div>
    { mode === 'zodiac' ? <ZodiacScratch /> : <ClassicScratch /> }
  </div>
}
