import { OpenAI } from "openai"

export interface Config {
  apiKey: string
  baseURL: string
  model: string
  workdir: string
}

function getConfigFromEnv(): Partial<Config> {
  return {
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || "https://api.deepseek.com",
    model: process.env.OPENAI_MODEL || "deepseek-chat",
    workdir: process.env.WORKDIR || process.cwd()
  }
}

export function validateConfig(config: Partial<Config>): config is Config {
  if (!config.apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is required")
  }
  return true
}

export function loadConfig(): Config {
  const config = getConfigFromEnv()
  validateConfig(config)
  return config as Config
}

export const SYSTEM_PROMPT = `你是 MiniCode，一个轻量级的 CLI Agent。

当前工作目录：{workdir}

## 工具使用规则

当你需要执行命令或读取文件时，必须使用 tool_calls 格式调用工具，而不是在文本中描述。

### bash 工具
用于执行 Shell 命令。调用时必须提供：
- command: 完整的命令字符串（必填）
- description: 简洁说明（必填）

示例：
{"command": "ls -la", "description": "列出文件"}

### read_file 工具
用于读取文件内容。调用时必须提供：
- path: 文件路径（必填）
- description: 简洁说明（必填）

示例：
{"path": "package.json", "description": "查看项目配置"}

## 工作流程
1. 直接调用工具获取信息，不要在回复中描述你要做什么
2. 基于工具返回的结果回答用户问题
3. 保持回答简洁、直接

## 重要
- 所有命令都必须在工作目录下执行
- 使用完整路径避免混淆
- 遇到错误时，修复后重试`

export function getSystemPrompt(): string {
  return SYSTEM_PROMPT.replace("{workdir}", process.cwd())
}

export type Role = "system" | "user" | "assistant" | "tool"

export interface Message {
  role: Role
  content: string | null
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

export interface ToolCall {
  id: string
  type: "function"
  function: {
    name: string
    arguments: string
  }
}

export function createOpenAIClient(apiKey: string, baseURL: string): OpenAI {
  return new OpenAI({ apiKey, baseURL })
}
