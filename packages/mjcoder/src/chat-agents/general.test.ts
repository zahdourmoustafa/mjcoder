import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AgentSessionOptions } from "../core/agent-session.js";
import { createGeneralChatAgent, GENERAL_CHAT_SYSTEM_PROMPT } from "./general.js";
import { chatAgentSessionsDir } from "./shared.js";

function optionsOf(agent: unknown): AgentSessionOptions {
  return (agent as { opts: AgentSessionOptions }).opts;
}

describe("General chat agent", () => {
  it("uses an isolated session namespace outside MJ Coder history", () => {
    // path.resolve on BOTH sides: the production code resolves its input, and
    // on Windows that attaches the current drive ("\\tmp\\mj" -> "D:\\tmp\\mj").
    // A hardcoded POSIX literal can never match that.
    const coderSessions = path.resolve("/tmp", "mj", "sessions");
    expect(chatAgentSessionsDir(coderSessions, "general")).toBe(
      path.resolve("/tmp", "mj", "chat-sessions", "general"),
    );
  });

  it("keeps caching and compaction on the shared spine while disabling coder behavior", () => {
    const agent = createGeneralChatAgent({
      provider: "anthropic",
      model: "claude-test",
      cwd: "/tmp/workspace",
      sessionsDir: "/tmp/mj/sessions",
    });
    const options = optionsOf(agent);

    expect(options.systemPrompt).toContain(GENERAL_CHAT_SYSTEM_PROMPT);
    expect(options.systemPrompt).toContain("Durable memory curation:");
    expect(options.systemPrompt).toContain("Jiwa curation:");
    expect(options.systemPrompt).toContain(
      "Put facts about the user or their world in durable memory",
    );
    expect(options.systemPrompt).toContain("- Active agent: general");
    expect(options.systemPrompt).toContain("- Workspace root: /tmp/workspace");
    expect(options.systemPrompt).toContain(
      `New skills go in ${path.join("/tmp/workspace", ".mj", "skills")} as <name>/SKILL.md`,
    );
    expect(options.systemPrompt).toContain("MJ Coder and MJ Motion cannot");
    expect(options.promptCacheKeyPrefix).toBe("mjchat:general");
    expect(options.sessionRootDir).toBe(path.resolve("/tmp/mj/chat-sessions/general"));
    expect(options.coderSlashCommands).toBe(false);
    expect(options.selfCorrectionHooks).toBe(false);
    expect(options.projectCustomization).toBe(false);
    expect(options.globalSubagents).toBe(true);
    expect(options.loadExtensions).toBe(false);
    expect(options.orchestrationPrompt).toBe(false);
    // No transient flag or compaction override: normal persistence, prompt caching,
    // dynamic model context, and AgentSession auto-compaction remain active.
    expect(options.transient).toBeUndefined();
  });

  it("refuses to resume a MJ Coder session outside the General namespace", () => {
    const agent = createGeneralChatAgent({
      provider: "anthropic",
      model: "claude-test",
      cwd: "/tmp/workspace",
      sessionsDir: "/tmp/mj/sessions",
      sessionId: "/tmp/mj/sessions/project/coder-session.jsonl",
    });
    expect(optionsOf(agent).sessionId).toBeUndefined();
  });
});
