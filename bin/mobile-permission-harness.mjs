#!/usr/bin/env node
import { createPermissionHarness, getPermissionUiState } from "../dist/index.js";

const scenarioArg = process.argv.find((arg) => arg.startsWith("--scenario="));
const scenario = scenarioArg?.slice("--scenario=".length) ?? "";
const initial = {};

for (const pair of scenario.split(",").filter(Boolean)) {
  const [name, status] = pair.split("=");
  initial[name] = status;
}

const harness = createPermissionHarness(initial);
const state = harness.getState();
const ui = Object.fromEntries(
  Object.entries(state).map(([permission, snapshot]) => [permission, getPermissionUiState(snapshot)])
);

console.log(JSON.stringify({ state, ui }, null, 2));
