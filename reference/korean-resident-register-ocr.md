# 주민등록등본 텍스트 추출(OCR) (Korean resident register OCR)

**주민등록등본 이미지에서 글자를 추출하는 API.**

**Extract text from a resident register copy image.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 주민등록등본 텍스트 추출 / Resident registration copy text extraction | 아래 REST 호출 / use the REST call below | `POST /rest/ocr_identi4` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 주민등록등본 텍스트 추출 / Resident registration copy text extraction

- **하는 일 / Purpose**: 주민등록등본 텍스트 추출 / Resident registration copy text extraction. REST `POST /rest/ocr_identi4`, 12P / 12 P.
- **필수 입력 / Required input**: -.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `image_url` | string | 선택 / Optional | image_url | image_url |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "result": {
      "name": "홍길동",
      "doc_num1": "1234",
      "doc_num2": "5678",
      "doc_num3": "9012",
      "doc_num4": "3456",
      "type": 1
    },
    "raw_text": "주민등록표\n(등본)\n…\n문서확인번호 : 1234-5678-9012-3456\n신청인 : 홍길동\n…",
    "success": 1
  },
  "api": {
    "success": true,
    "cost": 12,
    "ms": 591,
    "pl_id": 335
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data.result.name` | string | 신청인 이름입니다. 찾지 못하면 null입니다. | Applicant name. null if not found. |
| `data.result.doc_num1` | string | 문서확인번호 첫째 묶음입니다. 예: 1234-5678-9012-3456이면 1234. | First group of the document verification number. e.g. 1234 for 1234-5678-9012-3456. |
| `data.result.doc_num2` | string | 문서확인번호 둘째 묶음입니다. | Second group of the document verification number. |
| `data.result.doc_num3` | string | 문서확인번호 셋째 묶음입니다. | Third group of the document verification number. |
| `data.result.doc_num4` | string | 문서확인번호 넷째 묶음입니다. | Fourth group of the document verification number. |
| `data.result.type` | integer | 발급 종류입니다. 현재 항상 1입니다. | Issuance type. Currently always 1. |
| `data.raw_text` | string | 이미지에서 읽은 전체 텍스트입니다. 항목이 null일 때 직접 확인하는 용도로 씁니다. | Full text read from the image. Use it to check directly when an item is null. |
| `data.success` | integer | 1이면 판독 성공(과금)입니다. | 1 means reading succeeded (charged). |
| `api.cost` | integer | 차감된 포인트입니다. 실패하면 0입니다. | Points charged. 0 on failure. |
| `data.raw_text` | string | 이미지에서 판독한 전체 텍스트. 이미지 품질과 문서 내용에 따라 빈 문자열일 수 있습니다. | Full text read from the image. May be an empty string depending on image quality and document content. |


