export type PermissionName =
  | "location"
  | "camera"
  | "notifications"
  | "photos"
  | "microphone";

export type PermissionStatus =
  | "granted"
  | "denied"
  | "undetermined"
  | "limited"
  | "blocked"
  | "unavailable";

export interface PermissionSnapshot {
  status: PermissionStatus;
  canAskAgain: boolean;
  granted: boolean;
  requestedAt?: string;
}

export type PermissionState = Record<PermissionName, PermissionSnapshot>;

export interface PermissionEvent {
  at: string;
  permission: PermissionName;
  action: "set" | "request";
  from: PermissionStatus;
  to: PermissionStatus;
}

export interface PermissionHarness {
  getSnapshot(permission: PermissionName): PermissionSnapshot;
  getState(): PermissionState;
  getTimeline(): PermissionEvent[];
  setPermission(permission: PermissionName, status: PermissionStatus): PermissionSnapshot;
  requestPermission(permission: PermissionName, nextStatus?: PermissionStatus): PermissionSnapshot;
  reset(state?: Partial<Record<PermissionName, PermissionStatus>>): void;
}

export interface PermissionMatrixCase {
  label: string;
  state: PermissionState;
  expected: Record<PermissionName, "render-content" | "render-limited" | "render-rationale" | "render-settings" | "render-fallback">;
}
