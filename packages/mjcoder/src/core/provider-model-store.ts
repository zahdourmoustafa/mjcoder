import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import {
  clearRuntimeModels,
  featherlessModelInfo,
  getAppPaths,
  nearModelInfo,
  registerRuntimeModels,
  type ModelInfo,
} from "@zahdourmoustafa/mj-core";
import { atomicWrite } from "./session-storage.js";

/**
 * Models the user added by id at login (Featherless, NEAR AI), kept in
 * `~/.mj/<provider>-models.json` so they are offered after a restart. The raw
 * model-list answers are stored and parsed again on load.
 */
const STORES = {
  featherless: { file: "featherless-models.json", info: featherlessModelInfo },
  near: { file: "near-models.json", info: nearModelInfo },
} as const;

/** Providers whose login lets the user pick any model by id. */
export type PickedModelProvider = keyof typeof STORES;

export function isPickedModelProvider(provider: string): provider is PickedModelProvider {
  return Object.hasOwn(STORES, provider);
}

interface StoreFile {
  models: unknown[];
}

function storeFile(provider: PickedModelProvider, dir?: string): string {
  return path.join(dir ?? getAppPaths().agentDir, STORES[provider].file);
}

function parse(
  provider: PickedModelProvider,
  raw: string,
): { bodies: unknown[]; models: ModelInfo[] } {
  const file = JSON.parse(raw) as Partial<StoreFile>;
  const bodies = Array.isArray(file.models) ? file.models : [];
  const info = STORES[provider].info;
  const models = bodies.map((b) => info(b)).filter((m): m is ModelInfo => m !== undefined);
  return { bodies, models };
}

/** Boot (sync, for the CLI's main): register every saved model of every provider. Returns them. */
export function loadPickedModelsSync(dir?: string): ModelInfo[] {
  const all: ModelInfo[] = [];
  for (const provider of Object.keys(STORES) as PickedModelProvider[]) {
    try {
      const { models } = parse(provider, fsSync.readFileSync(storeFile(provider, dir), "utf8"));
      registerRuntimeModels(models);
      all.push(...models);
    } catch {
      // No saved models for this provider, or an unreadable file the next save replaces.
    }
  }
  return all;
}

/** Save one looked-up model (replacing an older answer for the same id) and register it. */
export async function addPickedModel(
  provider: PickedModelProvider,
  body: unknown,
  dir?: string,
): Promise<ModelInfo> {
  const info = STORES[provider].info;
  const model = info(body);
  if (!model) throw new Error(`Not a ${provider} model answer`);
  const target = storeFile(provider, dir);
  let bodies: unknown[] = [];
  try {
    bodies = parse(provider, await fs.readFile(target, "utf8")).bodies;
  } catch {
    // First model, or an unreadable file that this write replaces.
  }
  bodies = bodies.filter((b) => info(b)?.id !== model.id);
  bodies.push(body);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await atomicWrite(target, JSON.stringify({ models: bodies } satisfies StoreFile, null, 2));
  clearRuntimeModels((m) => m.provider === provider && m.id === model.id);
  registerRuntimeModels([model]);
  return model;
}
