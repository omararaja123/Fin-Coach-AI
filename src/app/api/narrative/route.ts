import Anthropic from "@anthropic-ai/sdk"
import { NextRequest } from "next/server"
import { buildSystemPrompt, buildNarrativePrompt } from "@/lib/prompts"
import { UserProfile, FinancialHealthScore } from "@/lib/types"

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { profile, score }: { profile: UserProfile; score: FinancialHealthScore } = await req.json()

    const stream = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: buildSystemPrompt(),
      messages: [{ role: "user", content: buildNarrativePrompt(profile, score) }],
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
    console.error("Narrative API error:", err)
    return new Response("Failed to generate narrative", { status: 500 })
  }
}
