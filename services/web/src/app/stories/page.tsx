'use client'
import { useState } from 'react'
import axios from 'axios'

export default function Stories(){
  const [prompt,setPrompt]=useState('A loving evening with gentle build-up, consent emphasized.')
  const [story,setStory]=useState('')
  const [audioUrl,setAudioUrl]=useState<string | null>(null)
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null

  const generate=async()=>{
    const r = await axios.post('/api/story',{prompt},{headers:{Authorization:`Bearer ${token}`}})
    setStory(r.data.story)
  }
  const tts=async()=>{
    const r = await axios.post('/api/tts',{text:story},{headers:{Authorization:`Bearer ${token}`}, responseType:'blob'})
    const url = URL.createObjectURL(r.data)
    setAudioUrl(url)
  }

  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Stories + TTS</h2>
    <textarea aria-label="Prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} className="border rounded p-2 w-full mb-2" rows={4}/>
    <div className="flex gap-2">
      <button className="bg-black text-white rounded p-2" onClick={generate}>Generate</button>
      <button className="bg-zinc-800 text-white rounded p-2" onClick={tts} disabled={!story}>Speak</button>
    </div>
    {story && <article className="mt-3 p-3 rounded bg-lilac/40 border">
      <div aria-live="polite" className="text-sm leading-relaxed">{story}</div>
      <div className="mt-2 p-2 rounded bg-black/5 backdrop-blur-sm">Blur‑to‑reveal by tap: <span className="blur-sm hover:blur-0 focus:blur-0 outline-none">{story.slice(0,180)}...</span></div>
      {audioUrl && <audio className="mt-2 w-full" controls src={audioUrl}/>}
    </article>}
  </main>
}
