import { useEffect, useRef } from 'react'
import { useLiveQuery } from '@tanstack/react-db'
import { eq } from '@tanstack/db'
import { messagesCollection } from '../collections'

interface Props {
  conversationId: string
}

export default function MessageList({ conversationId }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: messages } = useLiveQuery(
    (q) =>
      q
        .from({ m: messagesCollection })
        .where(({ m }) => eq(m.conversation_id, conversationId))
        .select(({ m }) => ({ id: m.id, role: m.role, content: m.content, created_at: m.created_at })),
    [conversationId]
  )

  const sorted = [...(messages ?? [])].sort((a, b) =>
    (a.created_at ?? '').localeCompare(b.created_at ?? '')
  )

  const lastContent = sorted.at(-1)?.content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [sorted.length, lastContent])

  return (
    <div className="message-list">
      {sorted.map((msg) => (
        <div key={msg.id} className={`message ${msg.role}`}>
          <div
            className={[
              'message-bubble',
              msg.role === 'assistant' && msg.content === '' ? 'streaming' : '',
              msg.content === '' ? 'empty' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {msg.content === '' && msg.role === 'assistant' ? '…' : msg.content}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
