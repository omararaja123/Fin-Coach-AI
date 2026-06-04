"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Bot, User, Sparkles } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UserProfile, FinancialHealthScore } from "@/lib/types"

interface Message {
  role: "user" | "assistant"
  content: string
  streaming?: boolean
}

const SUGGESTED_QUESTIONS = [
  "Am I on track to retire early?",
  "Should I focus on paying off debt or investing?",
  "Is my VGT concentration a problem?",
  "How does a Backdoor Roth IRA work?",
  "What is the 4% withdrawal rule?",
  "How much should I keep in cash?",
]

function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => (
          <h1 className="text-base font-bold text-[#f0f4ff] mt-3 mb-1.5 first:mt-0">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-sm font-bold text-[#f0f4ff] mt-3 mb-1.5 first:mt-0">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-sm font-semibold text-[#c0cce8] mt-2 mb-1 first:mt-0">{children}</h3>
        ),
        p: ({ children }) => (
          <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-[#f0f4ff]">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="italic text-[#c0cce8]">{children}</em>
        ),
        ul: ({ children }) => (
          <ul className="my-2 space-y-1 pl-1">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="my-2 space-y-1 pl-1 list-none">{children}</ol>
        ),
        li: ({ children, ...props }) => {
          const isOrdered = (props as { ordered?: boolean }).ordered
          return (
            <li className="flex gap-2 items-start">
              <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#4f9dff]" />
              <span className="flex-1">{children}</span>
            </li>
          )
        },
        code: ({ children, className }) => {
          const isBlock = className?.includes("language-")
          return isBlock ? (
            <code className="block bg-[#0f1117] border border-[#2a3050] rounded-lg px-3 py-2 my-2 text-xs text-[#00d4aa] font-mono overflow-x-auto whitespace-pre">
              {children}
            </code>
          ) : (
            <code className="bg-[#0f1117] border border-[#2a3050] rounded px-1.5 py-0.5 text-xs text-[#00d4aa] font-mono">
              {children}
            </code>
          )
        },
        pre: ({ children }) => <>{children}</>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-[#4f9dff] pl-3 my-2 text-[#8b9bb8] italic">
            {children}
          </blockquote>
        ),
        hr: () => <hr className="border-[#2a3050] my-3" />,
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer"
            className="text-[#4f9dff] underline underline-offset-2 hover:text-[#7ab8ff]">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  )
}

interface AICoachProps {
  profile: UserProfile
  score: FinancialHealthScore
}

export function AICoach({ profile, score }: AICoachProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi! I'm FinCoach AI — your financial literacy assistant. I've reviewed your financial profile and I'm here to help you understand your numbers, explore financial concepts, and think through your options.\n\nI'm an educational tool, not a licensed advisor, so I won't make specific investment recommendations — but I can help you understand the concepts and frameworks to make better-informed decisions yourself.\n\nWhat would you like to explore?`,
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setInput("")

    const userMessage: Message = { role: "user", content: text }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setLoading(true)

    const assistantIndex = updatedMessages.length
    setMessages((prev) => [...prev, { role: "assistant", content: "", streaming: true }])

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
          profile,
          score,
        }),
      })

      if (!res.ok) throw new Error("API error")

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let accumulated = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setMessages((prev) =>
          prev.map((m, i) =>
            i === assistantIndex ? { ...m, content: accumulated, streaming: !done } : m
          )
        )
      }

      setMessages((prev) =>
        prev.map((m, i) =>
          i === assistantIndex ? { ...m, content: accumulated, streaming: false } : m
        )
      )
    } catch {
      setMessages((prev) =>
        prev.map((m, i) =>
          i === assistantIndex
            ? { ...m, content: "I'm having trouble connecting right now. Please check your API key and try again.", streaming: false }
            : m
        )
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-2xl border border-[#2a3050] bg-[#0f1117] mb-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === "assistant" ? "bg-gradient-to-br from-[#4f9dff] to-[#9b6dff]" : "bg-[#2a3050]"
              }`}>
                {msg.role === "assistant" ? <Bot size={14} className="text-white" /> : <User size={14} className="text-[#8b9bb8]" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#4f9dff] text-white rounded-tr-none"
                  : "bg-[#1a1f2e] border border-[#2a3050] text-[#e0e8ff] rounded-tl-none"
              }`}>
                {msg.role === "user" ? (
                  <p>{msg.content}</p>
                ) : (
                  <MarkdownMessage content={msg.content} />
                )}
                {msg.streaming && (
                  <span className="inline-block w-1.5 h-4 bg-[#4f9dff] ml-1 animate-pulse rounded-sm" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions */}
      {messages.length <= 1 && (
        <div className="mb-3">
          <p className="text-xs text-[#8b9bb8] mb-2 flex items-center gap-1">
            <Sparkles size={11} /> Try asking:
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-[#2a3050] text-[#8b9bb8] hover:border-[#4f9dff] hover:text-[#4f9dff] transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
          placeholder="Ask about your finances, investment concepts, retirement..."
          disabled={loading}
          className="flex-1"
        />
        <Button onClick={() => sendMessage(input)} disabled={loading || !input.trim()} className="px-4">
          <Send size={16} />
        </Button>
      </div>
      <p className="text-xs text-[#4a5568] mt-2 text-center">
        Educational tool only. Not financial advice. Consult a licensed advisor for personalized guidance.
      </p>
    </div>
  )
}
