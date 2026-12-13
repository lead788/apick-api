# 택배 배송조회(운송사 자동 인식) (Korean parcel tracking with automatic carrier detection)

**운송장 번호만으로 운송사를 자동으로 찾아 배송 상태를 조회하는 API.**

**Track Korean parcels from the waybill number alone, with automatic carrier detection.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 택배 배송조회(자동) / Parcel tracking lookup (automatic) | `apick.trackParcelAuto()` | `POST /rest/parcel_tracking_auto` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 택배 배송조회(자동) / Parcel tracking lookup (automatic)

- **하는 일 / Purpose**: 택배 배송조회(자동) / Parcel tracking lookup (automatic). REST `POST /rest/parcel_tracking_auto`, 25P / 25 P.
- **필수 입력 / Required input**: `trackingNumber`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `trackingNumber` | string | 필수 / Required | 운송장번호 (택배사 지정 없이 형식만으로 자동 판별) | Tracking number (the carrier is detected automatically from the format alone, without specifying one) |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.


