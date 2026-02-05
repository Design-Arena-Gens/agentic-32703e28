'use client'

import { useState, useRef, useEffect } from 'react'
import styles from './page.module.css'

type Message = {
  role: 'user' | 'agent'
  content: string
  timestamp: Date
}

type CallStatus = 'idle' | 'connecting' | 'active' | 'ended'

export default function Home() {
  const [callStatus, setCallStatus] = useState<CallStatus>('idle')
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [duration, setDuration] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (callStatus === 'active') {
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [callStatus])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startCall = () => {
    setCallStatus('connecting')
    setMessages([])
    setDuration(0)

    setTimeout(() => {
      setCallStatus('active')
      setMessages([{
        role: 'agent',
        content: 'Hello! I\'m your AI calling agent. How can I assist you today?',
        timestamp: new Date()
      }])
    }, 1500)
  }

  const endCall = () => {
    setCallStatus('ended')
    setMessages(prev => [...prev, {
      role: 'agent',
      content: 'Thank you for calling. The call has ended. Have a great day!',
      timestamp: new Date()
    }])

    setTimeout(() => {
      setCallStatus('idle')
      setDuration(0)
    }, 3000)
  }

  const sendMessage = () => {
    if (!inputValue.trim() || callStatus !== 'active') return

    const userMessage: Message = {
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')

    // Simulate agent response
    setTimeout(() => {
      const responses = [
        'I understand. Let me help you with that.',
        'That\'s a great question. Based on what you\'ve told me...',
        'I can definitely assist you with that request.',
        'Thank you for sharing that information. Here\'s what I recommend...',
        'I\'ve noted that down. Is there anything else you\'d like to discuss?',
        'Excellent. I\'ll process that for you right away.',
        'I appreciate you bringing this to my attention. Let me explain...',
        'That makes sense. Here\'s what we can do next...'
      ]

      const agentMessage: Message = {
        role: 'agent',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      }

      setMessages(prev => [...prev, agentMessage])
    }, 1000 + Math.random() * 1500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>AI Calling Agent</h1>
          <div className={styles.statusBadge}>
            <span className={`${styles.statusDot} ${styles[callStatus]}`}></span>
            <span className={styles.statusText}>
              {callStatus === 'idle' && 'Ready'}
              {callStatus === 'connecting' && 'Connecting...'}
              {callStatus === 'active' && 'In Call'}
              {callStatus === 'ended' && 'Call Ended'}
            </span>
          </div>
        </div>

        {callStatus === 'active' && (
          <div className={styles.callTimer}>
            <svg className={styles.timerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>{formatDuration(duration)}</span>
          </div>
        )}

        {(callStatus === 'active' || callStatus === 'ended') && (
          <div className={styles.messagesContainer}>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`${styles.message} ${message.role === 'user' ? styles.userMessage : styles.agentMessage}`}
              >
                <div className={styles.messageHeader}>
                  <span className={styles.messageSender}>
                    {message.role === 'user' ? 'You' : 'Agent'}
                  </span>
                  <span className={styles.messageTime}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className={styles.messageContent}>{message.content}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        {callStatus === 'active' && (
          <div className={styles.inputContainer}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className={styles.input}
            />
            <button onClick={sendMessage} className={styles.sendButton}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        )}

        <div className={styles.controls}>
          {callStatus === 'idle' && (
            <button onClick={startCall} className={`${styles.button} ${styles.startButton}`}>
              <svg className={styles.buttonIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              Start Call
            </button>
          )}
          {(callStatus === 'active' || callStatus === 'connecting') && (
            <button onClick={endCall} className={`${styles.button} ${styles.endButton}`}>
              <svg className={styles.buttonIcon} viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              End Call
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
