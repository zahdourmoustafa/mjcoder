import type { ModelInfo } from "./model-registry.js";

/** Featherless's public model API: `/models/{org}/{name}` needs no key. */
export const FEATHERLESS_MODELS_URL = "https://api.featherless.ai/v1/models";

const MODEL_ID = /^[A-Za-z0-9][\w.-]*\/[\w.-]+$/;

/**
 * The `org/name` id from what a user pastes: a bare id, or a Featherless or
 * Hugging Face model page URL. Undefined when it isn't shaped like an id.
 */
export function normalizeFeatherlessModelId(input: string): string | undefined {
  let id = input.trim();
  const page =
    /^(?:https?:\/\/)?(?:www\.)?(?:featherless\.ai\/models|huggingface\.co)\/(.+)$/i.exec(id);
  if (page?.[1]) id = page[1];
  id = id.split(/[?#]/)[0]!.replace(/\/+$/, "");
  // A Hugging Face page URL can carry `/tree/main` or `/blob/...` after the repo.
  id = id.split("/").slice(0, 2).join("/");
  return MODEL_ID.test(id) ? id : undefined;
}

function positiveInt(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

/** A `/v1/models/{id}` answer as a registry row, or undefined when malformed. */
export function featherlessModelInfo(body: unknown): ModelInfo | undefined {
  if (!body || typeof body !== "object") return undefined;
  const row = body as Record<string, unknown>;
  const id = typeof row.id === "string" ? normalizeFeatherlessModelId(row.id) : undefined;
  if (!id || id !== row.id) return undefined;
  const contextWindow = positiveInt(row.context_length) ?? 32_768;
  const features = (row.features ?? {}) as Record<string, unknown>;
  // Featherless allows the whole window as output; cap it at an eighth so the
  // prompt keeps room (the bundled 32K model ships 4K).
  const maxOutputTokens = Math.min(
    positiveInt(row.max_completion_tokens) ?? 4_096,
    Math.max(1_024, Math.floor(contextWindow / 8)),
  );
  const name = id.split("/")[1]!.replace(/[-_]+/g, " ");
  return {
    id,
    name,
    provider: "featherless",
    contextWindow,
    maxOutputTokens,
    supportsThinking: false,
    supportsImages: features.image_input === true || row.vision_supported === true,
    supportsVideo: false,
    costTier: "medium",
    maxThinkingLevel: "low",
  };
}

export type FeatherlessLookup =
  | { status: "found"; model: ModelInfo; body: unknown; toolUse: boolean | undefined }
  | { status: "invalid"; message: string }
  | { status: "not-found"; id: string }
  | { status: "error"; id: string; message: string };

export interface FeatherlessLookupOptions {
  fetch?: typeof fetch;
  timeoutMs?: number;
  userAgent?: string;
}

/** Ask Featherless whether it serves `input` (an id or model page URL). Never throws. */
export async function lookupFeatherlessModel(
  input: string,
  options: FeatherlessLookupOptions = {},
): Promise<FeatherlessLookup> {
  const id = normalizeFeatherlessModelId(input);
  if (!id) {
    return {
      status: "invalid",
      message:
        'Model IDs look like "org/model-name", e.g. huihui-ai/Huihui-Qwen3.8-27B-abliterated.',
    };
  }
  try {
    const res = await (options.fetch ?? fetch)(
      `${FEATHERLESS_MODELS_URL}/${id.split("/").map(encodeURIComponent).join("/")}`,
      {
        headers: {
          Accept: "application/json",
          // Featherless answers "404 Gone." to Node's default `node` agent.
          "User-Agent": options.userAgent ?? "mjcoder",
        },
        signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
      },
    );
    if (res.status === 404) {
      const text = await res.text();
      // Only a real "Model not found" means the id is unknown; a bare 404 is a blocked request.
      if (text.includes("model_not_found")) return { status: "not-found", id };
      return { status: "error", id, message: "Featherless refused the lookup (404)." };
    }
    if (!res.ok) return { status: "error", id, message: `Featherless answered ${res.status}.` };
    const body: unknown = await res.json();
    const model = featherlessModelInfo(body);
    if (!model) return { status: "error", id, message: "Featherless sent an unexpected answer." };
    const toolUse = (body as { features?: { tool_use?: unknown } }).features?.tool_use;
    return {
      status: "found",
      model,
      body,
      toolUse: typeof toolUse === "boolean" ? toolUse : undefined,
    };
  } catch (err) {
    return {
      status: "error",
      id,
      message: `Couldn't reach Featherless (${err instanceof Error ? err.message : String(err)}).`,
    };
  }
}
