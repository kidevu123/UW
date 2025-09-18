'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'
type Entry={id:number; title:string; body:string}
export default function Journal(){
  const [items,setItems]=useState<Entry[]>([])
  const [title,setTitle]=useState('')
  const [body,setBody]=useState('')
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null
  const load=async()=>{ const r=await axios.get('/api/journal',{headers:{Authorization:`Bearer ${token}`}}); setItems(r.data) }
  useEffect(()=>{ if(token) load() },[token])
  const add=async(e:React.FormEvent)=>{ e.preventDefault(); await axios.post('/api/journal',{title,body},{headers:{Authorization:`Bearer ${token}`}}); setTitle(''); setBody(''); load() }
  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Fantasy journal</h2>
    <form onSubmit={add} className="grid gap-2 mb-3">
      <input aria-label="Title" value={title} onChange={e=>setTitle(e.target.value)} className="border p-2 rounded" placeholder="Title"/>
      <textarea aria-label="Body" value={body} onChange={e=>setBody(e.target.value)} className="border p-2 rounded" placeholder="Write freely..." rows={4}/>
      <button className="bg-black text-white rounded p-2">Save</button>
    </form>
    <ul>{items.map(i=><li key={i.id} className="p-2 border-b">
      <div className="font-medium">{i.title}</div>
      <p className="text-sm text-zinc-700">{i.body}</p>
    </li>)}</ul>
  </main>
}
