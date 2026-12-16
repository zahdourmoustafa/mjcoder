import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadCustomCommands } from "./custom-commands.js";

const dirs: string[] = [];
async function tmp(): Promise<string> {
  const d = await fs.mkdtemp(path.join(os.tmpdir(), "mj-cmds-"));
  dirs.push(d);
  return d;
}
async function cmd(dir: string, name: string, body: string) {
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    path.join(dir, `${name}.md`),
    `---\nname: ${name}\ndescription: ${body}\n---\n${body}\n`,
  );
}
afterEach(async () => {
  await Promise.all(dirs.splice(0).map((d) => fs.rm(d, { recursive: true, force: true })));
});

describe("loadCustomCommands", () => {
  it("adds global commands and lets a project command of the same name win", async () => {
    const project = await tmp();
    const global = await tmp();
    await cmd(path.join(project, ".mj", "commands"), "fix", "project fix");
    await cmd(global, "fix", "global fix");
    await cmd(global, "steroids", "global steroids");
    const list = await loadCustomCommands(project, global);
    expect(list.map((c) => [c.name, c.description])).toEqual([
      ["fix", "project fix"],
      ["steroids", "global steroids"],
    ]);
  });

  it("works with no project commands folder", async () => {
    const global = await tmp();
    await cmd(global, "steroids", "s");
    expect((await loadCustomCommands(await tmp(), global)).map((c) => c.name)).toEqual([
      "steroids",
    ]);
  });
});
