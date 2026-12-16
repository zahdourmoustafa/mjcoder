// The update engine now lives in @zahdourmoustafa/mj-core. This module pins it to
// mjcoder's npm package + state file, keeping the "mjcoder"-branded surface and
// the same exported function names so consumers/tests are unchanged.
import path from "node:path";
import os from "node:os";
import { createAutoUpdater } from "@zahdourmoustafa/mj-core";

const updater = createAutoUpdater({
  packageName: "@zahdourmoustafa/mjcoder",
  stateFilePath: () => path.join(os.homedir(), ".mj", "update-state.json"),
});

export const checkAndAutoUpdate = updater.checkAndAutoUpdate;
export const getPendingUpdate = updater.getPendingUpdate;
export const startPeriodicUpdateCheck = updater.startPeriodicUpdateCheck;
export const stopPeriodicUpdateCheck = updater.stopPeriodicUpdateCheck;
