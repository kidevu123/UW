'use client'
import { useState } from 'react'
import axios from 'axios'

export default function Onboarding() {
  const [domain, setDomain] = useState('')
  const [model, setModel] = useState('llama3.1')
  const [apiKey, setApiKey] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')!
      await axios.post('/api/onboarding', { domain, model, apiKey }, { headers: { Authorization: `Bearer ${token}` } })
      setMessage('Saved. You can change these later in settings.')
    } catch (e: any) {
      setMessage(e?.response?.data?.error ?? 'Failed to save')
    }
  }

  return (
    <main className="bg-white rounded-2xl p-4 shadow">
      <h2 className="text-lg font-semibold mb-2">Onboarding</h2>
      <p className="text-sm mb-4">Welcome, we will configure domain and model defaults.</p>
      <form onSubmit={save} className="grid gap-3">
        <label>
          <span className="text-sm">Your domain</span>
          <input value={domain} onChange={e => setDomain(e.target.value)} className="w-full border rounded p-2" placeholder="example.com" />
        </label>
        <label>
          <span className="text-sm">Default model</span>
          <input value={model} onChange={e => setModel(e.target.value)} className="w-full border rounded p-2" />
        </label>
        <label>
          <span className="text-sm">Optional API key (if needed)</span>
          <input value={apiKey} onChange={e => setApiKey(e.target.value)} className="w-full border rounded p-2" />
        </label>
        <button className="bg-black text-white rounded p-2">Save</button>
        {message && <p className="text-sm">{message}</p>}
      </form>
    </main>
  )
}
