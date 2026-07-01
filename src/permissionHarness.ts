import type {
  PermissionEvent,
  PermissionHarness,
  PermissionMatrixCase,
  PermissionName,
  PermissionSnapshot,
  PermissionState,
  PermissionStatus
} from "./types.js";

export const defaultPermissions: PermissionName[] = [
  "location",
  "camera",
  "notifications",
  "photos",
  "microphone"
];

function toSnapshot(status: PermissionStatus, requestedAt?: string): PermissionSnapshot {
  return {
    status,
    canAskAgain: status === "undetermined" || status === "denied",
    granted: status === "granted" || status === "limited",
    requestedAt
  };
}

function normalizeState(initial: Partial<Record<PermissionName, PermissionStatus>> = {}): PermissionState {
  return defaultPermissions.reduce((state, permission) => {
    state[permission] = toSnapshot(initial[permission] ?? "undetermined");
    return state;
  }, {} as PermissionState);
}

export function getPermissionUiState(
  snapshot: PermissionSnapshot
): "render-content" | "render-limited" | "render-rationale" | "render-settings" | "render-fallback" {
  if (snapshot.status === "granted") {
    return "render-content";
  }
  if (snapshot.status === "limited") {
    return "render-limited";
  }
  if (snapshot.status === "denied" || snapshot.status === "undetermined") {
    return "render-rationale";
  }
  if (snapshot.status === "blocked") {
    return "render-settings";
  }
  return "render-fallback";
}

export function createPermissionHarness(
  initial: Partial<Record<PermissionName, PermissionStatus>> = {}
): PermissionHarness {
  let state = normalizeState(initial);
  const timeline: PermissionEvent[] = [];

  function transition(
    permission: PermissionName,
    action: PermissionEvent["action"],
    nextStatus: PermissionStatus
  ): PermissionSnapshot {
    const previous = state[permission];
    const at = new Date().toISOString();
    const next = toSnapshot(nextStatus, action === "request" ? at : previous.requestedAt);
    state = {
      ...state,
      [permission]: next
    };
    timeline.push({
      at,
      permission,
      action,
      from: previous.status,
      to: next.status
    });
    return next;
  }

  return {
    getSnapshot(permission) {
      return state[permission];
    },
    getState() {
      return structuredClone(state);
    },
    getTimeline() {
      return [...timeline];
    },
    setPermission(permission, status) {
      return transition(permission, "set", status);
    },
    requestPermission(permission, nextStatus = "granted") {
      const current = state[permission];
      if (!current.canAskAgain) {
        return transition(permission, "request", current.status);
      }
      return transition(permission, "request", nextStatus);
    },
    reset(nextInitial = {}) {
      state = normalizeState(nextInitial);
      timeline.length = 0;
    }
  };
}

export function buildPermissionMatrix(
  permissions: PermissionName[] = defaultPermissions,
  statuses: PermissionStatus[] = ["granted", "denied", "blocked", "limited", "unavailable"]
): PermissionMatrixCase[] {
  return statuses.map((status) => {
    const harness = createPermissionHarness(
      Object.fromEntries(permissions.map((permission) => [permission, status])) as Partial<
        Record<PermissionName, PermissionStatus>
      >
    );
    const state = harness.getState();
    return {
      label: `all-${status}`,
      state,
      expected: Object.fromEntries(
        permissions.map((permission) => [permission, getPermissionUiState(state[permission])])
      ) as PermissionMatrixCase["expected"]
    };
  });
}
