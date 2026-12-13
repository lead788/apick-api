# 음성 변조 (Voice changer)

**음성 파일의 목소리를 바꾸는 API.**

**Change the voice in an audio file.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 음성 변조 / Voice modulation processing | 아래 REST 호출 / use the REST call below | `POST /rest/voice_change` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 음성 변조 / Voice modulation processing

- **하는 일 / Purpose**: 음성 변조 / Voice modulation processing. REST `POST /rest/voice_change`, 10P / 10 P.
- **필수 입력 / Required input**: `type`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `type` | string | 필수 / Required | 변조음 타입 (1: 저음, 2: 고음) | Voice-change type (1: low pitch, 2: high pitch) |
| `media_url` | string | 선택 / Optional | media_url | media_url |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `success` | integer | 1이면 변환에 성공한 것입니다. | 1 means the conversion succeeded. |
| `cost` | integer | 이번 요청에서 차감된 포인트입니다. | Points deducted for this request. |
| `ms` | integer | 처리 시간(밀리초)입니다. | Processing time (milliseconds). |
| `video_duration` | number | 올린 파일의 재생시간(초)입니다. 요금 계산 기준입니다. | Duration (seconds) of the uploaded file. It is the billing basis. |

**오류 응답(요금 차감 없음) / Error responses (not charged)**

| HTTP | `error.code` | 메시지 Message |
| --- | --- | --- |
| 400 | - | 입력 항목을 확인해 주세요. |
| 400 | - | 동영상 또는 오디오 형식의 파일을 보내 주세요. |
| 424 | - | 첨부파일을 함께 보내 주세요. |
| 424 | - | 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요. |
| 408 | - | 처리 시간 초과로 실패했습니다. |


