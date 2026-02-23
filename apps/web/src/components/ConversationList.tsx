import { useState, useEffect } from 'react'
import { conversationsCollection, type Conversation } from '../collections'

interface Props {
  activeConversationId: string | null
  onSelect: (id: string | null) => void
}

export default function ConversationList({ activeConversationId, onSelect }: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [status, setStatus] = useState<string>('idle')

  useEffect(() => {
    setStatus(conversationsCollection.status)

    // Subscribe directly to collection changes, bypassing useLiveQuery
    const sub = conversationsCollection.subscribeChanges(
      () => {
        setStatus(conversationsCollection.status)
        setConversations([...conversationsCollection.values()])
      },
      { includeInitialState: true }
    )

    return () => sub.unsubscribe()
  }, [])

  const sorted = [...conversations].sort((a, b) => (b.id ?? '').localeCompare(a.id ?? ''))

  const handleNew = async () => {
    const res = await fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const data = await res.json()
    onSelect(data.id)
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (activeConversationId === id) onSelect(null)
    await fetch(`/api/conversations/${id}`, { method: 'DELETE' })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '16px' }}>
        <h2 style={{ fontSize: '14px', fontWeight: 600, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
          Chats
        </h2>
        <button className="new-chat-btn" onClick={handleNew}>
          + New Chat
        </button>
        <div style={{ fontSize: '11px', color: '#666', marginTop: '6px' }}>
          sync: {status} · {conversations.length} items
        </div>
      </div>

      <div className="conversation-list">
        {sorted.map((conv) => (
          <div
            key={conv.id}
            className={`conversation-item ${activeConversationId === conv.id ? 'active' : ''}`}
            onClick={() => onSelect(conv.id)}
          >
            <span className="conversation-title">{conv.title}</span>
            <button
              className="delete-btn"
              onClick={(e) => handleDelete(e, conv.id)}
              title="Delete"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
