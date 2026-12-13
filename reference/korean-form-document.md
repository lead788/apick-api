# 서식 자동 작성과 AI 채우기 (Form document auto-fill)

**각종 서식을 입력값으로 자동 작성하고 AI 로 빈칸을 채우는 API.**

**Automatically fill out standard forms from input data and let AI complete the blanks.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 서식 자동 작성 / Automatic form writing | `apick.formDocument()` | `POST /rest/form_document` |
| 서식 AI 채우기 / AI form filling | `apick.formAiFill()` | `POST /rest/form_ai_fill` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 서식 자동 작성 / Automatic form writing

- **하는 일 / Purpose**: 서식 자동 작성 / Automatic form writing. REST `POST /rest/form_document`, 100P / 100 P.
- **필수 입력 / Required input**: `form`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/form_ai_fill \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"form":"sample-form","text":"sample-text"}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `form` | string | 필수 / Required | 서식 키. 아래 200종 표 또는 `/rest/form_list` 에서 고릅니다. | Form key. Choose from the 200-form table below or from `/rest/form_list`. |
| `text` | string | 선택 / Optional | 자유 문장. 최대 20,000자. `라벨: 값` 형태가 아니어도 전화·주소·금액·날짜를 형식으로 인식합니다. | Free text, up to 20,000 characters. Phone numbers, addresses, amounts, and dates are recognized by format even without the `label: value` form. |
| `data` | object | 선택 / Optional | 정형 필드. 같은 키는 `text` 보다 `data` 가 우선합니다. | Structured fields. For the same key, `data` takes precedence over `text`. |
| `format` | string | 선택 / Optional | `pdf`(기본)·`docx`·`hwpx`·`rtf`·`html`·`md`·`txt`·`json`·`xlsx` | `pdf` (default), `docx`, `hwpx`, `rtf`, `html`, `md`, `txt`, `json`, `xlsx` |
| `signature_image` | string | 선택 / Optional | 서명 그림. `data:image/png` 또는 `data:image/jpeg` 의 base64 data URL, 300KB 이하. 서명란에 그대로 들어갑니다. | Signature image. A base64 data URL of `data:image/png` or `data:image/jpeg`, up to 300KB. Placed as-is in the signature field. |
| `stamp_image` | string | 선택 / Optional | 도장·직인 그림. `signature_image` 와 같은 형식·크기 제한입니다. | Seal or stamp image. Same format and size limits as `signature_image`. |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.

### 서식 AI 채우기 / AI form filling

- **하는 일 / Purpose**: 서식 AI 채우기 / AI form filling. REST `POST /rest/form_ai_fill`, 20P / 20 P.
- **필수 입력 / Required input**: `form`, `text`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `form` | string | 필수 / Required | 서식 키. /rest/form_list에서 지원 서식을 확인합니다. | Form key. Check supported forms at /rest/form_list. |
| `text` | string | 필수 / Required | 작성할 상황과 확인된 사실. 최대 3,000자입니다. | Situation and confirmed facts to write about. Up to 3,000 characters. |
| `data` | object | 선택 / Optional | 이미 정한 항목의 값. 해당 서식의 필드 키를 사용하며 직접 지정한 값을 유지합니다. | Values for items already decided. Use the form's field keys; values you specify directly are kept. |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.


