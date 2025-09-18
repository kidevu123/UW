import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const {
  POSTGRES_USER='intimacy', POSTGRES_PASSWORD='intimacy', POSTGRES_DB='intimacy',
  POSTGRES_HOST='db', POSTGRES_PORT='5432',
  USER1_EMAIL='user1@example.com', USER2_EMAIL='user2@example.com', ADMIN_EMAIL='user1@example.com',
} = process.env

const pool = new Pool({
  user: POSTGRES_USER, password: POSTGRES_PASSWORD, database: POSTGRES_DB,
  host: POSTGRES_HOST, port: Number(POSTGRES_PORT)
})

async function main(){
  await pool.query('CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user')')
  const users = [USER1_EMAIL.toLowerCase(), USER2_EMAIL.toLowerCase()]
  for (const email of users){
    const pw = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
    const hash = await bcrypt.hash(pw, 10)
    await pool.query('INSERT INTO users(email, password_hash, role) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING',[email, hash, email===ADMIN_EMAIL.toLowerCase()?'admin':'user'])
    console.log('Seeded user', email, 'password:', pw)
  }
  process.exit(0)
}
main().catch(e=>{ console.error(e); process.exit(1) })
