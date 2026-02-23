import { Hono } from 'hono'
import { streamText } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import { db } from '../db'
import { messages, conversations } from '../db/schema'
import { eq, asc } from 'drizzle-orm'

const messagesRouter = new Hono()

const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY ?? '',
})

messagesRouter.post('/', async (c) => {
  const { conversationId, content } = await c.req.json()

  if (!conversationId || !content) {
    return c.json({ error: 'conversationId and content are required' }, 400)
  }

  // Insert user message
  const [userMsg] = await db
    .insert(messages)
    .values({ conversationId, role: 'user', content })
    .returning({ id: messages.id })

  // Insert empty assistant placeholder
  const [assistantMsg] = await db
    .insert(messages)
    .values({ conversationId, role: 'assistant', content: '' })
    .returning({ id: messages.id })

  // Update conversation title from first user message if still default
  const [conv] = await db
    .select({ title: conversations.title })
    .from(conversations)
    .where(eq(conversations.id, conversationId))
  if (conv?.title === 'New Conversation') {
    await db
      .update(conversations)
      .set({ title: content.slice(0, 60), updatedAt: new Date() })
      .where(eq(conversations.id, conversationId))
  }

  // Build conversation history for the AI (exclude the empty placeholder)
  const history = await db
    .select({ role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt))

  const historyForAI = history.filter((m) => !(m.role === 'assistant' && m.content === ''))

  // Stream AI response
  const result = streamText({
    model: openrouter('google/gemini-2.0-flash-001'),
    messages: historyForAI.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  })

  // Flush accumulated content to DB every 500ms so ElectricSQL streams updates to the client
  let accumulated = ''
  let lastFlush = Date.now()

  for await (const delta of result.textStream) {
    accumulated += delta
    const now = Date.now()
    if (now - lastFlush >= 500) {
      await db
        .update(messages)
        .set({ content: accumulated })
        .where(eq(messages.id, assistantMsg.id))
      lastFlush = now
    }
  }

  // Final flush with complete content
  await db
    .update(messages)
    .set({ content: accumulated })
    .where(eq(messages.id, assistantMsg.id))

  return c.json({
    userMessageId: userMsg.id,
    assistantMessageId: assistantMsg.id,
  })
})

export default messagesRouter
