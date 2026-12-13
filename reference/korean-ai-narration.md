# 한국어 AI 내레이션(TTS) 음성 생성 (Korean AI narration text-to-speech)

**한국어 글을 자연스러운 내레이션 음성(MP3)과 자막으로 만드는 API.**

**Turn Korean text into natural narration audio (MP3) with subtitles.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 내레이션 음성 생성 접수 / Narration voice generation job request | `apick.createTtsJob()` | `POST /rest/tts/jobs` |
| 내레이션 작업 상태 조회 / Narration job status lookup | 아래 REST 호출 / use the REST call below | `GET /rest/tts/jobs/{job_id}` |
| 완성된 MP3 음성 내려받기 / Download completed MP3 audio | 아래 REST 호출 / use the REST call below | `GET /rest/tts/jobs/{job_id}/result` |
| 완성된 자막(ASS) 내려받기 / Download completed subtitles (ASS) | 아래 REST 호출 / use the REST call below | `GET /rest/tts/jobs/{job_id}/subtitles` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 내레이션 음성 생성 접수 / Narration voice generation job request

- **하는 일 / Purpose**: 내레이션 음성 생성 접수 / Narration voice generation job request. REST `POST /rest/tts/jobs`, 글자 수 기준 견적, 실제 사용량만 차감 / 글자 수 기준 견적, 실제 사용량만 차감.
- **필수 입력 / Required input**: - (조건부 입력 있음 / has conditional inputs).

**REST 호출 예 / REST example**

