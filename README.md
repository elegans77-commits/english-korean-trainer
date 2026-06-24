# 영어 작문·번역 트레이너

한글↔영어 작문/번역을 레벨별로 연습하는 웹앱.

## 기능
- **🇰🇷 → 🇬🇧 한글 보고 영작** / **🇬🇧 → 🇰🇷 영어 보고 번역**
- **레벨 1~5 (A1~C1)** — 정답 8개 이상 & 정답률 70% 이상이면 다음 레벨 잠금 해제.
- **두 가지 채점 방식**
  - **AI 채점 (Claude)** — 문법·의미 기반 판정. 완전 일치가 아니어도 **문법이 맞고 의미가 통하면 정답**. 한국어 피드백 + 자연스러운 표현 교정 제공. (설정에서 API 키 입력 시 활성화)
  - **알고리즘 채점 (무료, 기본값)** — 정규화 + 단어 단위 유사도. 빠진/잘못 넣은 단어를 색으로 표시. API 키 불필요·오프라인.
- **오답노트** — 틀린 문제가 자동으로 모이고, 다시 맞히면 졸업(제거)됩니다. 판정은 사후에 정정 가능.
- 진도·오답노트는 브라우저(localStorage)에 저장.

## 실행
```bash
npm install      # 최초 1회
npm run dev      # 개발 서버 (http://localhost:5173)
npm run build    # 배포용 빌드 → dist/
```

## AI 채점 켜기 (선택)
1. [console.anthropic.com](https://console.anthropic.com/settings/keys)에서 API 키 발급.
2. 앱 우상단 **⚙ 설정** → "AI(Claude) 채점 사용" 체크 → API 키 입력 → 저장.
3. 채점은 저렴한 `claude-haiku-4-5` 모델 사용 (채점당 비용 극소).

> ⚠️ API 키는 **이 브라우저(localStorage)에만** 저장되고 채점 시 Anthropic API로만 전송됩니다. 공용 PC에서는 사용을 권장하지 않습니다. AI 채점을 끄면 무료 알고리즘 채점으로 동작합니다.

## 문제 대량 확충 (Tatoeba, 무료)
```bash
npm run import            # 기본 600문장 가져오기
node scripts/import-tatoeba.mjs 1200   # 목표 개수 지정
```
- 공개 코퍼스 [Tatoeba](https://tatoeba.org)(CC-BY/CC0)의 한–영 문장쌍을 API로 가져와 `src/data/imported.js`에 저장.
- 영어 단어 수 휴리스틱으로 레벨 자동 분류. 크라우드소싱이라 간혹 번역 품질 편차가 있을 수 있음.
- 큐레이션 문장([src/data/sentences.js](src/data/sentences.js))과 자동으로 합쳐집니다.

## 직접 문제 추가
[src/data/sentences.js](src/data/sentences.js)에 같은 형식으로:
```js
{ id: 116, level: 1, ko: '한국어 문장', en: ['모범답안', '허용 답안 2'] }
```

## 구조
- [src/App.jsx](src/App.jsx) — UI, 채점 플로우, 진도/오답노트 관리
- [src/grading.js](src/grading.js) — 알고리즘 채점(정규화·Levenshtein·단어 diff)
- [src/llm.js](src/llm.js) — Claude API 의미 기반 채점
- [src/store.js](src/store.js) — 설정·오답노트 localStorage
- [src/data/sentences.js](src/data/sentences.js) — 큐레이션 문장 + import 병합
- [scripts/import-tatoeba.mjs](scripts/import-tatoeba.mjs) — Tatoeba import
