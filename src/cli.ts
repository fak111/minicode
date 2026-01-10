#!/usr/bin/env bun
import readline from "readline/promises"
import pc from "picocolors"
import { loadConfig } from "./config.js"
import { NanoSession } from "./session.js"

async function main() {
  let config
  try {
    config = loadConfig()
  } catch (error) {
    if (error instanceof Error) {
      console.error(pc.red(`❌ ${error.message}`))
    }
    process.exit(1)
  }

  console.log(pc.cyan(`
╔══════════════════════════════════════╗
║     MiniCode CLI Agent v1.0.0        ║
║  按 Ctrl+C 或输入 exit 退出           ║
╚══════════════════════════════════════╝
  `))

  const session = new NanoSession(config.apiKey, config.baseURL, config.model, config.workdir)

  const args = process.argv.slice(2).join(" ")
  if (args) {
    console.log(pc.cyan(`➜ User: ${args}`))
    await session.chat(args, (chunk) => {
      process.stdout.write(pc.yellow(chunk))
    })
    console.log("\n")
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })

  while (true) {
    const input = await rl.question(pc.cyan("➜ ")).catch(() => null)
    if (!input || input.toLowerCase() === "exit") {
      if (input) {
        console.log(pc.gray("再见！👋"))
      }
      break
    }
    if (!input.trim()) continue

    console.log(pc.cyan(`➜ User: ${input}`))
    await session.chat(input, (chunk) => {
      process.stdout.write(pc.yellow(chunk))
    })
    console.log("\n")
  }

  rl.close()
}

main().catch((error) => {
  if (error instanceof Error) {
    console.error(pc.red(`❌ ${error.message}`))
  }
  process.exit(1)
})
