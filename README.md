# Mobile Permission Harness

`mobile-permission-harness`는 실제 디바이스 없이 모바일 권한 상태별 UI를 개발하기 위한 Mock 상태 머신입니다.
위치, 카메라, 알림, 사진, 마이크 권한을 `granted`, `denied`, `blocked`, `limited`, `unavailable` 같은 상태로 재현합니다.

## 주요 기능

- 권한 상태를 deterministic하게 주입
- `requestPermission` 흐름과 `canAskAgain` 동작 Mock
- 권한 상태별 UI 분기 기대값 생성
- Storybook, Expo web, React Native 테스트에 붙이기 쉬운 순수 TypeScript API
- CLI로 빠르게 시나리오 JSON 확인

## 사용 예시

```ts
import { createPermissionHarness, getPermissionUiState } from "mobile-permission-harness";

const permissions = createPermissionHarness({
  location: "denied",
  camera: "blocked"
});

const location = permissions.getSnapshot("location");
console.log(getPermissionUiState(location)); // render-rationale

permissions.requestPermission("location", "granted");
```

## CLI

```bash
npx mobile-permission-harness --scenario=location=denied,camera=granted
```

## 로컬 개발

```bash
npm install
npm test
```
