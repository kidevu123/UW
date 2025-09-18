'use client'
import { useEffect, useRef, useState } from 'react'

export function MusicToggle(){
  const [on,setOn]=useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  useEffect(()=>{
    if(on) ref.current?.play().catch(()=>{})
    else { ref.current?.pause(); ref.current && (ref.current.currentTime = 0) }
  },[on])
  return <div className="flex items-center gap-2">
    <label className="text-sm">Music</label>
    <button onClick={()=>setOn(v=>!v)} className="rounded-full px-3 py-1 border">{on?'On':'Off'}</button>
    <audio ref={ref} loop src="/audio/ambient.wav" aria-hidden="true"></audio>
  </div>
}
