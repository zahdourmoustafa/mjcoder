import OpenAI from "openai";
import { describe, expect, it } from "vitest";
import { toError } from "./openai.js";

// Featherless queues a streamed request behind 200 keep-alives, then reports a
// full model as an in-stream error event, which the SDK raises with no status.
describe("toError: Featherless capacity error inside a 200 stream", () => {
  const body = {
    message: "org/model is temporarily at capacity. Retry in a few seconds.",
    type: "rate_limit_error",
    code: "capacity_exhausted",
    retry_after: 2,
  };

  it("is marked as a retriable 429 with the server's retry delay", () => {
    const before = Math.floor(Date.now() / 1000);
    const err = toError(
      new OpenAI.APIError(undefined, body, undefined, new Headers()),
      "featherless",
    );
    expect(err.statusCode).toBe(429);
    expect(err.message).toContain("temporarily at capacity");
    expect(err.resetsAt).toBeGreaterThanOrEqual(before + 2);
    expect(err.resetsAt).toBeLessThanOrEqual(before + 3);
  });

  it("keeps a real HTTP status when there is one", () => {
    const err = toError(new OpenAI.APIError(503, body, undefined, new Headers()), "featherless");
    expect(err.statusCode).toBe(503);
  });

  it("still treats quota exhaustion as a hard stop", () => {
    const quota = { message: "You exceeded your current quota", type: "insufficient_quota" };
    const err = toError(new OpenAI.APIError(undefined, quota, undefined, new Headers()), "openai");
    expect(err.message).toMatch(/usage limit reached/i);
  });
});
