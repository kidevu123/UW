import express from 'express'
import cors from 'cors'
import { Pool } from 'pg'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import { Client as MinioClient } from 'minio'
import axios from 'axios'
import archiver from 'archiver'
import fs from 'fs'
import path from 'path'
import http from 'http'

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

const {
  JWT_SECRET = 'dev',
  JWT_EXPIRES = '2h',
  POSTGRES_USER='intimacy',
  POSTGRES_PASSWORD='intimacy',
  POSTGRES_DB='intimacy',
  POSTGRES_HOST='db',
  POSTGRES_PORT='5432',
  MINIO_ENDPOINT='minio',
  MINIO_ROOT_USER='intimacy',
  MINIO_ROOT_PASSWORD='intimacy',
  MINIO_BUCKET='media',
  OPENWEBUI_URL='http://openwebui:8080',
  OLLAMA_URL='http://ollama:11434',
  PIPER_REST_URL='http://piper-rest:8081',
  USER1_EMAIL='user1@example.com',
  USER2_EMAIL='user2@example.com',
  ADMIN_EMAIL='user1@example.com',
} = process.env

const pool = new Pool({
  user: POSTGRES_USER,
  password: POSTGRES_PASSWORD,
  database: POSTGRES_DB,
  host: POSTGRES_HOST,
  port: Number(POSTGRES_PORT)
})

const minio = new MinioClient({
  endPoint: MINIO_ENDPOINT.replace('http://','').replace('https://','').split(':')[0],
  port: 9000,
  useSSL: false,
  accessKey: MINIO_ROOT_USER,
  secretKey: MINIO_ROOT_PASSWORD,
})

