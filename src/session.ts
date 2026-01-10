import OpenAI from "openai"
import pc from "picocolors"
import {
  createOpenAIClient,
  getSystemPrompt,
  type Message,
  type ToolCall
} from "./config.js"
import { TOOLS, runTool, parseToolArguments } from "./tools.js"

export class NanoSession {
  private client: OpenAI
  private history: Message[] = []
  private workdir: string
  private model: string

  constructor(apiKey: string, baseURL: string, model: string, workdir: string) {
    this.client = createOpenAIClient(apiKey, baseURL)
    this.workdir = workdir
    this.model = model
    this.history = [{ role: "system", content: getSystemPrompt() }]
  }

  async chat(userInput: string, onChunk?: (chunk: string) => void): Promise<void> {
    this.history.push({ role: "user", content: userInput })

    while (true) {
      console.log(pc.gray("🤖 Thinking..."))

      const stream = await this.client.chat.completions.create({
        model: this.model,
        messages: this.history as OpenAI.Chat.ChatCompletionMessageParam[],
        tools: TOOLS as unknown as OpenAI.Chat.ChatCompletionTool[],
        tool_choice: "auto",
        stream: true
      })

      let fullContent = ""
      let hasToolCalls = false
      const toolCallsMap = new Map<string, ToolCall>()

      // 处理流式响应
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta

        if (delta?.content) {
          fullContent += delta.content
          if (onChunk) {
            onChunk(delta.content)//real time output
          }
        }

        if (delta?.tool_calls) {
          hasToolCalls = true
          for (const tc of delta.tool_calls) {
            if (tc.id) {
              // New tool call chunk with id
              const existing = toolCallsMap.get(tc.id)
              if (existing) {
                // Append arguments to existing call
                if (tc.function?.arguments) {
                  existing.function.arguments += tc.function.arguments
                }
              } else {
                // Create new entry
                toolCallsMap.set(tc.id, {
                  id: tc.id,
                  type: "function",
                  function: {
                    name: tc.function?.name || "",
                    arguments: tc.function?.arguments || ""
                  }
                })
              }
            } else if (tc.function?.arguments) {
              // Arguments chunk without id - append to the most recently created tool call
              // This handles DeepSeek's streaming behavior where arguments come in multiple chunks
              const entries = Array.from(toolCallsMap.values())
              if (entries.length > 0) {
                const lastEntry = entries[entries.length - 1]
                lastEntry.function.arguments += tc.function.arguments
              }
            }
          }
        }
      }

      const message: Message = {
        role: "assistant",
        content: fullContent || null,
        tool_calls: hasToolCalls ? Array.from(toolCallsMap.values()) : undefined
      }

      this.history.push(message)

      if (hasToolCalls && message.tool_calls) {
        console.log("")

        for (const toolCall of message.tool_calls) {
          const args = parseToolArguments(toolCall)
          const result = await runTool(
            toolCall.function.name,
            args,
            this.workdir
          )
          console.log(pc.blue("👁 OBSERVE"))
          console.log(pc.gray(result))
          console.log("")

          this.history.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: result
          })
        }

        console.log(pc.magenta("🔄 REPEAT"))
        continue
      }

      break
    }
  }

  getHistory(): Message[] {
    return this.history
  }

  clearHistory(): void {
    this.history = [{ role: "system", content: getSystemPrompt() }]
  }
}
