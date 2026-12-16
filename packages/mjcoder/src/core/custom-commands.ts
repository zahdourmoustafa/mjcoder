import fs from "node:fs/promises";
import path from "node:path";
import { getAppPaths } from "@zahdourmoustafa/mj-core";
import { parseSkillFile } from "./skills.js";

export interface CustomCommand {
  name: string;
  description: string;
  prompt: string;
  filePath: string;
}

/**
 * Load custom slash commands from {cwd}/.mj/commands/*.md, then ~/.mj/commands/*.md
 * Each .md file becomes a slash command. Frontmatter provides name/description,
 * and the body becomes the prompt injected into the agent.
 */
export async function loadCustomCommands(
  cwd: string,
  globalDir: string = path.join(getAppPaths().agentDir, "commands"),
): Promise<CustomCommand[]> {
  const project = await loadCommandsDir(path.join(cwd, ".mj", "commands"));
  // Global commands (~/.mj/commands) work in every project; a project command of the same name wins.
  const projectDir = path.resolve(cwd, ".mj", "commands");
  const global = path.resolve(globalDir) === projectDir ? [] : await loadCommandsDir(globalDir);
  const taken = new Set(project.map((c) => c.name));
  return [...project, ...global.filter((c) => !taken.has(c.name))];
}

async function loadCommandsDir(commandsDir: string): Promise<CustomCommand[]> {
  const commands: CustomCommand[] = [];

  let files: string[];
  try {
    files = await fs.readdir(commandsDir);
  } catch {
    return commands;
  }

  for (const file of files) {
    if (!file.endsWith(".md")) continue;
    const filePath = path.join(commandsDir, file);

    try {
      const raw = await fs.readFile(filePath, "utf-8");
      const parsed = parseSkillFile(raw, "project");
      const name = parsed.name || path.basename(file, ".md");
      commands.push({
        name,
        description: parsed.description || `Custom command from .mj/commands/${file}`,
        prompt: parsed.content,
        filePath,
      });
    } catch {
      // Skip unreadable files
    }
  }

  return commands;
}

/**
 * Custom commands from every workspace root: the project first, then each
 * folder added to it (`/add-dir`, a goal's attached repos). A name already
 * taken by an earlier root is skipped, so the project's own command wins.
 */
export async function loadWorkspaceCustomCommands(
  roots: readonly string[],
): Promise<CustomCommand[]> {
  const perRoot = await Promise.all(roots.map((root) => loadCustomCommands(root)));
  const seen = new Set<string>();
  const commands: CustomCommand[] = [];
  for (const command of perRoot.flat()) {
    if (seen.has(command.name)) continue;
    seen.add(command.name);
    commands.push(command);
  }
  return commands;
}
