import assert from "node:assert/strict"
import { test } from "node:test"
import { descendantsOf, rootOf } from "../src/sessions.ts"

test("rootOf: a subagent's top-level conversation, within a bounded chain", async () => {
  const parents: Record<string, string> = { child: "parent", grandchild: "child", a: "b", b: "a" }
  const parentOf = async (id: string) => parents[id]
  assert.equal(await rootOf("grandchild", parentOf), "parent")
  assert.equal(await rootOf("parent", parentOf), "parent")
  assert.equal(await rootOf("unknown", parentOf), "unknown")
  assert.equal(await rootOf("a", parentOf, 3), "b") // a loop ends after `depth` steps
})

test("descendantsOf: every subagent's session below, at any depth within the bound", async () => {
  const children: Record<string, string[]> = { plan: ["task", "check"], task: ["deep"], a: ["b"], b: ["a"] }
  const childrenOf = async (id: string) => (children[id] ?? []).map((child) => ({ id: child }))
  const ids = async (id: string, depth?: number) => (await descendantsOf(id, childrenOf, depth)).map((s) => s.id)
  assert.deepEqual((await ids("plan")).sort(), ["check", "deep", "task"])
  assert.deepEqual(await ids("a", 3), ["b", "a", "b"]) // a loop ends after `depth` levels
})
