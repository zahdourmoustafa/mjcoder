import { describe, expect, it } from "vitest";
import { chatWorkspacePath, motionWorkspacePath } from "./motion-workspace";

describe("motionWorkspacePath", () => {
  it.each([
    ["/Users/me/Projects", "/Users/me/Projects/MJ Motion"],
    ["/Users/me/Projects/", "/Users/me/Projects/MJ Motion"],
    ["C:\\Users\\me\\Projects", "C:\\Users\\me\\Projects\\MJ Motion"],
    ["C:\\Users\\me\\Projects\\", "C:\\Users\\me\\Projects\\MJ Motion"],
    ["C:/Users/me/Projects", "C:/Users/me/Projects/MJ Motion"],
  ])("places the Motion folder inside %s", (root, expected) => {
    expect(motionWorkspacePath(root)).toBe(expected);
  });
});

describe("chatWorkspacePath", () => {
  it.each([
    ["/Users/me/Projects", "/Users/me/Projects/MJ Chat"],
    ["/Users/me/Projects/", "/Users/me/Projects/MJ Chat"],
    ["C:\\Users\\me\\Projects", "C:\\Users\\me\\Projects\\MJ Chat"],
  ])("places the Chat folder inside %s", (root, expected) => {
    expect(chatWorkspacePath(root)).toBe(expected);
  });
});
