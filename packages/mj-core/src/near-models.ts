import type { ModelInfo } from "./model-registry.js";
import type { FeatherlessLookup, FeatherlessLookupOptions } from "./featherless-models.js";

/** NEAR AI Cloud's model list; public, no key needed. It has no per-model endpoint. */
export const NEAR_MODELS_URL = "https://cloud-api.near.ai/v1/models";

/** Registry ids carry this prefix so NEAR's Hub-style ids never clash with other gateways'. */
export const NEAR_MODEL_PREFIX = "near/";

const MODEL_ID = /^[A-Za-z0-9][\w.-]*\/[\w.-]+$/;

/** NEAR's own `org/name` id from what a user pastes (with or without the `near/` prefix). */
export function normalizeNearModelId(input: string): string | undefined {
  let id = input.trim().replace(/\/+$/, "");
  if (id.startsWith(NEAR_MODEL_PREFIX)) id = id.slice(NEAR_MODEL_PREFIX.length);
  return MODEL_ID.test(id) ? id : undefined;
}

function positiveInt(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

/** One `/v1/models` row as a registry row, or undefined when malformed. */
export function nearModelInfo(body: unknown): ModelInfo | undefined {
  if (!body || typeof body !== "object") return undefined;
  const row = body as Record<string, unknown>;
  const wireId = typeof row.id === "string" ? normalizeNearModelId(row.id) : undefined;
  if (!wireId || wireId !== row.id) return undefined;
  const top = (row.top_provider ?? {}) as Record<string, unknown>;
  const contextWindow =
    positiveInt(row.context_length) ?? positiveInt(top.context_length) ?? 32_768;
  const advertised = positiveInt(row.max_output_length) ?? positiveInt(top.max_completion_tokens);
  // Some rows allow the whole window as output; keep at least three quarters for the prompt.
  const maxOutputTokens = Math.min(
    advertised ?? Math.floor(contextWindow / 8),
    Math.max(1_024, Math.floor(contextWindow / 4)),
  );
  return {
    id: `${NEAR_MODEL_PREFIX}${wireId}`,
    name:
      typeof row.name === "string" && row.name.trim()
        ? row.name.trim()
        : wireId.split("/")[1]!.replace(/[-_]+/g, " "),
    provider: "near",
    contextWindow,
    maxOutputTokens,
    supportsThinking: false,
    supportsImages: strings(row.input_modalities).includes("image"),
    supportsVideo: false,
    costTier: "low",
    maxThinkingLevel: "low",
  };
}

/** Ask NEAR whether it serves `input` (a model id). Never throws. */
export async function lookupNearModel(
  input: string,
  options: FeatherlessLookupOptions = {},
): Promise<FeatherlessLookup> {
  const id = normalizeNearModelId(input);
  if (!id) {
    return {
      status: "invalid",
      message: 'Model IDs look like "org/model-name", e.g. Qwen/Qwen3.8-27B.',
    };
  }
  try {
    const res = await (options.fetch ?? fetch)(NEAR_MODELS_URL, {
      headers: { Accept: "application/json", "User-Agent": options.userAgent ?? "mjcoder" },
      signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
    });
    if (!res.ok) return { status: "error", id, message: `NEAR AI answered ${res.status}.` };
    const list = (await res.json()) as { data?: unknown };
    if (!Array.isArray(list.data))
      return { status: "error", id, message: "NEAR AI sent an unexpected answer." };
    const body = list.data.find((r) => (r as { id?: unknown })?.id === id);
    if (!body) return { status: "not-found", id };
    const outputs = strings((body as Record<string, unknown>).output_modalities);
    if (outputs.length > 0 && !outputs.includes("text")) {
      return { status: "error", id, message: `${id} is not a chat model.` };
    }
    const model = nearModelInfo(body);
    if (!model) return { status: "error", id, message: "NEAR AI sent an unexpected answer." };
    const features = (body as Record<string, unknown>).supported_features;
    return {
      status: "found",
      model,
      body,
      toolUse: Array.isArray(features) ? strings(features).includes("tools") : undefined,
    };
  } catch (err) {
    return {
      status: "error",
      id,
      message: `Couldn't reach NEAR AI (${err instanceof Error ? err.message : String(err)}).`,
    };
  }
}
