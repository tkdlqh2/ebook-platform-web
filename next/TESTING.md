# 통합·브라우저 인수 시험

통합 시험: PDF 제목 분류 → 장 나누기 → 실제 조판 패키지에서 원문·각주 보존, 사람이 확정한 본문 보존.

브라우저 시험: 회원용 화면의 익명 접근을 로그인으로 돌려보냄, 실제 로컬 인증 API의 잘못된 로그인 거부.

## 실행

Node.js 24 이상에서 이 package.json이 있는 폴더를 기준으로 실행합니다.

```sh
npm ci
npm run test:integration
npm exec -- playwright install chromium
npm run test:e2e
```

Playwright는 로컬 개발 서버를 직접 띄우며 이미 켜진 서버를 재사용하지 않습니다. 브라우저별 임시 저장소를 사용하며 실패 추적은 test-results/와 playwright-report/에 남깁니다. 인터넷 API 요청은 브라우저에서 차단합니다. 데이터·실제 원고·기존 계정은 테스트에 넣지 않습니다.

## 로컬 인증 API 준비

브라우저 시험은 인증 응답을 모킹하지 않습니다. 별도 빈 로컬 Supabase를 먼저 시작하고 공개 anon 키만 넣습니다. 운영 프로젝트 키는 필요하지 않습니다.

```sh
npm exec --yes --package supabase@3.7.0 -- supabase init --workdir .test-runtime
npm exec --yes --package supabase@3.7.0 -- supabase start --workdir .test-runtime
npm exec --yes --package supabase@3.7.0 -- supabase status --workdir .test-runtime -o env
```

위 출력의 API_URL과 ANON_KEY를 아래의 무시되는 파일 .env.e2e.local에 저장합니다.

```dotenv
E2E_SUPABASE_URL=http://127.0.0.1:54321
E2E_SUPABASE_ANON_KEY=<로컬 ANON_KEY>
```

구성은 loopback HTTP 주소만 받으며 키가 없으면 실행을 중단합니다. 이 초기 인수 시험에는 앱의 업무 테이블·관리자 키·메일 발송이 필요하지 않습니다. 사용한 스택은 아래 명령으로 종료합니다.

```sh
npm exec --yes --package supabase@3.7.0 -- supabase stop --workdir .test-runtime
```

## 해석 범위

이 시험은 위에 적은 경계의 회귀를 확인합니다. 모든 PRD 요구사항, 로그인 후 전체 제작 흐름, 실제 DB 행 보안, 외부 AI 품질, 인쇄용 PDF의 시각 품질, EPUBCheck 통과까지 보장하지 않습니다. 기존 단위·권한·산출물 검사는 계속 별도로 실행해야 합니다. 환경 준비 실패를 통과나 생략으로 바꾸지 않습니다.
