# 클립보드 복사 실패 처리

- 증상: converter.tsx의 copyMarkdown과 긴 글 openIn에서 navigator.clipboard.writeText 거부 시 오류 토스트가 없고, 긴 글은 새 탭도 열리지 않는다.
- 근거: 코드 리뷰(low) 지적, 재현은 하지 않음. 권한 거부나 포커스 없는 상태에서 발생 가능.
- 다음 단계: try/catch로 오류 토스트를 띄우고, 긴 글 경로는 window.open을 복사 전에 호출하는 방안 검토.