```bash
curl "https://apick.app/rest/tts/jobs/JOB_ID" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `text` | string | 조건부 / Conditional | 읽을 대본입니다. `text`와 `utterances` 중 하나만 보냅니다. | Script to read. Send only one of `text` and `utterances`. |
| `voice_id` | string | 선택 / Optional | 목소리 ID입니다. 생략하면 엔진 기본 목소리입니다. | Voice ID. If omitted, the engine's default voice is used. |
| `style` | string | 선택 / Optional | 낭독 스타일 문장(최대 1,000자)입니다. | Reading style sentence (up to 1,000 characters). |
| `emotion` | string | 선택 / Optional | 감정 표현입니다. 허용값은 위 옵션 표를 보세요. | Emotion expression. See the options table above for allowed values. |
| `tone` | string | 선택 / Optional | 용도·톤입니다. | Purpose and tone. |
| `accent` | string | 선택 / Optional | 억양입니다. 기본 `standard`. | Accent. Default `standard`. |
| `pace` | number | 선택 / Optional | 말 속도 배율 0.5~2.0, 기본 1. | Speech rate multiplier, 0.5 to 2.0, default 1. |
| `pitch` | number | 선택 / Optional | 음높이 -12~12 반음, 기본 0. | Pitch, -12 to 12 semitones, default 0. |
| `volume_gain_db` | number | 선택 / Optional | 음량 보정 -12~12 dB, 기본 0. | Volume adjustment, -12 to 12 dB, default 0. |
| `normalize_text` | boolean | 선택 / Optional | 표기 정규화 사용 여부입니다. 기본 `true`. | Whether to use notation normalization. Default `true`. |
| `multi_speaker` | boolean | 선택 / Optional | `true`이면 `speakers`의 화자 2명 이상으로 대화를 만듭니다. JSON 본문으로 보내세요. | If `true`, creates a conversation with 2 or more speakers from `speakers`. Send as a JSON body. |
| `speakers` | object | 선택 / Optional | 화자 이름 → `{voice_id, style, emotion, tone, accent, pace, pitch, volume_gain_db}`. 최대 8명. JSON 본문으로 보내세요. | Speaker name -> `{voice_id, style, emotion, tone, accent, pace, pitch, volume_gain_db}`. Up to 8 speakers. Send as a JSON body. |
| `utterances` | array | 조건부 / Conditional | 발화 목록(1~100개)입니다. `text`와 함께 보내지 않습니다. | List of utterances (1 to 100). Do not send together with `text`. |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "job_id": "7f7e43f578cd459db04696416435c789",
    "status": "completed",
    "voice_id": "Kore",
    "character_count": 14,
    "synthesis": {
      "engine": "gemini",
      "voice_id": "Kore",
      "age_verified": false
    },
    "normalization": {
      "enabled": true,
      "run_id": "run_example",
      "status": "succeeded",
      "skill_id": "korean-text-normalize"
    },
    "billing": {
      "status": "captured",
      "synthesis": 3,
      "skill": 22,
      "total": 25,
      "reserved": 0,
      "refunded": 0,
      "released": 100,
      "currency": "POINT"
    },
    "result_available": true,
    "subtitles_available": true,
    "subtitles_failed": false,
    "expires_at": "2026-10-06T00:00:00.000Z"
  },
  "api": {
    "success": true,
    "cost": 0
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data` | object | 작업 정보 | Job information |
| `data.job_id` | string | 32자리 작업 ID입니다. 조회·취소·다운로드 주소에 넣습니다. | 32-character job ID. Use it in the status, cancel, and download URLs. |
| `data.status` | string | waiting, processing, completed, cancelled, failed 중 하나입니다. | One of waiting, processing, completed, cancelled, failed. |
| `data.voice_id` | string | 요청한 기본 목소리 ID입니다. | Requested default voice ID. |
| `data.character_count` | integer | 과금 기준 글자 수입니다. | Number of characters used for billing. |
| `data.synthesis` | object | 합성 정보입니다. engine(gemini·openai), 실제 사용한 voice_id, 연령대 확인 여부 age_verified가 담깁니다. | Synthesis info. Contains engine (gemini·openai), the voice_id actually used, and age_verified (whether the age group was confirmed). |
| `data.normalization` | object | 표기 정규화 정보입니다. enabled, status(정규화를 끄면 skipped)가 담깁니다. | Text normalization info. Contains enabled and status (skipped when normalization is off). |
| `data.billing` | object | 정산 정보입니다. synthesis(합성) + skill(정규화) = total. reserved는 아직 확정하지 않은 예약금, released는 쓰지 않아 풀린 예약금, refunded는 확정 후 환불액입니다. 사용량 확인이 끝나지 않으면 st... | Settlement info. synthesis + skill (normalization) = total. reserved is the hold not yet finalized, released is the hold freed because it was not used, and refunded is the amount refunded after finalization. If usage verification has not finished, st... |
| `data.result_available` | boolean | MP3를 내려받을 수 있으면 true입니다. | true if the MP3 can be downloaded. |
| `data.subtitles_available` | boolean | ASS 자막을 내려받을 수 있으면 true입니다. | true if the ASS subtitles can be downloaded. |
| `data.subtitles_failed` | boolean | 음성은 만들었지만 자막을 만들지 못해 MP3만 제공하고 완료했으면 true입니다. 이때 자막 다운로드는 TTS_SUBTITLES_UNAVAILABLE로 중단됩니다. | true if the audio was created but subtitles could not be, so the job completed with MP3 only. In this case the subtitle download fails with TTS_SUBTITLES_UNAVAILABLE. |
| `data.subtitles_failure_code` | string | subtitles_failed가 true일 때만 담기며 값은 TTS_SUBTITLES_UNAVAILABLE입니다. | Only present when subtitles_failed is true; the value is TTS_SUBTITLES_UNAVAILABLE. |
| `data.expires_at` | string | 결과 보관 만료 시각(UTC)입니다. | Result retention expiry time (UTC). |
| `data.failure_code` | string | failed일 때만 담기는 실패 코드입니다. | Failure code, present only when failed. |

### 내레이션 작업 상태 조회 / Narration job status lookup

- **하는 일 / Purpose**: 내레이션 작업 상태 조회 / Narration job status lookup. REST `GET /rest/tts/jobs/{job_id}`, 개발가이드 참고 / See guide.
- **필수 입력 / Required input**: `job_id`.

**REST 호출 예 / REST example**

