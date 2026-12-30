# 웹 구조화 추출·변경 감지 (Structured web extraction and change detection)

**CSS 선택자나 자연어로 원하는 값만 뽑고, 페이지 변경과 상품 가격 변동을 비교하는 API.**

**Extract fields with CSS selectors or natural language, then diff pages and watch product prices.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 선택자·프롬프트로 값 추출 /  | `apick.webExtract()` | `POST /rest/web_extract` |
| 페이지 변경 비교 /  | `apick.webDiff()` | `POST /rest/web_diff` |
| 상품 가격 변동 /  | `apick.priceWatch()` | `POST /rest/price_watch` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 선택자·프롬프트로 값 추출

- **하는 일 / Purpose**: 선택자·프롬프트로 값 추출. REST `POST /rest/web_extract`, 40P / 40 P.
- **필수 입력 / Required input**: `url`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/web_diff \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"sample-url"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 가져올 페이지 주소(http/https). | - |
| `schema` | object | 선택 / Optional | 필드명 → CSS 선택자 객체. 예: {"title":"h1","price":".price"}. prompt 를 쓰면 생략할 수 있습니다. | - |
| `prompt` | string | 선택 / Optional | 찾을 값을 자연어로. schema 없이 쓰면 게이트웨이 모델이 구조화합니다. | - |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "success": true,
    "title": "페이지 제목",
    "markdown": "# 본문 ...",
    "metadata": {
      "description": "설명",
      "lang": "ko",
      "og": {
        "title": "제목"
      }
    },
    "sections": [
      {
        "heading": "제목",
        "level": 1,
        "text": "본문 ..."
      }
    ],
    "tables": [
      {
        "caption": "",
        "rows": [
          [
            "항목",
            "값"
          ]
        ]
      }
    ],
    "forms": [
      {
        "action": "/search",
        "method": "get",
        "fields": [
          {
            "name": "q",
            "type": "search"
          }
        ]
      }
    ]
  },
  "api": {
    "cost": 40,
    "success": true,
    "ms": 1240
  }
}
```

### 페이지 변경 비교

- **하는 일 / Purpose**: 페이지 변경 비교. REST `POST /rest/web_diff`, 20P / 20 P.
- **필수 입력 / Required input**: `url`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/price_watch \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"sample-url"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 현재 페이지 주소. | - |
| `previous_text` | string | 선택 / Optional | 이전 스냅샷 텍스트(없으면 previous_url 사용). | - |
| `current_text` | string | 선택 / Optional | 현재 텍스트를 직접 넘길 때(없으면 url 을 가져옵니다). | - |
| `previous_url` | string | 선택 / Optional | 이전 스냅샷 페이지 주소. | - |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "success": true,
    "title": "페이지 제목",
    "markdown": "# 본문 ...",
    "metadata": {
      "description": "설명",
      "lang": "ko",
      "og": {
        "title": "제목"
      }
    },
    "sections": [
      {
        "heading": "제목",
        "level": 1,
        "text": "본문 ..."
      }
    ],
    "tables": [
      {
        "caption": "",
        "rows": [
          [
            "항목",
            "값"
          ]
        ]
      }
    ],
    "forms": [
      {
        "action": "/search",
        "method": "get",
        "fields": [
          {
            "name": "q",
            "type": "search"
          }
        ]
      }
    ]
  },
  "api": {
    "cost": 20,
    "success": true,
    "ms": 1240
  }
}
```

### 상품 가격 변동

- **하는 일 / Purpose**: 상품 가격 변동. REST `POST /rest/price_watch`, 20P / 20 P.
- **필수 입력 / Required input**: `url`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 상품 페이지 주소. | Product page URL. |
| `selector` | string | 선택 / Optional | 가격 요소 선택자. 없으면 JSON-LD·본문 패턴을 씁니다. | CSS selector of the price element. If omitted, JSON-LD and page text patterns are used. |
| `previous_price` | number | 선택 / Optional | 이전 가격(숫자). | Previous price (number). |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "success": true,
    "title": "페이지 제목",
    "markdown": "# 본문 ...",
    "metadata": {
      "description": "설명",
      "lang": "ko",
      "og": {
        "title": "제목"
      }
    },
    "sections": [
      {
        "heading": "제목",
        "level": 1,
        "text": "본문 ..."
      }
    ],
    "tables": [
      {
        "caption": "",
        "rows": [
          [
            "항목",
            "값"
          ]
        ]
      }
    ],
    "forms": [
      {
        "action": "/search",
        "method": "get",
        "fields": [
          {
            "name": "q",
            "type": "search"
          }
        ]
      }
    ]
  },
  "api": {
    "cost": 20,
    "success": true,
    "ms": 1240
  }
}
```


