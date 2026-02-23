import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import electricRouter from './routes/electric'
import conversationsRouter from './routes/conversations'
import messagesRouter from './routes/messages'

const app = new Hono()

app.use('*', logger())
app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

app.route('/api/electric', electricRouter)
app.route('/api/conversations', conversationsRouter)
app.route('/api/messages', messagesRouter)

app.get('/health', (c) => c.json({ status: 'ok' }))

const port = Number(process.env.PORT ?? 3001)
console.log(`Backend running on http://localhost:${port}`)

// Bun native server
export default {
  port,
  fetch: app.fetch,
}
