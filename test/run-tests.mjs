import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  buildPermissionMatrix,
  createPermissionHarness,
  getPermissionUiState
} from "../dist/index.js";

const execFileAsync = promisify(execFile);

const harness = createPermissionHarness({ location: "denied", camera: "blocked" });
assert.equal(getPermissionUiState(harness.getSnapshot("location")), "render-rationale");
assert.equal(getPermissionUiState(harness.getSnapshot("camera")), "render-settings");

const requested = harness.requestPermission("location", "granted");
assert.equal(requested.status, "granted");
assert.equal(harness.getTimeline().length, 1);

const stillBlocked = harness.requestPermission("camera", "granted");
assert.equal(stillBlocked.status, "blocked");
assert.equal(getPermissionUiState(stillBlocked), "render-settings");

const matrix = buildPermissionMatrix(["location", "photos"], ["granted", "limited", "unavailable"]);
assert.equal(matrix.length, 3);
assert.equal(matrix[1].expected.photos, "render-limited");

const { stdout } = await execFileAsync("node", [
  "bin/mobile-permission-harness.mjs",
  "--scenario=location=denied,camera=granted"
]);
assert.match(stdout, /render-rationale/);
assert.match(stdout, /render-content/);

console.log("mobile-permission-harness: 5 checks passed");
