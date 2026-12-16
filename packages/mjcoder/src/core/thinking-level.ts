// Moved to @zahdourmoustafa/mj-core. This shim re-exports it so existing relative
// imports (`./thinking-level.js`) keep resolving unchanged.
export {
  getSupportedThinkingLevels,
  getLowestThinkingLevel,
  isThinkingLevelSupported,
  getNextThinkingLevel,
  clampThinkingForPlanMode,
} from "@zahdourmoustafa/mj-core";
