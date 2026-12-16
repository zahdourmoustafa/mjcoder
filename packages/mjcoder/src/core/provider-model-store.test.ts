import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { clearRuntimeModels, getModel } from "@zahdourmoustafa/mj-core";
import { addPickedModel, loadPickedModelsSync } from "./provider-model-store.js";

const ROW = { id: "Qwen/Qwen4-35B-A3B", context_length: 1_048_576, max_completion_tokens: 32_768 };
const NEAR_ROW = { id: "Qwen/Qwen4-35B-A3B", context_length: 262_144, max_output_length: 65_536 };

describe("picked model store", () => {
  let dir = "";
  afterEach(async () => {
    clearRuntimeModels((m) => m.provider === "featherless" || m.provider === "near");
    if (dir) await fs.rm(dir, { recursive: true, force: true });
  });

  it("keeps an added model across a restart", async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "mj-featherless-"));
    await addPickedModel("featherless", ROW, dir);
    await addPickedModel("featherless", ROW, dir);
    expect(getModel(ROW.id)?.provider).toBe("featherless");

    clearRuntimeModels((m) => m.provider === "featherless");
    expect(getModel(ROW.id)).toBeUndefined();
    expect(loadPickedModelsSync(dir).map((m) => m.id)).toEqual([ROW.id]);
    expect(getModel(ROW.id)?.contextWindow).toBe(1_048_576);
  });

  it("keeps a NEAR model apart from a Featherless model with the same id", async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "mj-near-"));
    await addPickedModel("featherless", ROW, dir);
    await addPickedModel("near", NEAR_ROW, dir);
    clearRuntimeModels((m) => m.provider === "featherless" || m.provider === "near");
    expect(loadPickedModelsSync(dir).map((m) => m.id)).toEqual([ROW.id, `near/${NEAR_ROW.id}`]);
    expect(getModel(ROW.id)?.provider).toBe("featherless");
    expect(getModel(`near/${NEAR_ROW.id}`)).toMatchObject({
      provider: "near",
      contextWindow: 262_144,
      maxOutputTokens: 65_536,
    });
  });

  it("boots fine with no saved models", () => {
    expect(loadPickedModelsSync(path.join(os.tmpdir(), "mj-featherless-missing"))).toEqual([]);
  });
});
