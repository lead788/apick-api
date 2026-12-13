# eKYC 촬영 본인확인 (Korean eKYC selfie and ID verification)

**신분증과 얼굴 촬영으로 비대면 본인확인을 하는 API.**

**Run remote identity verification with an ID photo and a selfie capture.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| eKYC 본인확인 / eKYC identity verification | 아래 REST 호출 / use the REST call below | `POST /rest/kyc_verify` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### eKYC 본인확인 / eKYC identity verification

- **하는 일 / Purpose**: eKYC 본인확인 / eKYC identity verification. REST `POST /rest/kyc_verify`, 200P / 200 P.
- **필수 입력 / Required input**: `session`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `session` | string | 필수 / Required | 촬영 세션 서명(/rest/kyc_session 발급 → /rest/kyc_seal 서명) | Capture session signature (issued by /rest/kyc_session -> signed by /rest/kyc_seal) |
| `threshold` | number | 선택 / Optional | 얼굴 일치 기준 점수 (범위: 0.2 ~ 0.8, 기본값 0.4) | Face match threshold score (range: 0.2 to 0.8, default 0.4) |
| `document_image_url` | string | 선택 / Optional | document_image_url | document_image_url |
| `face_video_url` | string | 선택 / Optional | face_video_url | face_video_url |
| `face_image_url` | string | 선택 / Optional | face_image_url | face_image_url |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "verified": true,
    "result": 1,
    "reason": "MATCH",
    "message": "본인 확인에 성공했습니다.",
    "session_id": "9f2c1b7e0a5d4c3b8e1f6a2d7c0b4e5a",
    "document": {
      "verdict": "pass",
      "reason": "CAMERA_CAPTURE",
      "camera_capture": true,
      "edited": false,
      "screen_capture": false,
      "capture_age_days": 0.1
    },
    "liveness": {
      "verdict": "pass",
      "duration_seconds": 4.2,
      "motion": 0.82,
      "pan_shift": 1.9,
      "failed": [],
      "manual": []
    },
    "face": {
      "verdict": "pass",
      "similarity": 0.612,
      "similarity_avg": 0.55,
      "matched_frames": 4,
      "frames": 5,
      "threshold": 0.4
    },
    "elapsed_ms": 6210,
    "similarity": 0.612,
    "success": 1
  },
  "api": {
    "success": true,
    "cost": 200,
    "ms": 6240,
    "pl_id": 108712
  }
}
```

**오류 응답(요금 차감 없음) / Error responses (not charged)**

| HTTP | `error.code` | 메시지 Message |
| --- | --- | --- |
| 400 | - | 촬영 세션(session)이 없습니다. … |
| 400 | - | 신분증 사진(document_image)이 없습니다. |
| 400 | - | 얼굴 사진 또는 촬영 영상(face_image, face_video)이 없습니다. |
| 413 | - | 얼굴 영상은 30MB, 얼굴 사진은 10MB 이하여야 합니다. |
| 422 | - | 촬영 영상에서 실제 사람의 움직임을 확인하지 못했습니다. … |
| 422 | - | 화면 캡처로 만든 신분증 사진은 판독이 어렵습니다. 실제 문서를 촬영해 올려 주세요. … |
| 422 | - | 이미 사용했거나 만료된 촬영 세션입니다. … |
| 422 | - | 신분증 사진과 촬영한 얼굴이 일치하지 않습니다. |
| 424 | - | 본인 확인 서비스가 잠시 멈췄습니다. 잠시 뒤 다시 시도해 주세요. … / 영상 처리 시간이 길어 … |


