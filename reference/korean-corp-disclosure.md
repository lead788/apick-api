# 기업 공시·재무 분석 (Korean corporate disclosure and financials)

**상장·외감 기업의 기업 스냅샷, 공시 이벤트, 재무 건전성을 분석하는 API.**

**Corporate snapshot, disclosure events and financial health analysis for Korean companies.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 기업 스냅샷 / Company snapshot summary | `apick.dartCompany()` | `POST /rest/dart_company` |
| 공시 이벤트 분석 / Disclosure event analysis | `apick.dartDisclosure()` | `POST /rest/dart_disclosure` |
| 재무 건전성 분석 / Financial soundness analysis | `apick.dartFinancials()` | `POST /rest/dart_financials` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 기업 스냅샷 / Company snapshot summary

- **하는 일 / Purpose**: 기업 스냅샷 / Company snapshot summary. REST `POST /rest/dart_company`, 30P / 30 P.
- **필수 입력 / Required input**: `corpCode`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/dart_disclosure \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"corpCode":"sample-corpCode","startDate":"sample-startDate"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `corpCode` | string | 필수 / Required | 기업 고유번호 8자리 | 8-digit company unique number |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "company": {}
  },
  "api": {
    "cost": 30,
    "success": true,
    "ms": 240
  }
}
```

### 공시 이벤트 분석 / Disclosure event analysis

- **하는 일 / Purpose**: 공시 이벤트 분석 / Disclosure event analysis. REST `POST /rest/dart_disclosure`, 50P / 50 P.
- **필수 입력 / Required input**: -.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/dart_financials \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"corpCode":"sample-corpCode","bsnsYear":"sample-bsnsYear"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `corpCode` | string | 선택 / Optional | 기업 고유번호 8자리 | 8-digit company unique number |
| `startDate` | string | 선택 / Optional | 조회 시작일(YYYYMMDD) | Lookup start date (YYYYMMDD) |
| `endDate` | string | 선택 / Optional | 조회 종료일(YYYYMMDD) | Lookup end date (YYYYMMDD) |
| `pblntfTy` | string | 선택 / Optional | 공시 유형 코드(A 정기·B 주요사항·C 발행·D 지분·E 기타 등) | Disclosure type code (A periodic, B major matters, C issuance, D equity, E other, etc.) |
| `pageNo` | number | 선택 / Optional | 페이지(기본 1) | Page (default 1) |
| `numOfRows` | number | 선택 / Optional | 결과 수(기본 10, 최대 100) | Number of results (default 10, maximum 100) |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "items": [],
    "totalCount": 0,
    "pageNo": 1,
    "numOfRows": 10
  },
  "api": {
    "cost": 50,
    "success": true,
    "ms": 300
  }
}
```

### 재무 건전성 분석 / Financial soundness analysis

- **하는 일 / Purpose**: 재무 건전성 분석 / Financial soundness analysis. REST `POST /rest/dart_financials`, 50P / 50 P.
- **필수 입력 / Required input**: `corpCode`, `bsnsYear`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `corpCode` | string | 필수 / Required | 기업 고유번호 8자리 | 8-digit company unique number |
| `bsnsYear` | string | 필수 / Required | 사업연도(YYYY, 2015년 이후) | Fiscal year (YYYY, 2015 or later) |
| `reprtCode` | string | 선택 / Optional | 보고서 구분(11011 사업·11012 반기·11013 1분기·11014 3분기, 기본 사업) | Report type (11011 annual, 11012 half-year, 11013 Q1, 11014 Q3; default annual) |
| `fsDiv` | string | 선택 / Optional | 연결(CFS)/개별(OFS) 구분(기본 CFS) | Consolidated (CFS) / separate (OFS) distinction (default CFS) |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "items": [],
    "totalCount": 0,
    "pageNo": 1,
    "numOfRows": 10
  },
  "api": {
    "cost": 50,
    "success": true,
    "ms": 410
  }
}
```


