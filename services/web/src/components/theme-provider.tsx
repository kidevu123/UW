'use client'
import { createContext, useContext, useState } from 'react'
import { themes } from '@/themes'

type Ctx = { theme: string; setTheme: (t:string)=>void }
const Ctx = createContext<Ctx>({ theme: 'blush', setTheme: ()=>{} })

export function ThemeProvider({ children }: { children: React.ReactNode }){
  const [theme, setTheme] = useState('blush')
  return <Ctx.Provider value={{ theme, setTheme }}>
    <div className={`theme-${theme}`}>{children}</div>
  </Ctx.Provider>
}

export function useTheme(){ return useContext(Ctx) }
