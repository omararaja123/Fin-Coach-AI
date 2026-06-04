"use client"

import { useEffect, useRef, useState } from "react"
import { Sparkles, RefreshCw } from "lucide-react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserProfile, FinancialHealthScore } from "@/lib/types"

export function AIInsight({ profile, score }: { profile: UserProfile; score: FinancialHealthScore }) {
  const [narrative, setNarrative] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  async function generate() {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setLoading(true)
    setDone(false)
    setNarrative("")

    try {
      const res = await fetch("/api/narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, score }),
        signal: abortRef.current.signal,
      })
      if (!res.ok) throw new Error("api-error")

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let text = ""

      while (true) {
        const { done: streamDone, value } = await reader.read()
        if (streamDone) break
        text += decoder.decode(value, { stream: true })
        setNarrative(text)
      }
      setDone(true)
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return
      setNarrative("Could not load AI insight — check your ANTHROPIC_API_KEY in .env.local.")
      setDone(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    generate()
    return () => abortRef.current?.abort()
  }, [])

  // Split "Next focus:" onto its own line for visual emphasis
  const parts = narrative.split(/Next focus:/i)
  const summary = parts[0]?.trim() ?? ""
  const nextFocus = parts[1]?.trim() ?? ""

  return (
    <Card className="border-[#4f9dff]/20 bg-gradient-to-br from-[#0d1a2e] to-[#1a1f2e]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles size={16} className="text-[#4f9dff]" />
            AI Snapshot
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={generate} disabled={loading}>
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </Button>
        </div>
      </CardHeader>

      <div className="min-h-[56px]">
        {/* Skeleton while waiting for first chunk */}
        {loading && !narrative && (
          <div className="space-y-2.5">
            <div className="h-3.5 bg-[#2a3050] rounded-full animate-pulse w-full" />
            <div className="h-3.5 bg-[#2a3050] rounded-full animate-pulse w-5/6" />
            <div className="h-3.5 bg-[#2a3050] rounded-full animate-pulse w-2/5 mt-4" />
          </div>
        )}

        {/* Streaming / final text */}
        {narrative && (
          <div className="space-y-3">
            <p className="text-sm text-[#c0cce8] leading-relaxed">
              {summary}
              {loading && !nextFocus && (
                <span className="inline-block w-1 h-3.5 bg-[#4f9dff] ml-0.5 align-middle animate-pulse rounded-sm" />
              )}
            </p>

            {(nextFocus || (loading && parts.length > 1)) && (
              <div className="flex items-start gap-2 pt-1 border-t border-[#2a3050]">
                <span className="text-[10px] font-bold text-[#4f9dff] uppercase tracking-widest mt-0.5 shrink-0">
                  Next focus
                </span>
                <p className="text-sm text-[#f0f4ff] font-medium leading-relaxed">
                  {nextFocus}
                  {loading && parts.length > 1 && (
                    <span className="inline-block w-1 h-3.5 bg-[#4f9dff] ml-0.5 align-middle animate-pulse rounded-sm" />
                  )}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
