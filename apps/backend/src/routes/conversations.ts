import { Hono } from 'hono'
import { db } from '../db'
import { conversations } from '../db/schema'
import { eq } from 'drizzle-orm'

const conversationsRouter = new Hono()

conversationsRouter.post('/', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const title = body.title ?? 'New Conversation'

  const [row] = await db
    .insert(conversations)
    .values({ title })
    .returning({ id: conversations.id })

  return c.json({ id: row.id }, 201)
})

conversationsRouter.delete('/:id', async (c) => {
  const id = c.req.param('id')
  await db.delete(conversations).where(eq(conversations.id, id))
  return c.json({ success: true })
})

export default conversationsRouter
