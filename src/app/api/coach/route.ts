import Anthropic from "@anthropic-ai/sdk"
import { NextRequest } from "next/server"
import { buildSystemPrompt, buildCoachContext } from "@/lib/prompts"
import { UserProfile, FinancialHealthScore } from "@/lib/types"

const client = new Anthropic()

export interface Message {
  role: "user" | "assistant"
  content: string
}

export async function POST(req: NextRequest) {
  try {
    const {
      messages,
      profile,
      score,
    }: { messages: Message[]; profile: UserProfile; score: FinancialHealthScore } = await req.json()

    if (!messages || messages.length === 0) {
      return new Response("No messages provided", { status: 400 })
    }

    const systemWithContext = buildSystemPrompt() + "\n\n" + buildCoachContext(profile, score)

    const stream = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemWithContext,
      messages,
      stream: true,
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        controller.close()
      },
    })

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
  } catch (err) {
    console.error("Coach API error:", err)
    return new Response("Failed to get coach response", { status: 500 })
  }
}
