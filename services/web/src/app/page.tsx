'use client'
import { useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const r = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', r.data.token)
      window.location.href = '/dashboard'
    } catch (e: any) {
      setError(e?.response?.data?.error ?? 'Login failed')
    }
  }

  return (
    <main>
      <form onSubmit={login} className="bg-white rounded-2xl p-4 shadow">
        <h2 className="text-lg font-medium mb-3">Sign in</h2>
        <label className="block mb-2">
          <span className="text-sm">Email</span>
          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full border rounded p-2"
            type="email"
            required
            aria-label="Email"
          />
        </label>
        <label className="block mb-4">
          <span className="text-sm">Password</span>
          <input
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full border rounded p-2"
            type="password"
            required
            aria-label="Password"
          />
        </label>
        {error && <p className="text-red-600 text-sm mb-2" role="alert">{error}</p>}
        <button className="w-full bg-black text-white rounded p-2">Login</button>
        <p className="text-xs mt-2 text-zinc-600">Private app for two users. No registration.</p>
      </form>
    </main>
  )
}
