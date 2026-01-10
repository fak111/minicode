# MiniCode

中文 | [English](README.md)

一个轻量级的 CLI Agent 实现，适合学习 Agent 开发的教学项目。

## 特性

- 🤖 **智能对话** - 基于 LLM 的对话能力（支持多种模型）
- 🔧 **工具调用** - 支持 bash 命令执行和文件读取
- 📺 **流式输出** - 实时显示思考过程
- 🎨 **彩色终端** - 用户友好的界面设计
- 📚 **教学友好** - 代码简洁，结构清晰，约 300 行

## 安装

### 一键安装

**Linux / macOS:**

```bash
curl -fsSL https://raw.githubusercontent.com/fak111/minicode/main/install.sh | bash
```

**Windows (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/fak111/minicode/main/install.ps1 | iex
```

安装完成后：

**Linux / macOS:**

1. 设置 API Key：
   ```bash
   export OPENAI_API_KEY="your-api-key-here"
   ```

2. 将 `~/.local/bin` 添加到 PATH（如果还没有添加）：
   ```bash
   export PATH="$HOME/.local/bin:$PATH"
   # 将这一行添加到 ~/.bashrc 或 ~/.zshrc 以持久化
   ```

3. 运行 MiniCode：
   ```bash
   minicode
   ```

**Windows:**

1. 将 `%USERPROFILE%\AppData\Local\bin` 添加到系统 PATH 环境变量
2. 设置 API Key：
   ```powershell
   $env:OPENAI_API_KEY="your-api-key-here"
   ```
3. 重新打开终端，然后运行：
   ```powershell
   minicode
   ```

安装脚本会自动：
- 检查并安装 Bun（如果未安装）
- 克隆仓库到 `~/.minicode` (Linux/macOS) 或 `%USERPROFILE%\.minicode` (Windows)
- 安装依赖
- 创建全局 `minicode` 命令

## 快速开始

### 1. 安装依赖

```bash
cd minicode
bun install
```

### 2. 配置 API Key

```bash
cp .env.example .env
# 编辑 .env 文件，填入你的 API Key
```

或直接设置环境变量：

```bash
export OPENAI_API_KEY="your_api_key_here"
```

### 3. 运行

**One-shot 模式（单次执行）：**

```bash
bun run dev "read package.json"
bun run dev "List files and tell me about the project"
```

**REPL 模式（交互式对话）：**

```bash
bun run dev
```

然后输入你的问题：

```
➜ ls
➜ read package.json
➜ 这个项目是做什么的？
➜ exit
```

## 项目结构

```
minicode/
├── package.json         # 项目配置
├── tsconfig.json        # TypeScript 配置
├── .env.example         # 环境变量示例
├── README.md            # 英文文档
├── README.zh.md         # 中文文档
└── src/
    ├── config.ts        # 配置管理
    ├── tools.ts         # 工具定义
    ├── session.ts       # 会话管理 + ReAct 循环
    └── cli.ts           # CLI 入口
```

## 代码架构

```
cli.ts → NanoSession.chat() → OpenAI API (流式)
         ↓
       工具调用 → runTool() → bash / read_file
         ↓
       结果 → 返回给 LLM 继续思考
```

### 核心文件说明

| 文件       | 行数 | 职责                              |
| ---------- | ---- | --------------------------------- |
| config.ts  | ~60  | 配置加载、类型定义、System Prompt |
| tools.ts   | ~70  | 工具定义、工具执行、输出截断      |
| session.ts | ~80  | ReAct 循环、流式输出处理          |
| cli.ts     | ~55  | REPL 循环、用户交互               |

## 工作原理

MiniCode 使用 **ReAct 模式**（Reasoning + Acting）：

1. **Think**: 用户输入 → LLM 分析
2. **Act**: LLM 决定调用工具 → 执行工具
3. **Observe**: 工具结果 → 返回给 LLM
4. **Repeat**: LLM 基于结果继续思考或回答

## 教学要点

这个项目展示了：

1. **环境变量配置** - `config.ts` 中从 `process.env` 读取
2. **工具定义** - `tools.ts` 中的 JSON Schema 定义
3. **ReAct 循环** - `session.ts` 中的 while 循环
4. **流式输出** - `session.ts` 中的 `for await...of` 遍历
5. **REPL 实现** - `cli.ts` 中的 `readline/promises`

## 扩展建议

添加新工具的步骤：

1. 在 `tools.ts` 的 `TOOLS` 数组中添加定义
2. 在 `runTool()` 函数中添加执行逻辑
3. 在 `config.ts` 的 `SYSTEM_PROMPT` 中说明新工具

## 环境变量

| 变量                | 必填 | 默认值                       | 说明             |
| ------------------- | ---- | ---------------------------- | ---------------- |
| `OPENAI_API_KEY`  | 是   | -                            | API Key          |
| `OPENAI_BASE_URL` | 否   | `https://api.deepseek.com` | API 基础 URL     |
| `OPENAI_MODEL`    | 否   | `deepseek-chat`            | 模型名称         |
| `WORKDIR`         | 否   | 当前目录                     | 工作目录         |

## 支持的模型

MiniCode 支持任何兼容 OpenAI API 的模型，例如：

- `deepseek-chat` - DeepSeek 对话模型（默认）
- `deepseek-coder` - DeepSeek 代码模型
- `gpt-4-turbo` - OpenAI GPT-4 Turbo
- `gpt-3.5-turbo` - OpenAI GPT-3.5 Turbo
- `qwen-turbo` - 通义千问模型
- 其他兼容 OpenAI API 的模型

**使用示例：**
```bash
# 使用 GPT-4 Turbo
export OPENAI_MODEL="gpt-4-turbo"
export OPENAI_BASE_URL="https://api.openai.com/v1"

# 使用 DeepSeek Coder
export OPENAI_MODEL="deepseek-coder"
export OPENAI_BASE_URL="https://api.deepseek.com"

# 使用通义千问
export OPENAI_MODEL="qwen-turbo"
export OPENAI_BASE_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
```

## 依赖

- [Bun](https://bun.sh) - 运行时
- [OpenAI SDK](https://github.com/openai/openai-node) - LLM 接口
- [picocolors](https://github.com/alexeyraspopov/picocolors) - 彩色输出

## 致谢

本项目的灵感部分来源于开源 AI Coding Agent 项目 [OpenCode](https://github.com/anomalyco/opencode)。

## License

MIT
