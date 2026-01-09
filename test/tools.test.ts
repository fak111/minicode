import { describe, expect, test } from "bun:test"
import { runTool, parseToolArguments } from "../src/tools.js"

describe("tools.runTool", () => {
  const workdir = "your_project_directory"

  describe("bash tool", () => {
    test("executes valid command successfully", async () => {
      const result = await runTool("bash", { command: "echo 'hello'", description: "Test echo" }, workdir)
      expect(result).toContain("hello")
    })

    test("returns error when command parameter is missing", async () => {
      const result = await runTool("bash", {}, workdir)
      expect(result).toBe("Error: bash tool requires a 'command' parameter")
    })

    test("returns error when command parameter is empty string", async () => {
      const result = await runTool("bash", { command: "", description: "Empty command" }, workdir)
      expect(result).toBe("Error: bash tool requires a 'command' parameter")
    })

    test("returns error when command parameter is undefined", async () => {
      const result = await runTool("bash", { command: undefined, description: "Undefined command" }, workdir)
      expect(result).toBe("Error: bash tool requires a 'command' parameter")
    })

    test("returns error for invalid command", async () => {
      const result = await runTool("bash", { command: "nonexistent_command_12345", description: "Invalid command" }, workdir)
      expect(result).toContain("Error:")
    })

    test("executes ls command", async () => {
      const result = await runTool("bash", { command: "ls -la", description: "List files" }, workdir)
      expect(result).toContain("package.json")
    })

    test("executes pwd command", async () => {
      const result = await runTool("bash", { command: "pwd", description: "Print working directory" }, workdir)
      expect(result).toContain("minicode")
    })
  })

  describe("read_file tool", () => {
    test("reads file successfully", async () => {
      const result = await runTool("read_file", { path: "/Users/zhangbeibei/code/github/minicode/minicode/package.json", description: "Read package.json" }, workdir)
      expect(result).toContain("minicode")
    })

    test("returns error when path parameter is missing", async () => {
      const result = await runTool("read_file", { description: "No path" }, workdir)
      expect(result).toContain("Error:")
    })

    test("returns error for nonexistent file", async () => {
      const result = await runTool("read_file", { path: "/nonexistent/file.json", description: "Non-existent file" }, workdir)
      expect(result).toContain("Error:")
    })
  })

  describe("unknown tool", () => {
    test("returns error for unknown tool", async () => {
      const result = await runTool("unknown", { foo: "bar" }, workdir)
      expect(result).toBe('Error: unknown tool "unknown"')
    })
  })
})

describe("tools.parseToolArguments", () => {
  test("parses valid JSON arguments", () => {
    const result = parseToolArguments({
      id: "test",
      type: "function",
      function: { name: "bash", arguments: '{"command": "ls"}' }
    })
    expect(result).toEqual({ command: "ls" })
  })

  test("returns empty object for invalid JSON", () => {
    const result = parseToolArguments({
      id: "test",
      type: "function",
      function: { name: "bash", arguments: "invalid json" }
    })
    expect(result).toEqual({})
  })

  test("returns empty object for empty arguments", () => {
    const result = parseToolArguments({
      id: "test",
      type: "function",
      function: { name: "bash", arguments: "" }
    })
    expect(result).toEqual({})
  })
})
