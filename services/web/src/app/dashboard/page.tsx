'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Dashboard() {
  const [name, setName] = useState<string>('')
  const [health, setHealth] = useState<any | null>(null)

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem('token')
      if (!token) return (window.location.href = '/')
      try {
        const u = await axios.get('/api/me', { headers: { Authorization: `Bearer ${token}` } })
        setName(u.data.user.email)
        const h = await axios.get('/health')
        setHealth(h.data)
      } catch { /* noop */ }
    })()
  }, [])

  return (
    <main className="grid gap-3">
      <div className="bg-white rounded-2xl p-4 shadow">
        <h2 className="text-lg font-semibold">Welcome</h2>
        <p className="text-sm text-zinc-700">Signed in as {name}</p>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow">
        <h3 className="font-medium mb-2">Quick links</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <Link className="underline" href="/chat">Private chat</Link>
          <Link className="underline" href="/appointments">Appointments</Link>
          <Link className="underline" href="/journal">Fantasy journal</Link>
          <Link className="underline" href="/kink-quiz">Kink quiz</Link>
          <Link className="underline" href="/scenes">Scene builder</Link>
          <Link className="underline" href="/stories">Stories + TTS</Link>
          <Link className="underline" href="/backup">Backup & Restore</Link>
          <a className="underline" href="/openwebui" target="_blank" rel="noreferrer">OpenWebUI</a>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow">
        <h3 className="font-medium mb-2">Health</h3>
        <pre className="text-xs overflow-auto" aria-live="polite">{JSON.stringify(health, null, 2)}</pre>
      </div>
    </main>
  )
}
