# 레이아웃 script 태그 콘솔 오류

- 증상: dev에서 페이지를 열면 `Encountered a script tag while rendering React component` 콘솔 오류가 `app/layout.tsx` 스택으로 잡힌다(`/_next/mcp get_errors`).
- 근거: saved-articles 런타임 검증 중 `/saved/not-a-uuid` 세션에서 관측. 이 변경은 `app/layout.tsx`를 건드리지 않았다.
- 추정 원인: 테마 초기화 스크립트(next-themes)가 React 19 클라이언트 렌더링에서 script로 렌더링됨.
- 다음 단계: main에서도 재현되는지 확인하고, next-themes 갱신 또는 공식 권장 방식으로 교체 검토.
