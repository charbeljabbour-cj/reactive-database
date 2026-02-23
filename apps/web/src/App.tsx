import { useState } from 'react'
import ConversationList from './components/ConversationList'
import MessageList from './components/MessageList'
import MessageInput from './components/MessageInput'
import './App.css'

export default function App() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)

  return (
    <div className="app">
      <aside className="sidebar">
        <ConversationList
          activeConversationId={activeConversationId}
          onSelect={setActiveConversationId}
        />
      </aside>
      <main className="chat-area">
        {activeConversationId ? (
          <>
            <MessageList conversationId={activeConversationId} />
            <MessageInput conversationId={activeConversationId} />
          </>
        ) : (
          <div className="empty-state">
            <p>Select a conversation or create a new chat</p>
          </div>
        )}
      </main>
    </div>
  )
}
