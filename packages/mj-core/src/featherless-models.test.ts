import { describe, expect, it } from "vitest";
import {
  featherlessModelInfo,
  lookupFeatherlessModel,
  normalizeFeatherlessModelId,
} from "./featherless-models.js";

const ROW = {
  id: "huihui-ai/Huihui-Qwen3.8-27B-abliterated",
  context_length: 32768,
  max_completion_tokens: 32768,
  features: { tool_use: true, image_input: true },
};

function fakeFetch(status: number, body: unknown): typeof fetch {
  return (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
}

describe("normalizeFeatherlessModelId", () => {
  it("accepts bare ids and model page URLs", () => {
    expect(normalizeFeatherlessModelId("  Qwen/Qwen3-8B ")).toBe("Qwen/Qwen3-8B");
    expect(normalizeFeatherlessModelId("https://featherless.ai/models/Qwen/Qwen3-8B")).toBe(
      "Qwen/Qwen3-8B",
    );
    expect(normalizeFeatherlessModelId("https://huggingface.co/Qwen/Qwen3-8B/tree/main?x=1")).toBe(
      "Qwen/Qwen3-8B",
    );
  });

  it("rejects text that isn't an org/name id", () => {
    expect(normalizeFeatherlessModelId("")).toBeUndefined();
    expect(normalizeFeatherlessModelId("just-a-name")).toBeUndefined();
    expect(normalizeFeatherlessModelId("a b/c")).toBeUndefined();
  });
});

describe("featherlessModelInfo", () => {
  it("maps the API row and keeps room for the prompt", () => {
    expect(featherlessModelInfo(ROW)).toMatchObject({
      id: ROW.id,
      provider: "featherless",
      contextWindow: 32768,
      maxOutputTokens: 4096,
      supportsImages: true,
    });
  });

  it("rejects malformed rows", () => {
    expect(featherlessModelInfo({ id: "nope" })).toBeUndefined();
    expect(featherlessModelInfo(null)).toBeUndefined();
  });
});

describe("lookupFeatherlessModel", () => {
  it("reports a served model with its tool flag", async () => {
    const r = await lookupFeatherlessModel(ROW.id, { fetch: fakeFetch(200, ROW) });
    expect(r).toMatchObject({ status: "found", toolUse: true, model: { id: ROW.id } });
  });

  it("reports an unknown model", async () => {
    const r = await lookupFeatherlessModel("x/y", {
      fetch: fakeFetch(404, { error: { code: "model_not_found" } }),
    });
    expect(r).toEqual({ status: "not-found", id: "x/y" });
  });

  it("does not call a blocked 404 an unknown model", async () => {
    const r = await lookupFeatherlessModel("x/y", { fetch: fakeFetch(404, "Gone.") });
    expect(r.status).toBe("error");
  });

  it("always sends a User-Agent", async () => {
    let ua: string | undefined;
    const spy = (async (_url: string, init?: RequestInit) => {
      ua = (init?.headers as Record<string, string>)["User-Agent"];
      return new Response(JSON.stringify(ROW), { status: 200 });
    }) as typeof fetch;
    await lookupFeatherlessModel(ROW.id, { fetch: spy });
    expect(ua).toBe("mjcoder");
  });

  it("never throws on network failure", async () => {
    const failing = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    const r = await lookupFeatherlessModel("x/y", { fetch: failing });
    expect(r.status).toBe("error");
  });

  it("checks the id shape before calling Featherless", async () => {
    const r = await lookupFeatherlessModel("nope", { fetch: fakeFetch(500, {}) });
    expect(r.status).toBe("invalid");
  });
});
