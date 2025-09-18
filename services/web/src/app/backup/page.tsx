'use client'
import axios from 'axios'
export default function Backup(){
  const token = typeof window!=='undefined'?localStorage.getItem('token'):null
  const download=()=>{ window.location.href='/api/backup?token='+token }
  const onRestore=async(e:React.ChangeEvent<HTMLInputElement>)=>{
    const f=e.target.files?.[0]
    if(!f) return
    const fd=new FormData(); fd.append('file',f)
    await axios.post('/api/restore',fd,{headers:{Authorization:`Bearer ${token}`}})
    alert('Restore uploaded.')
  }
  return <main className="bg-white rounded-2xl p-4 shadow">
    <h2 className="text-lg font-semibold mb-2">Backup & Restore</h2>
    <div className="flex gap-2">
      <button className="bg-black text-white rounded p-2" onClick={download}>Download Backup</button>
      <label className="bg-zinc-800 text-white rounded p-2 cursor-pointer">
        Upload Restore
        <input className="sr-only" type="file" onChange={onRestore} />
      </label>
    </div>
  </main>
}
