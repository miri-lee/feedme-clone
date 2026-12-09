# 웹 페이지 본문 변환

## Decisions

- 웹 페이지의 본문 추출과 Markdown 변환은 `defuddle` 라이브러리로 합니다. 다른 추출기로 바꾸지 않습니다.
- 변환은 서버(`/api/convert`)에서 `defuddle/node`와 `jsdom`으로 합니다. 브라우저에서 다른 사이트의 HTML을 직접 가져오지 않습니다.
- `jsdom`은 런타임 의존성(`dependencies`)에 두고, 메이저는 26.x를 유지합니다(`@types/jsdom`은 이에 맞춘 `^21`).
- Vercel 서버 함수는 서울 리전(`vercel.json`의 `regions: ["icn1"]`)에서 실행합니다.
- 변환 결과(이미지, 표 포함)는 추가로 정제하지 않고 그대로 보여줍니다.

## Boundaries

- 로그인이 필요하거나 JS로만 렌더링되는 페이지는 가져온 HTML에서 defuddle이 추출하는 범위까지만 지원합니다. 헤드리스 브라우저 렌더링은 하지 않습니다.
- 봇 차단이나 빈 본문은 사용자에게 오류 문구로 알리는 것으로 끝냅니다.

## Why

defuddle은 사용자가 지정한 요구입니다. 브라우저는 CORS 때문에 다른 사이트의 HTML을 가져올 수 없으므로 서버에서 가져와 변환해야 하고, defuddle은 Node에서 DOM 구현이 있어야 동작합니다.

Vercel 함수 런타임은 Node 24·26에서도 ES 모듈의 `require()`를 거부합니다. jsdom 31은 로드할 때 `ERR_REQUIRE_ESM`(`html-encoding-sniffer`가 ESM 전용인 `@exodus/bytes`를 `require`)으로 죽고, `/api/convert`는 원인 없이 빈 500만 돌려줍니다. 로컬에서는 이 문제가 드러나지 않습니다. jsdom 26.1은 의존성이 모두 CommonJS로 로드됩니다.

대상 페이지 대부분이 한국 사이트입니다. 기본 리전 iad1에서는 n.news.naver.com 기사를 가져오다 7번 중 3번 정도가 15초 시간 초과(502)로 실패했습니다.

## Reconsider when

- jsdom을 27 이상으로 올리고 싶을 때: 먼저 `NODE_OPTIONS=--no-experimental-require-module`로 변환이 도는지 확인합니다. 이 플래그로 Vercel의 로드 실패를 로컬에서 재현할 수 있습니다.
- 대상 페이지의 주 지역이 한국이 아니게 될 때

## Still-rejected alternatives

- `package.json`의 `engines.node`를 24.x로 고정하는 방식: 원인(Vercel의 ESM `require` 거부)을 해결하지 못했고, 프로젝트의 Node 26.x 설정만 덮어썼습니다.

## Evidence worth preserving

- defuddle 0.19.13 + jsdom으로 Wikipedia 문서(약 2,900단어)를 약 1.5초에 변환했고, 제목·저자·Markdown이 모두 돌아왔습니다.
- jsdom 26.1은 `--no-experimental-require-module` 상태에서 example.com과 네이버 기사를 변환했습니다.
