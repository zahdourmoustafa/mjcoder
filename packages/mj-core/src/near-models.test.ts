import { describe, expect, it } from "vitest";
import { lookupNearModel, nearModelInfo, normalizeNearModelId } from "./near-models.js";

const QWEN = {
  id: "Qwen/Qwen3.8-27B",
  name: "Qwen 3.8 27B",
  context_length: 262_144,
  max_output_length: 65_536,
  input_modalities: ["text", "image"],
  output_modalities: ["text"],
  supported_features: ["tools", "structured_outputs", "reasoning"],
};
const GLM = {
  id: "z-ai/glm-5.3-flash",
  context_length: 1_048_576,
  max_output_length: 1_048_576,
  supported_features: ["reasoning"],
};
const FLUX = {
  id: "black-forest-labs/FLUX.2-klein-4B",
  context_length: 4096,
  output_modalities: ["image"],
};

function listFetch(rows: unknown[]): typeof fetch {
  return (async () => new Response(JSON.stringify({ object: "list", data: rows }))) as typeof fetch;
}

describe("normalizeNearModelId", () => {
  it("accepts ids with or without the near/ prefix", () => {
    expect(normalizeNearModelId(" Qwen/Qwen3.8-27B ")).toBe("Qwen/Qwen3.8-27B");
    expect(normalizeNearModelId("near/Qwen/Qwen3.8-27B")).toBe("Qwen/Qwen3.8-27B");
    expect(normalizeNearModelId("no-slash")).toBeUndefined();
  });
});

describe("nearModelInfo", () => {
  it("uses NEAR's own context window and output limit", () => {
    expect(nearModelInfo(QWEN)).toMatchObject({
      id: "near/Qwen/Qwen3.8-27B",
      name: "Qwen 3.8 27B",
      provider: "near",
      contextWindow: 262_144,
      maxOutputTokens: 65_536,
      supportsImages: true,
    });
  });
  it("keeps three quarters of the window for the prompt when output may fill it", () => {
    expect(nearModelInfo(GLM)).toMatchObject({
      contextWindow: 1_048_576,
      maxOutputTokens: 262_144,
    });
  });
});

describe("lookupNearModel", () => {
  it("finds a model in the list and reports tool support", async () => {
    const r = await lookupNearModel("Qwen/Qwen3.8-27B", { fetch: listFetch([GLM, QWEN]) });
    expect(r).toMatchObject({
      status: "found",
      toolUse: true,
      model: { id: "near/Qwen/Qwen3.8-27B" },
    });
    const glm = await lookupNearModel("z-ai/glm-5.3-flash", { fetch: listFetch([GLM]) });
    expect(glm).toMatchObject({ status: "found", toolUse: false });
  });
  it("says when the id is unknown, malformed or not a chat model", async () => {
    expect(await lookupNearModel("qwen/qwen3.8-27b", { fetch: listFetch([QWEN]) })).toEqual({
      status: "not-found",
      id: "qwen/qwen3.8-27b",
    });
    expect((await lookupNearModel("nope", { fetch: listFetch([]) })).status).toBe("invalid");
    expect(await lookupNearModel(FLUX.id, { fetch: listFetch([FLUX]) })).toMatchObject({
      status: "error",
      message: `${FLUX.id} is not a chat model.`,
    });
  });
  it("reports a failed request without throwing", async () => {
    const down = (async () => new Response("", { status: 503 })) as typeof fetch;
    expect(await lookupNearModel(QWEN.id, { fetch: down })).toMatchObject({
      status: "error",
      message: "NEAR AI answered 503.",
    });
  });
});
