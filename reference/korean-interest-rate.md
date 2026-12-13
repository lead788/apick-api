# 대출·국제 금리 조회 (Korean loan and international interest rates)

**대출금리와 국제 금리를 조회하는 API.**

**Look up Korean loan interest rates and international benchmark rates.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 대출금리 조회 / Loan interest rate lookup | 아래 REST 호출 / use the REST call below | `POST /rest/loan_interest_rate` |
| 국제금리 조회 / International interest rate lookup | 아래 REST 호출 / use the REST call below | `POST /rest/intl_interest_rate` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 대출금리 조회 / Loan interest rate lookup

- **하는 일 / Purpose**: 대출금리 조회 / Loan interest rate lookup. REST `POST /rest/loan_interest_rate`, 10P / 10 P.
- **필수 입력 / Required input**: -.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/intl_interest_rate \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"date":"sample-date"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `date` | string | 선택 / Optional | 조회할 날짜입니다. `YYYYMMDD`(예: `20261114`) 또는 `YYYY-MM-DD`로 보냅니다. 생략하면 오늘이고, 미래 날짜는 받지 않습니다. | Date to look up. Send as `YYYYMMDD` (e.g., `20261114`) or `YYYY-MM-DD`. Defaults to today if omitted; future dates are not accepted. |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "date": "2026-11-14",
    "as_of_date": "2026-11-14",
    "count": 41,
    "rates": [
      {
        "term": "수은채 유통수익률 1개월",
        "rate": 3.17
      },
      {
        "term": "1년",
        "rate": 3.9
      }
    ],
    "success": 1
  },
  "api": {
    "success": true,
    "cost": 10,
    "ms": 288,
    "pl_id": 1252135
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data.date` | string | 요청한 날짜 YYYY-MM-DD입니다. | Date requested, YYYY-MM-DD. |
| `data.as_of_date` | string | 실제 고시일 YYYY-MM-DD입니다. 요청일이 주말·공휴일이면 직전 영업일입니다. | Actual announcement date, YYYY-MM-DD. If the requested date is a weekend or holiday, it is the previous business day. |
| `data.count` | integer | rates에 담긴 금리 개수입니다. | Number of interest rates in rates. |
| `data.rates[]` | array | 대출기간별 금리 목록입니다. | List of interest rates by loan term. |
| `data.rates[].term` | string | 대출기간입니다. 예: 1년, 3년, 수은채 유통수익률 6개월. | Loan term. Example: 1년, 3년, 수은채 유통수익률 6개월. |
| `data.rates[].rate` | number | 그 기간의 금리(%)입니다. | Interest rate (%) for that term. |
| `data.success` | integer | 1이면 정상 조회입니다. | 1 means a normal lookup. |
| `api.cost` | integer | 차감된 포인트입니다. 실패하면 0 입니다. | Points charged. 0 on failure. |

### 국제금리 조회 / International interest rate lookup

- **하는 일 / Purpose**: 국제금리 조회 / International interest rate lookup. REST `POST /rest/intl_interest_rate`, 10P / 10 P.
- **필수 입력 / Required input**: -.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `date` | string | 선택 / Optional | 조회할 날짜입니다. `YYYYMMDD`(예: `20261114`) 또는 `YYYY-MM-DD`로 보냅니다. 생략하면 오늘이고, 미래 날짜는 받지 않습니다. | Date to look up. Send as `YYYYMMDD` (e.g., `20261114`) or `YYYY-MM-DD`. Defaults to today if omitted; future dates are not accepted. |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "date": "2026-11-14",
    "as_of_date": "2026-11-14",
    "count": 27,
    "rates": [
      {
        "currency": "USD",
        "term": "SOFR 익일물",
        "rate": 3.9
      },
      {
        "currency": "EUR",
        "term": "ESTR 익일물",
        "rate": 2.443
      }
    ],
    "success": 1
  },
  "api": {
    "success": true,
    "cost": 10,
    "ms": 301,
    "pl_id": 1252136
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data.date` | string | 요청한 날짜 YYYY-MM-DD입니다. | Date requested, YYYY-MM-DD. |
| `data.as_of_date` | string | 실제 고시일 YYYY-MM-DD입니다. 요청일이 주말·공휴일이면 직전 영업일입니다. | Actual announcement date, YYYY-MM-DD. If the requested date is a weekend or holiday, it is the previous business day. |
| `data.count` | integer | rates에 담긴 금리 개수입니다. | Number of interest rates in rates. |
| `data.rates[]` | array | 통화·기간별 금리 목록입니다. | List of interest rates by currency and term. |
| `data.rates[].currency` | string | 통화 코드입니다. 예: USD, EUR, JPY. | Currency code. Example: USD, EUR, JPY. |
| `data.rates[].term` | string | 기간 또는 금리 종류입니다. 예: SOFR 익일물, EURIBOR1개월, 3년. | Term or rate type. Example: SOFR 익일물, EURIBOR1개월, 3년. |
| `data.rates[].rate` | number | 그 기간의 금리(%)입니다. | Interest rate (%) for that term. |
| `data.success` | integer | 1이면 정상 조회입니다. | 1 means a normal lookup. |
| `api.cost` | integer | 차감된 포인트입니다. 실패하면 0 입니다. | Points charged. 0 on failure. |