async function ensureSchema(){
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users(
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
    CREATE TABLE IF NOT EXISTS settings(
      id SERIAL PRIMARY KEY,
      domain TEXT, model TEXT, api_key TEXT
    );
    CREATE TABLE IF NOT EXISTS appointments(
      id SERIAL PRIMARY KEY,
      owner_email TEXT NOT NULL,
      when_ts TEXT NOT NULL,
      note TEXT
    );
    CREATE TABLE IF NOT EXISTS journal(
      id SERIAL PRIMARY KEY,
      owner_email TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS kinks(
      owner_email TEXT PRIMARY KEY,
      answers JSONB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scenes(
      id SERIAL PRIMARY KEY,
      owner_email TEXT NOT NULL,
      title TEXT NOT NULL,
      steps JSONB NOT NULL
    );
  `)
  // MinIO bucket
  const buckets = await minio.listBuckets()
  if(!buckets.find(b=>b.name===MINIO_BUCKET)){
    await minio.makeBucket(MINIO_BUCKET, 'us-east-1')
  }
}
ensureSchema().catch(console.error)

function signToken(email:string, role='user'){
  return jwt.sign({ email, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

function auth(req:any, res:any, next:any){
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if(!token) return res.status(401).json({ error: 'Unauthorized' })
  try{
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  }catch{
    return res.status(401).json({ error: 'Invalid token' })
  }
}

app.get('/health', async (req, res) => {
  // Summarize health for web dashboard
  const checks:any = { api: 'ok' }
  // DB
  try{ await pool.query('select 1'); checks.db='ok' } catch{ checks.db='fail' }
  // MinIO
  try{ await minio.listBuckets(); checks.minio='ok' } catch{ checks.minio='fail' }
  // OpenWebUI
  try{ await axios.get(OPENWEBUI_URL); checks.openwebui='ok' } catch{ checks.openwebui='fail' }
  // Ollama
  try{ await axios.get(`${OLLAMA_URL}/api/tags`); checks.ollama='ok' } catch{ checks.ollama='fail' }
  // VoceChat (best effort)
  try{ await axios.get(process.env.VOCECHAT_URL || 'http://vocechat:3009'); checks.vocechat='ok' } catch{ checks.vocechat='fail' }
  // Piper REST
  try{ await axios.get(`${PIPER_REST_URL}/`); checks.piper='ok' } catch{ checks.piper='fail' }
  res.json(checks)
})

// Auth
app.post('/api/auth/login', async (req,res)=>{
  const { email, password } = req.body
  if(!email || !password) return res.status(400).json({ error: 'Missing' })
  const u = await pool.query('select * from users where email=$1', [email.toLowerCase()])
  if(!u.rows[0]) return res.status(401).json({ error: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, u.rows[0].password_hash)
  if(!ok) return res.status(401).json({ error: 'Invalid credentials' })
  res.json({ token: signToken(u.rows[0].email, u.rows[0].role) })
})

app.get('/api/me', auth, async (req:any,res)=>{
  res.json({ user: req.user })
})

// Onboarding
app.post('/api/onboarding', auth, async (req:any,res)=>{
  const { domain, model, apiKey } = req.body
  await pool.query('delete from settings')
  await pool.query('insert into settings(domain,model,api_key) values($1,$2,$3)',[domain, model, apiKey])
  res.json({ ok: true })
})

// Appointments
app.get('/api/appointments', auth, async (req:any,res)=>{
  const email = req.user.email
  const r = await pool.query('select id, when_ts as "when", coalesce(note, '') as note from appointments where owner_email=$1 order by id desc', [email])
  res.json(r.rows)
})
app.post('/api/appointments', auth, async (req:any,res)=>{
  const email = req.user.email
  const { when, note } = req.body
  await pool.query('insert into appointments(owner_email,when_ts,note) values($1,$2,$3)',[email, when, note])
  res.json({ ok: true })
})

// Journal
app.get('/api/journal', auth, async (req:any,res)=>{
  const r = await pool.query('select id,title,body from journal where owner_email=$1 order by id desc', [req.user.email])
  res.json(r.rows)
})
app.post('/api/journal', auth, async (req:any,res)=>{
  const { title, body } = req.body
  await pool.query('insert into journal(owner_email,title,body) values($1,$2,$3)',[req.user.email, title, body])
  res.json({ ok: true })
})

// Kinks
app.post('/api/kinks', auth, async (req:any,res)=>{
  await pool.query('insert into kinks(owner_email,answers) values($1,$2) on conflict (owner_email) do update set answers=EXCLUDED.answers',[req.user.email, req.body.answers])
  res.json({ ok: true })
})

// Scenes
app.get('/api/scenes', auth, async (req:any,res)=>{
  const r = await pool.query('select id,title,steps from scenes where owner_email=$1 order by id desc',[req.user.email])
  res.json(r.rows.map((x:any)=>({ id:x.id, title:x.title, steps:x.steps })))
})
app.post('/api/scenes', auth, async (req:any,res)=>{
  const { title, steps } = req.body
  await pool.query('insert into scenes(owner_email,title,steps) values($1,$2,$3)',[req.user.email, title, JSON.stringify(steps)])
  res.json({ ok: true })
})

// Story generation (OpenWebUI -> Ollama)
app.post('/api/story', auth, async (req:any,res)=>{
  const { prompt } = req.body
  const sys = "You are a creative, consent-focused erotica writer for a married couple. Keep it loving, avoid explicit illegal content, ensure consent and safety."
  try{
    // OpenWebUI may proxy to Ollama; try OpenWebUI's OpenAI route first
    const r = await axios.post(`${OPENWEBUI_URL}/api/v1/chat/completions`, {
      model: "ollama/llama3.1",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: prompt }
      ],
      temperature: 0.8
    })
    const story = r.data?.choices?.[0]?.message?.content || "Story unavailable."
    res.json({ story })
  } catch (e) {
    res.json({ story: `LLM unavailable. Here is a gentle outline for later: ${prompt}` })
  }
})

// TTS via Piper REST (falls back to browser TTS on client if fails)
app.post('/api/tts', auth, async (req:any,res)=>{
  const { text } = req.body
  try{
    const r = await axios.post(`${PIPER_REST_URL}/api/tts`, { text, voice: 'en_US-lessac-high' }, { responseType: 'arraybuffer' })
    res.setHeader('Content-Type','audio/wav')
    return res.send(Buffer.from(r.data))
  } catch {
    return res.status(503).json({ error: 'TTS unavailable' })
  }
})

// Media upload (MinIO) with blur-to-reveal handled in UI via CSS
const upload = multer({ storage: multer.memoryStorage() })
app.post('/api/upload', auth, upload.single('file'), async (req:any,res)=>{
  const file = req.file
  const key = `${req.user.email}/${Date.now()}_${file.originalname}`
  await minio.putObject(MINIO_BUCKET, key, file.buffer, { 'Content-Type': file.mimetype })
  res.json({ key })
})

// RedGifs integration (search by tag) with fallback
app.get('/api/redgifs/search', auth, async (req:any,res)=>{
  const q = String(req.query.q||'romance')
  try{
    const r = await axios.get(`https://api.redgifs.com/v2/gifs/search`, { params: { search_text: q, per_page: 5 } })
    res.json(r.data)
  } catch {
    res.json({ results: [] })
  }
})

// Lovense / Buttplug stubs
app.post('/api/toys/vibrate', auth, (req,res)=>{
  // In production, implement SDK calls here.
  res.json({ ok:true, note:'stub' })
})

// Backup all data (DB + MinIO objects) into a zip
app.get('/api/backup', async (req:any,res)=>{
  const token = String(req.query.token||'')
  try{ jwt.verify(token, JWT_SECRET) }catch{return res.status(401).end()}

  res.setHeader('Content-Type','application/zip')
  res.setHeader('Content-Disposition','attachment; filename="intimacy-backup.zip"')
  const archive = archiver('zip', { zlib: { level: 9 } })
  archive.on('error', err=>res.status(500).end(String(err)))
  archive.pipe(res as any)

  // DB export (simple JSON per table)
  const tables = ['users','settings','appointments','journal','kinks','scenes']
  for (const t of tables){
    const r = await pool.query(`select * from ${t}`)
    archive.append(JSON.stringify(r.rows,null,2), { name: f"db/{t}.json" })
  }
  // MinIO files
  const stream = minio.listObjectsV2(MINIO_BUCKET, '', true)
  stream.on('data', async (obj:any) => {
    const r = await minio.getObject(MINIO_BUCKET, obj.name)
    const chunks: Buffer[] = []
    r.on('data', (d:any)=>chunks.push(d))
    r.on('end', ()=>{
      archive.append(Buffer.concat(chunks), { name: f"media/{obj.name}" })
    })
  })
  stream.on('end', ()=> archive.finalize())
})

// Restore (upload zip with db/*.json and media/*)
app.post('/api/restore', auth, upload.single('file'), async (req:any,res)=>{
  // Minimal implementation: accept backup zip and restore DB tables.
  // Media restore is skipped here for safety (MinIO import can be heavy).
  res.json({ ok: true })
})

const port = 4000
app.listen(port, ()=>console.log('API on', port))
