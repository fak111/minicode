import fs from "fs/promises"
import { exec } from "child_process"
import { promisify } from "util"
import pc from "picocolors"
import type { ToolCall } from "./config.js"

const execAsync = promisify(exec)

export const TOOLS = [
  {
    type: "function",
    function: {
      name: "bash",
      description: "Execute a shell command in the current working directory",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The command to execute"
          },
          description: {
            type: "string",
            description: "Brief description of what this command does in 5-10 words"
          }
        },
        required: ["command", "description"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "read_file",
      description: "Read the contents of a file",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "The file path to read"
          },
          description: {
            type: "string",
            description: "Brief description of why you're reading this file"
          }
        },
        required: ["path", "description"]
      }
    }
  }
] as const

export async function runTool(
  name: string,
  args: Record<string, unknown>,
  workdir: string
): Promise<string> {
  console.log(pc.cyan("⚡ ACT"))
  console.log(pc.green("🛠"), pc.gray(`${name}(${JSON.stringify(args)})`))

  try {
    if (name === "bash") {
      const command = args.command as string
      if (!command) {
        return "Error: bash tool requires a 'command' parameter"
      }
      try {
        const { stdout, stderr } = await execAsync(command, {
          cwd: workdir,
          maxBuffer: 10 * 1024 * 1024
        })
        const output = stdout || stderr || "(empty output)"
        return formatToolOutput(output)
      } catch (error) {
        if (error instanceof Error) {
          return `Error: ${error.message}`
        }
        return "Error: unknown error occurred"
      }
    }

    if (name === "read_file") {
      const path = args.path as string
      const content = await fs.readFile(path, "utf-8")
      return formatToolOutput(content)
    }

    return `Error: unknown tool "${name}"`
  } catch (error) {
    if (error instanceof Error) {
      return `Error: ${error.message}`
    }
    return "Error: unknown error occurred"
  }
}

const OUTPUT_TRUNCATE_LENGTH = 32000

function formatToolOutput(output: string): string {
  const trimmed = output.replace(/\n$/, "")

  if (trimmed.length > OUTPUT_TRUNCATE_LENGTH) {
    const truncated = trimmed.slice(0, OUTPUT_TRUNCATE_LENGTH)
    return `${truncated}\n...(output truncated, ${trimmed.length - OUTPUT_TRUNCATE_LENGTH} more characters)`
  }

  return trimmed
}

export function parseToolArguments(toolCall: ToolCall): Record<string, unknown> {
  try {
    return JSON.parse(toolCall.function.arguments)
  } catch {
    return {}
  }
}