```bash
curl "https://apick.app/rest/tts/jobs/JOB_ID/result" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `job_id` | string | 필수 / Required | 접수 응답의 job_id 입니다. | job_id from the submission response. |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.

### 완성된 MP3 음성 내려받기 / Download completed MP3 audio

- **하는 일 / Purpose**: 완성된 MP3 음성 내려받기 / Download completed MP3 audio. REST `GET /rest/tts/jobs/{job_id}/result`, 개발가이드 참고 / 개발가이드 참고.
- **필수 입력 / Required input**: `job_id`.

**REST 호출 예 / REST example**

```bash
curl "https://apick.app/rest/tts/jobs/JOB_ID/subtitles" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `job_id` | string | 필수 / Required | 접수 응답의 job_id 입니다. | job_id from the submission response. |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "job_id": "7f7e43f578cd459db04696416435c789",
    "status": "completed",
    "voice_id": "Kore",
    "character_count": 14,
    "synthesis": {
      "engine": "gemini",
      "voice_id": "Kore",
      "age_verified": false
    },
    "normalization": {
      "enabled": true,
      "run_id": "run_example",
      "status": "succeeded",
      "skill_id": "korean-text-normalize"
    },
    "billing": {
      "status": "captured",
      "synthesis": 3,
      "skill": 22,
      "total": 25,
      "reserved": 0,
      "refunded": 0,
      "released": 100,
      "currency": "POINT"
    },
    "result_available": true,
    "subtitles_available": true,
    "subtitles_failed": false,
    "expires_at": "2026-10-06T00:00:00.000Z"
  },
  "api": {
    "success": true,
    "cost": 0
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data` | object | 작업 정보 | Job information |
| `data.job_id` | string | 32자리 작업 ID입니다. 조회·취소·다운로드 주소에 넣습니다. | 32-character job ID. Use it in the status, cancel, and download URLs. |
| `data.status` | string | waiting, processing, completed, cancelled, failed 중 하나입니다. | One of waiting, processing, completed, cancelled, failed. |
| `data.voice_id` | string | 요청한 기본 목소리 ID입니다. | Requested default voice ID. |
| `data.character_count` | integer | 과금 기준 글자 수입니다. | Number of characters used for billing. |
| `data.synthesis` | object | 합성 정보입니다. engine(gemini·openai), 실제 사용한 voice_id, 연령대 확인 여부 age_verified가 담깁니다. | Synthesis info. Contains engine (gemini·openai), the voice_id actually used, and age_verified (whether the age group was confirmed). |
| `data.normalization` | object | 표기 정규화 정보입니다. enabled, status(정규화를 끄면 skipped)가 담깁니다. | Text normalization info. Contains enabled and status (skipped when normalization is off). |
| `data.billing` | object | 정산 정보입니다. synthesis(합성) + skill(정규화) = total. reserved는 아직 확정하지 않은 예약금, released는 쓰지 않아 풀린 예약금, refunded는 확정 후 환불액입니다. 사용량 확인이 끝나지 않으면 st... | Settlement info. synthesis + skill (normalization) = total. reserved is the hold not yet finalized, released is the hold freed because it was not used, and refunded is the amount refunded after finalization. If usage verification has not finished, st... |
| `data.result_available` | boolean | MP3를 내려받을 수 있으면 true입니다. | true if the MP3 can be downloaded. |
| `data.subtitles_available` | boolean | ASS 자막을 내려받을 수 있으면 true입니다. | true if the ASS subtitles can be downloaded. |
| `data.subtitles_failed` | boolean | 음성은 만들었지만 자막을 만들지 못해 MP3만 제공하고 완료했으면 true입니다. 이때 자막 다운로드는 TTS_SUBTITLES_UNAVAILABLE로 중단됩니다. | true if the audio was created but subtitles could not be, so the job completed with MP3 only. In this case the subtitle download fails with TTS_SUBTITLES_UNAVAILABLE. |
| `data.subtitles_failure_code` | string | subtitles_failed가 true일 때만 담기며 값은 TTS_SUBTITLES_UNAVAILABLE입니다. | Only present when subtitles_failed is true; the value is TTS_SUBTITLES_UNAVAILABLE. |
| `data.expires_at` | string | 결과 보관 만료 시각(UTC)입니다. | Result retention expiry time (UTC). |
| `data.failure_code` | string | failed일 때만 담기는 실패 코드입니다. | Failure code, present only when failed. |

### 완성된 자막(ASS) 내려받기 / Download completed subtitles (ASS)

- **하는 일 / Purpose**: 완성된 자막(ASS) 내려받기 / Download completed subtitles (ASS). REST `GET /rest/tts/jobs/{job_id}/subtitles`, 개발가이드 참고 / 개발가이드 참고.
- **필수 입력 / Required input**: `job_id`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `job_id` | string | 필수 / Required | 접수 응답의 job_id 입니다. | job_id from the submission response. |

**응답 샘플 / Sample response** — 값은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Values are fictional examples from the developer guide; personal data and keys are masked. Real values depend on the target and your account.

```json
{
  "data": {
    "job_id": "7f7e43f578cd459db04696416435c789",
    "status": "completed",
    "voice_id": "Kore",
    "character_count": 14,
    "synthesis": {
      "engine": "gemini",
      "voice_id": "Kore",
      "age_verified": false
    },
    "normalization": {
      "enabled": true,
      "run_id": "run_example",
      "status": "succeeded",
      "skill_id": "korean-text-normalize"
    },
    "billing": {
      "status": "captured",
      "synthesis": 3,
      "skill": 22,
      "total": 25,
      "reserved": 0,
      "refunded": 0,
      "released": 100,
      "currency": "POINT"
    },
    "result_available": true,
    "subtitles_available": true,
    "subtitles_failed": false,
    "expires_at": "2026-10-06T00:00:00.000Z"
  },
  "api": {
    "success": true,
    "cost": 0
  }
}
```

**응답 필드 / Response fields** (주요 항목 / main fields)

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data` | object | 작업 정보 | Job information |
| `data.job_id` | string | 32자리 작업 ID입니다. 조회·취소·다운로드 주소에 넣습니다. | 32-character job ID. Use it in the status, cancel, and download URLs. |
| `data.status` | string | waiting, processing, completed, cancelled, failed 중 하나입니다. | One of waiting, processing, completed, cancelled, failed. |
| `data.voice_id` | string | 요청한 기본 목소리 ID입니다. | Requested default voice ID. |
| `data.character_count` | integer | 과금 기준 글자 수입니다. | Number of characters used for billing. |
| `data.synthesis` | object | 합성 정보입니다. engine(gemini·openai), 실제 사용한 voice_id, 연령대 확인 여부 age_verified가 담깁니다. | Synthesis info. Contains engine (gemini·openai), the voice_id actually used, and age_verified (whether the age group was confirmed). |
| `data.normalization` | object | 표기 정규화 정보입니다. enabled, status(정규화를 끄면 skipped)가 담깁니다. | Text normalization info. Contains enabled and status (skipped when normalization is off). |
| `data.billing` | object | 정산 정보입니다. synthesis(합성) + skill(정규화) = total. reserved는 아직 확정하지 않은 예약금, released는 쓰지 않아 풀린 예약금, refunded는 확정 후 환불액입니다. 사용량 확인이 끝나지 않으면 st... | Settlement info. synthesis + skill (normalization) = total. reserved is the hold not yet finalized, released is the hold freed because it was not used, and refunded is the amount refunded after finalization. If usage verification has not finished, st... |
| `data.result_available` | boolean | MP3를 내려받을 수 있으면 true입니다. | true if the MP3 can be downloaded. |
| `data.subtitles_available` | boolean | ASS 자막을 내려받을 수 있으면 true입니다. | true if the ASS subtitles can be downloaded. |
| `data.subtitles_failed` | boolean | 음성은 만들었지만 자막을 만들지 못해 MP3만 제공하고 완료했으면 true입니다. 이때 자막 다운로드는 TTS_SUBTITLES_UNAVAILABLE로 중단됩니다. | true if the audio was created but subtitles could not be, so the job completed with MP3 only. In this case the subtitle download fails with TTS_SUBTITLES_UNAVAILABLE. |
| `data.subtitles_failure_code` | string | subtitles_failed가 true일 때만 담기며 값은 TTS_SUBTITLES_UNAVAILABLE입니다. | Only present when subtitles_failed is true; the value is TTS_SUBTITLES_UNAVAILABLE. |
| `data.expires_at` | string | 결과 보관 만료 시각(UTC)입니다. | Result retention expiry time (UTC). |
| `data.failure_code` | string | failed일 때만 담기는 실패 코드입니다. | Failure code, present only when failed. |


