# 1원 인증 계좌 소유 확인 (Korean 1 won account ownership verification)

**1원을 보내 계좌 소유를 확인하는 1원 인증 API.**

**Verify Korean bank account ownership with a 1 won transfer.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 1원 인증 요청 / One-won transfer verification request | 아래 REST 호출 / use the REST call below | `POST /rest/transfer_1won` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 1원 인증 요청 / One-won transfer verification request

- **하는 일 / Purpose**: 1원 인증 요청 / One-won transfer verification request. REST `POST /rest/transfer_1won`, 60P / 60 P.
- **필수 입력 / Required input**: -.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `account_num` | string | 선택 / Optional | 계좌번호(숫자 8~16자리, 하이픈·공백 없이) | Account number (8~16 digits, no hyphens or spaces) |
| `bank_code` | string | 선택 / Optional | 은행 코드[은행코드 조회] API에서 조회 가능 | Bank code; can be looked up with the [Bank Code Lookup] API |
| `bank_name` | string | 선택 / Optional | 은행명[은행코드 조회] API에서 조회된 이름으로 입력 | Bank name; enter the name returned by the [Bank Code Lookup] API |
| `idempotency_key` | string | 선택 / Optional | 같은 송금을 두 번 하지 않게 하는 요청 키(영문·숫자와 `- _ . :`, 1~80자)인증 1건마다 새 값을 넣고, 응답을 받지 못해 다시 부를 때는 같은 값을 그대로 넣습니다. | Request key that prevents the same transfer from being made twice (letters, digits, and `- _ . :`, 1~80 characters). Use a new value for each verification; when retrying because no response was received, reuse the same value. |

**응답 / Response** — 이 함수는 JSON 본문 또는 파일(PDF·이미지 등)을 돌려줍니다. 항목별 응답 예시는 개발가이드를 참고하세요. / This function returns a JSON body or a file (PDF, image, etc.). See the developer guide for response examples.


