import { describe, expect, it } from "vitest";
import { normalizePromptCacheKey } from "./prompt-cache-key.js";

describe("normalizePromptCacheKey", () => {
  it("leaves valid cache keys unchanged", () => {
    expect(normalizePromptCacheKey("mjcoder:short-session-id")).toBe("mjcoder:short-session-id");
  });

  it("clamps long cache keys to OpenAI's 64 character limit", () => {
    const longKey = `mjcoder-worker:linktree-harmony:${"a".repeat(36)}`;
    const normalized = normalizePromptCacheKey(longKey);

    expect(longKey.length).toBeGreaterThan(64);
    expect(normalized.length).toBeLessThanOrEqual(64);
    expect(normalized).toMatch(/^mjcoder-worker:linktree-harmony:.*:[0-9a-f]{8}$/);
  });

  it("keeps different long keys distinct", () => {
    const first = normalizePromptCacheKey(`mjcoder-worker:linktree-harmony:${"a".repeat(36)}`);
    const second = normalizePromptCacheKey(`mjcoder-worker:linktree-harmony:${"b".repeat(36)}`);

    expect(first).not.toBe(second);
  });
});
