'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'
type Appt = { id:number; when:string; note:string }
export default function Appointments(){
  const [items, setItems] = useState<Appt[]>([])
  const [when,setWhen]=useState('')
  const [note,setNote]=useState('')
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null
  const load=async()=>{ const r = await axios.get('/api/appointments',{headers:{Authorization:`Bearer ${token}`}}); setItems(r.data) }
  useEffect(()=>{ if(token) load() },[token])
  const add=async(e:React.FormEvent)=>{ e.preventDefault(); await axios.post('/api/appointments',{when,note},{headers:{Authorization:`Bearer ${token}`}}); setWhen(''); setNote(''); load() }
  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Appointments</h2>
    <form onSubmit={add} className="grid gap-2 mb-3">
      <input aria-label="When" value={when} onChange={e=>setWhen(e.target.value)} className="border p-2 rounded" placeholder="YYYY-MM-DD HH:MM"/>
      <input aria-label="Note" value={note} onChange={e=>setNote(e.target.value)} className="border p-2 rounded" placeholder="Note"/>
      <button className="bg-black text-white rounded p-2">Add</button>
    </form>
    <ul>{items.map(i=><li key={i.id} className="p-2 border-b">{i.when} — {i.note}</li>)}</ul>
  </main>
}
