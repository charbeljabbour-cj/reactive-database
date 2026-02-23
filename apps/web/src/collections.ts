import { createCollection } from '@tanstack/react-db'
import { electricCollectionOptions } from '@tanstack/electric-db-collection'
import { z } from 'zod'

const electricShapeUrl = `${window.location.origin}/api/electric/v1/shape`

const onError = (err: unknown) => {
  console.error('[Electric sync error]', err)
  // Don't return — let default error handling proceed
}

const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
})

const messageSchema = z.object({
  id: z.string(),
  conversation_id: z.string(),
  role: z.string(),
  content: z.string(),
  created_at: z.string(),
})

export type Conversation = z.infer<typeof conversationSchema>
export type Message = z.infer<typeof messageSchema>

export const conversationsCollection = createCollection(
  electricCollectionOptions({
    id: 'conversations',
    schema: conversationSchema,
    shapeOptions: {
      url: electricShapeUrl,
      params: { table: 'conversations' },
      onError,
    },
    getKey: (item) => item.id,
  })
)

export const messagesCollection = createCollection(
  electricCollectionOptions({
    id: 'messages',
    schema: messageSchema,
    shapeOptions: {
      url: electricShapeUrl,
      params: { table: 'messages' },
      onError,
    },
    getKey: (item) => item.id,
  })
)
