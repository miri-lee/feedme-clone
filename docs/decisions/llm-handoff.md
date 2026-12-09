# LLM으로 넘기기

## Decisions

- ChatGPT는 `https://chatgpt.com/?q=…`, Claude는 `https://claude.ai/new?q=…`로 새 대화를 엽니다.
- "프롬프트 + 본문"을 인코딩한 길이가 6,000자 미만이면 URL 쿼리로 넘깁니다. 그 이상이면 전체를 클립보드에 복사하고 새 대화를 열면서 붙여넣기(Ctrl+V)를 안내합니다.
- 어떤 길이에서도 본문을 자르지 않습니다.
- 선택한 프롬프트는 "ChatGPT·Claude로 열기"에만 붙습니다. 복사하기와 .md 다운로드는 Markdown 본문만 다룹니다.
- 직접 입력한 프롬프트는 저장하지 않습니다.

## Why

긴 글을 URL 한도에 맞춰 자르면 사용자가 모르는 사이에 내용이 빠집니다. 사용자는 붙여넣기 한 단계가 늘더라도 내용이 온전한 쪽을 골랐습니다. 클립보드 경로는 서비스가 `?q=`를 무시할 때의 안전망 역할도 합니다.

## Reconsider when

- ChatGPT나 Claude가 `?q=` 쿼리 동작을 바꾸거나 없앨 때

## Still-rejected alternatives

- URL 한도에 맞춰 본문을 잘라 넘기는 방식: 내용이 조용히 빠집니다.
