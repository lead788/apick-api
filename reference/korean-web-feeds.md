# 한국 지원사업·채용·뉴스 피드 (Korean subsidy, hiring and news feeds)

**정부 지원사업, 국내 채용공고·채용 신호, 기업·부동산 뉴스를 한 키로 모으는 API.**

**Collect Korean government subsidies, job postings and hiring signals, company and real-estate news with one key.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 정부 지원사업 /  | `apick.subsidyProgram()` | `POST /rest/subsidy_program` |
| 국내 채용공고 /  | `apick.jobPostings()` | `POST /rest/job_postings` |
| 기업 채용 신호 /  | `apick.hiringSignal()` | `POST /rest/hiring_signal` |
| 기업 뉴스 /  | `apick.companyNews()` | `POST /rest/company_news` |
| 부동산 뉴스 /  | `apick.realestateNews()` | `POST /rest/realestate_news` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 정부 지원사업

- **하는 일 / Purpose**: 정부 지원사업. REST `POST /rest/subsidy_program`, 30P / 30 P.
- **필수 입력 / Required input**: `keyword`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/job_postings \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"sample-keyword"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `keyword` | string | 필수 / Required | 검색어(한글 가능, 1~100자). | Search keyword (Korean allowed, 1 to 100 characters). |
| `limit` | integer | 선택 / Optional | 결과 수(1~50, 기본 20). | Number of results (1 to 50, default 20). |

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
    "cost": 30,
    "success": true,
    "ms": 1240
  }
}
```

### 국내 채용공고

- **하는 일 / Purpose**: 국내 채용공고. REST `POST /rest/job_postings`, 30P / 30 P.
- **필수 입력 / Required input**: `keyword`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/hiring_signal \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"sample-keyword"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `keyword` | string | 필수 / Required | 검색어(한글 가능, 1~100자). | Search keyword (Korean allowed, 1 to 100 characters). |
| `limit` | integer | 선택 / Optional | 결과 수(1~50, 기본 20). | Number of results (1 to 50, default 20). |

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
    "cost": 30,
    "success": true,
    "ms": 1240
  }
}
```

### 기업 채용 신호

- **하는 일 / Purpose**: 기업 채용 신호. REST `POST /rest/hiring_signal`, 40P / 40 P.
- **필수 입력 / Required input**: `keyword`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/company_news \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"sample-keyword"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `keyword` | string | 필수 / Required | 검색어(한글 가능, 1~100자). | Search keyword (Korean allowed, 1 to 100 characters). |
| `limit` | integer | 선택 / Optional | 결과 수(1~50, 기본 20). | Number of results (1 to 50, default 20). |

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

### 기업 뉴스

- **하는 일 / Purpose**: 기업 뉴스. REST `POST /rest/company_news`, 20P / 20 P.
- **필수 입력 / Required input**: `keyword`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/realestate_news \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"sample-keyword"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `keyword` | string | 필수 / Required | 검색어(한글 가능, 1~100자). | Search keyword (Korean allowed, 1 to 100 characters). |
| `limit` | integer | 선택 / Optional | 결과 수(1~50, 기본 20). | Number of results (1 to 50, default 20). |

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

### 부동산 뉴스

- **하는 일 / Purpose**: 부동산 뉴스. REST `POST /rest/realestate_news`, 20P / 20 P.
- **필수 입력 / Required input**: `keyword`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `keyword` | string | 필수 / Required | 검색어(한글 가능, 1~100자). | Search keyword (Korean allowed, 1 to 100 characters). |
| `limit` | integer | 선택 / Optional | 결과 수(1~50, 기본 20). | Number of results (1 to 50, default 20). |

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


