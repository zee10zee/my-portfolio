import { useEffect, useRef, useState } from 'react'
import {
  Award,
  Bot,
  BriefcaseBusiness,
  Code2,
  MessageCircle,
  Send,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { getPortfolioAnswer } from '../data/portfolioChat.js'
import { profile } from '../data/profile.js'

const suggestedQuestions = [
  {
    label: 'Projects',
    question: 'What projects are in the portfolio?',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Certificates',
    question: 'Which certificates does Abed have?',
    icon: Award,
  },
  {
    label: 'Skills',
    question: 'What technologies does Abed use?',
    icon: Code2,
  },
  {
    label: 'About Abed',
    question: 'Tell me about Abed',
    icon: UserRound,
  },
]

function MessageText({ text, isAssistant }) {
  if (!isAssistant) {
    return text
  }

  const segments = text.split(
    /((?:https?:\/\/|mailto:|\/certificates\/pdfs\/|\/project-previews\/Abed-Khan-Noori-CV\.pdf)[^\s]+)/g,
  )

  return segments.map((segment, index) => {
    if (
      !segment.startsWith('http://') &&
      !segment.startsWith('https://') &&
      !segment.startsWith('mailto:') &&
      !segment.startsWith('/certificates/pdfs/') &&
      !segment.startsWith('/project-previews/Abed-Khan-Noori-CV.pdf')
    ) {
      return <span key={index}>{segment}</span>
    }

    let url = segment
    while (/[.,!?)]$/.test(url)) {
      url = url.slice(0, -1)
    }

    const trailingText = segment.slice(url.length)
    return (
      <span key={index}>
        <a
          href={url}
          rel={url.startsWith('http') ? 'noreferrer' : undefined}
          target={url.startsWith('http') ? '_blank' : undefined}
        >
          {url}
        </a>
        {trailingText}
      </span>
    )
  })
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const launcherRef = useRef(null)
  const inputRef = useRef(null)
  const messageListRef = useRef(null)
  const messageIdRef = useRef(0)

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsOpen(false)
        launcherRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  useEffect(() => {
    const messageList = messageListRef.current
    if (messageList) {
      messageList.scrollTop = messageList.scrollHeight
    }
  }, [messages, isLoading])

  const closeChat = () => {
    setIsOpen(false)
    launcherRef.current?.focus()
  }

  const createMessageId = (role) => `${role}-${++messageIdRef.current}`

  const sendQuestion = async (question, { appendUserMessage = true } = {}) => {
    const text = question.trim()
    if (!text || isLoading) {
      return
    }

    if (appendUserMessage) {
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: createMessageId('user'), role: 'user', text },
      ])
    }
    setInput('')
    setError('')
    setIsLoading(true)

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 180))
      const answer = getPortfolioAnswer(text)
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: createMessageId('assistant'), role: 'assistant', text: answer },
      ])
    } catch (caughtError) {
      console.error('Unable to answer the portfolio chat question.', caughtError)
      setError('I could not prepare a reply. Please try again.')
      setInput(text)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    void sendQuestion(input)
  }

  return (
    <div className="portfolio-chat">
      <section
        aria-labelledby="portfolio-chat-title"
        aria-modal="false"
        className="portfolio-chat__panel"
        hidden={!isOpen}
        id="portfolio-chat-panel"
        role="dialog"
      >
        <header className="portfolio-chat__header">
          <div className="portfolio-chat__identity">
            <span aria-hidden="true" className="portfolio-chat__avatar">
              <Bot size={19} />
            </span>
            <div>
              <h2 className="portfolio-chat__title" id="portfolio-chat-title">
                {profile.name}
              </h2>
              <p className="portfolio-chat__subtitle">
                Portfolio assistant <span aria-hidden="true">·</span> site-based answers
              </p>
            </div>
          </div>
          <button
            aria-label="Close chat"
            className="portfolio-chat__close"
            onClick={closeChat}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </header>

        <div
          aria-label="Chat messages"
          aria-live="polite"
          className="portfolio-chat__messages"
          ref={messageListRef}
          role="log"
        >
          {messages.length === 0 && !isLoading && (
            <div className="portfolio-chat__welcome">
              <span aria-hidden="true" className="portfolio-chat__welcome-icon">
                <Sparkles size={20} />
              </span>
              <p className="portfolio-chat__eyebrow">A quick introduction</p>
              <h3 className="portfolio-chat__welcome-title">
                What would you like to explore?
              </h3>
              <p className="portfolio-chat__welcome-copy">
                Ask about {profile.name}&apos;s work, skills, or background. Replies
                are based on information published on this portfolio.
              </p>
              <div
                aria-label="Suggested questions"
                className="portfolio-chat__suggestions"
                role="group"
              >
                {suggestedQuestions.map(({ icon: Icon, label, question }) => (
                  <button
                    className="portfolio-chat__suggestion"
                    key={label}
                    onClick={() => void sendQuestion(question)}
                    type="button"
                  >
                    <Icon aria-hidden="true" size={16} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              className={`portfolio-chat__message portfolio-chat__message--${message.role}`}
              key={message.id}
            >
              {message.role === 'assistant' && (
                <span aria-hidden="true" className="portfolio-chat__message-icon">
                  <Bot size={15} />
                </span>
              )}
              <p className="portfolio-chat__bubble">
                <MessageText
                  isAssistant={message.role === 'assistant'}
                  text={message.text}
                />
              </p>
            </div>
          ))}

          {isLoading && (
            <p className="portfolio-chat__loading" role="status">
              <span aria-hidden="true" className="portfolio-chat__spinner" />
              Looking through the portfolio…
            </p>
          )}
        </div>

        {error && (
          <div className="portfolio-chat__error" role="alert">
            <span>{error}</span>
            <button
              className="portfolio-chat__retry"
              onClick={() => void sendQuestion(input, { appendUserMessage: false })}
              type="button"
            >
              Retry
            </button>
          </div>
        )}

        <form className="portfolio-chat__composer" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="portfolio-chat-input">
            Ask about the portfolio
          </label>
          <input
            autoComplete="off"
            className="portfolio-chat__input"
            disabled={isLoading}
            id="portfolio-chat-input"
            maxLength={500}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask a question…"
            ref={inputRef}
            value={input}
          />
          <button
            aria-label="Send message"
            className="portfolio-chat__send"
            disabled={isLoading || !input.trim()}
            type="submit"
          >
            <Send aria-hidden="true" size={17} />
          </button>
        </form>
      </section>

      <button
        aria-controls="portfolio-chat-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close portfolio chat' : 'Open portfolio chat'}
        className="portfolio-chat__launcher"
        onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
        ref={launcherRef}
        type="button"
      >
        {isOpen ? (
          <X aria-hidden="true" size={24} />
        ) : (
          <MessageCircle aria-hidden="true" size={24} />
        )}
      </button>
    </div>
  )
}
