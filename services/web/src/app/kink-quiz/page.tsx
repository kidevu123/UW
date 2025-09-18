'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'
const QUESTIONS = [
  { id:1, q:'Bondage' },
  { id:2, q:'Roleplay' },
  { id:3, q:'Voyeurism' },
  { id:4, q:'Exhibitionism' },
  { id:5, q:'Toys control' },
]
export default function KinkQuiz(){
  const [answers,setAnswers]=useState<Record<number,string>>({})
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null
  const submit=async()=>{
    await axios.post('/api/kinks',{answers},{headers:{Authorization:`Bearer ${token}`}})
    alert('Saved')
  }
  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Kink quiz</h2>
    <ul className="grid gap-2">
      {QUESTIONS.map(x=>
        <li key={x.id} className="p-2 rounded border">
          <div className="font-medium mb-1">{x.q}</div>
          <div className="flex gap-2 text-sm">
            {['No','Maybe','Yes'].map(v=>
              <label key={v} className="inline-flex items-center gap-1">
                <input type="radio" name={`q${x.id}`} onChange={()=>setAnswers(a=>({...a,[x.id]:v}))}/><span>{v}</span>
              </label>
            )}
          </div>
        </li>
      )}
    </ul>
    <button className="mt-3 bg-black text-white rounded p-2" onClick={submit}>Save</button>
  </main>
}
