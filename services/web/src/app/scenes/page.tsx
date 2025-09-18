'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'
type Scene={id:number; title:string; steps:string[]}
export default function Scenes(){
  const [title,setTitle]=useState('')
  const [step,setStep]=useState('')
  const [steps,setSteps]=useState<string[]>([])
  const [items,setItems]=useState<Scene[]>([])
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null
  const load=async()=>{ const r=await axios.get('/api/scenes',{headers:{Authorization:`Bearer ${token}`}}); setItems(r.data) }
  useEffect(()=>{ if(token) load() },[token])
  const addStep=()=>{ if(step.trim()) { setSteps(s=>[...s, step.trim()]); setStep('') } }
  const save=async()=>{ await axios.post('/api/scenes',{title,steps},{headers:{Authorization:`Bearer ${token}`}}); setTitle(''); setSteps([]); load() }
  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Scene builder</h2>
    <div className="grid gap-2 mb-3">
      <input aria-label="Title" value={title} onChange={e=>setTitle(e.target.value)} className="border p-2 rounded" placeholder="Title"/>
      <div className="flex gap-2">
        <input aria-label="Step" value={step} onChange={e=>setStep(e.target.value)} className="border p-2 rounded flex-1" placeholder="Add a step"/>
        <button className="bg-zinc-800 text-white rounded px-3" onClick={addStep}>+</button>
      </div>
      <ul className="text-sm">{steps.map((s,i)=><li key={i}>• {s}</li>)}</ul>
      <button className="bg-black text-white rounded p-2" onClick={save}>Save</button>
    </div>
    <ul>{items.map(i=><li key={i.id} className="p-2 border-b"><span className="font-medium">{i.title}</span><ul className="text-sm">{i.steps.map((s,j)=><li key={j}>• {s}</li>)}</ul></li>)}</ul>
  </main>
}
