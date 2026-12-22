# apick-api 한국어 가이드

### 자동차등록원부 등본

소유자 본인의 등본은 `requestVehicleRegisterDoc({ name, birthDate, phone, authProvider, carNumber })`로 접수합니다. 간편인증 승인 후 `getVehicleRegisterDoc(transactionId)`의 결과가 준비되면 `data.result.vehicleRegisterDoc`에서 `발급문서`(base64 PDF)와 `문서내용`을 함께 읽습니다. `문서내용.본문`은 등본 텍스트이고, `문서내용.차대번호`는 17자리를 확인한 때에만 제공됩니다. 텍스트가 없거나 추출이 실패해도 원본 PDF는 제공됩니다. 같은 섹션의 `제원`에는 차명·연식으로 찾은 차량 제원(배기량·연료·치수·타이어·휠 등)이 항상 함께 담기며 추가 요금이 없습니다. 해당 차종 제원이 없으면 `제원`만 빠집니다. 등록원부에는 등급이 없어 같은 차명·연식·엔진이라도 순정 타이어가 갈릴 수 있으므로, 한 규격을 확정처럼 주지 않고 `제원.추천타이어`(`{전륜, 후륜, 기준}`), `제원.등급별타이어`(`[{등급, 전륜, 후륜}]`, 규격이 갈릴 때만), `제원.타이어옵션`, `제원.타이어안내`를 함께 줍니다. `추천타이어`를 기본으로 보여 주고 `등급별타이어`에서 사용자가 등급을 고르게 하세요. 등급이 확정된 경우에만 `전륜타이어`·`후륜타이어`가 채워집니다.

## 요청과 응답 형식

SDK의 본문 요청은 모두 `multipart/form-data`입니다. `utterance_ids[0]`처럼 배열을 개별 필드로 전송하며 `Content-Type` 헤더를 직접 지정할 필요가 없습니다. GET 조회는 본문을 보내지 않습니다. 기존 JSON 요청도 서버에서 호환용으로 계속 처리합니다.

SDK는 줄바꿈 문자열을 `__apick_encoding[필드]=base64-utf8` 메타 항목과 함께 보내 원문의 LF·CR을 보존합니다. Excel 셀은 타입 메타 항목을 함께 사용하며 Date는 ISO 문자열, 배열의 빈 칸은 null로 전달합니다.

응답은 서비스별 JSON 또는 파일입니다. 파일 다운로드 실패 시 JSON 오류가 반환될 수 있으며 SDK는 이를 `ApickApiError`로 전달합니다. 직접 REST를 연동할 때는 개발가이드의 OpenAPI 명세와 Postman 컬렉션을 내려받을 수 있습니다. MCP 외부 연결은 기존 JSON-RPC를 사용합니다.

`apick-api`는 에이픽의 주요 REST API를 Node.js에서 간단히 호출하기 위한 공식 SDK입니다. 런타임 의존성이 없으며 ESM, CommonJS, TypeScript를 지원합니다.

## 설치와 인증

```bash
npm install apick-api
```

```js
import { ApickClient } from 'apick-api';

const client = new ApickClient({
  apiKey: process.env.APICK_API_KEY,
  timeoutMs: 60_000
});
```

인증키는 생성자에만 전달하세요. 클라이언트 객체의 열거 가능한 속성에 저장되지 않으며 SDK가 로그로 출력하지 않습니다.

마이페이지의 허용 IP가 공란이면 제한 없이 호출할 수 있습니다. 제한하려면 APICK에 도착하는 공인 IPv4를 단일 주소 또는 CIDR(`/32` 등)로 등록하세요. 저장 즉시 반영되며 별도 동기화는 필요하지 않습니다.

## 조회와 검증

```js
const business = await client.businessDetails('439-87-00761');
const venture = await client.ventureBusiness('4398700761');
const email = await client.validateEmail('sample@example.com');
const phone = await client.validatePhone('01012341234');
const holidays = await client.holidays(2026, 10);
const addresses = await client.searchAddress('가산디지털로', { page: 1 });
```

사업자등록번호의 하이픈은 자동으로 제거합니다. 잘못된 필수값은 네트워크 요청 전에 `TypeError` 또는 `RangeError`로 차단합니다.

## 배송조회

택배사를 알면 지정조회가 더 정확합니다.

```js
const parcel = await client.trackParcel('cj', '123456789012');
```

택배사를 모르면 자동판별 조회를 사용할 수 있습니다.

```js
const parcel = await client.trackParcelAuto('123456789012');
```

## 도메인·검색

```js
const dns = await client.dnsLookup('apick.app');
const location = await client.geolocate('apick.app');
const registration = await client.whois('apick.app');
const web = await client.googleSearch('에이픽 API', { page: 1 });
const images = await client.googleImageSearch('서울 야경', { page: 1 }); // page 1~5
const news = await client.googleNewsSearch('반도체', { page: 1 });
const shopping = await client.googleShoppingSearch('무선 이어폰');
const places = await client.googleMapsSearch('강남역 카페'); // 보통 30~60초
const rank = await client.googleRankCheck('주소 검색 API', 'apick.app'); // 1~100위
```

## SNS 공개 정보

공개 계정의 공개 정보만 제공합니다. 처리에 보통 20~60초가 걸리므로 요청 시간 제한을 100초 이상으로 두세요. 실패한 호출은 과금되지 않습니다.

```js
const instagram = await client.instagramProfile('natgeo');
const post = await client.instagramPost('https://www.instagram.com/p/DeHufcWDCjf/');
const product = await client.amazonProduct('B0BDHWDR12');
const x = await client.xProfile('NASA');
const coupang = await client.coupangProduct('https://www.coupang.com/vp/products/8314992021');
const company = await client.linkedinCompany('https://www.linkedin.com/company/example/');
const job = await client.linkedinJob('https://www.linkedin.com/jobs/view/4001234567/');
```

쿠팡은 상품 번호나 상품 주소(`/vp/products/{번호}`)를 받으며 보통 15~30초, 최대 40초 걸립니다. 링크드인은 회사(`/company/`)·채용공고(`/jobs/view/`) 주소를 받습니다. `tiktokProfile`·`naverShoppingProduct`·`linkedinProfile` 은 2026-11-12 종료됐으며 호출하면 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 다음 메이저 버전에서 메서드를 제거합니다.

## OCR

PNG와 JPEG를 지원하며 최대 크기는 50MB입니다.

```js
const ocr = await client.ocr('./receipt.jpg');
console.log(ocr.data.result.full_text);
```

메모리 데이터에는 파일명과 콘텐츠 타입을 지정할 수 있습니다.

```js
await client.ocr(bytes, {
  filename: 'scan.png',
  contentType: 'image/png'
});
```

## 파일 생성

현재 목소리는 `listGeminiTtsVoices()`와 `listOpenAiTtsVoices()`로 조회합니다. 기존 `TTS_VOICE_IDS`는 폐기된 목소리입니다.


정규화는 기본 켜짐이며 발음을 다듬는 스킬 요금이 추가됩니다. `normalize_text: false`(SDK `normalizeText: false`)로 실행과 요금을 끕니다. 스킬 최종가는 기본요금(판매자 금액·기본 수수료) + 실제 AI 사용료입니다. 정규화 실패는 제작을 중단하며, 서버의 최종 제작 실패는 정규화까지 전액 환불합니다. ASS에는 원문을 표시합니다.

```js
const screenshot = await client.screenshot('https://example.com');
await screenshot.save('./example.jpeg');

// 유튜브 공개 영상: 영상 주소 또는 11자리 영상 ID
const video = await client.youtubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
const tracks = await client.youtubeSubtitleList(video.data.video_id);
// 자동 번역 자막(translated=true)은 유튜브 제한으로 받지 못할 수 있어 수동 자막이나 원어 자동 자막을 고른다.
const track = tracks.data.subtitles[0] || tracks.data.automatic_captions.find(item => !item.translated);
const subtitle = await client.youtubeSubtitle(video.data.video_id, track.lang, { format: 'srt' });
await subtitle.save('./' + subtitle.filename);
await (await client.youtubeThumbnail(video.data.video_id)).save('./thumbnail.jpg');

// 검색·채널·댓글
const found = await client.youtubeSearch('파이썬 기초 강좌', { count: 5, sort: 'views' });
const channel = await client.youtubeChannel('@jocoding', { tab: 'videos', count: 10 });
const comments = await client.youtubeComments(found.data.results[0].id, { count: 20, sort: 'top' });

const created = await client.createTtsJob('오늘의 이야기를 시작합니다.', { voiceId: 'Kore' });
const jobId = created.data.job_id;
let job = await client.getTtsJob(jobId);
while (job.data.status === 'waiting' || job.data.status === 'processing') {
  await new Promise(resolve => setTimeout(resolve, 3000));
  job = await client.getTtsJob(jobId);
}
if (job.data.status === 'completed') {
  const result = await client.downloadTtsResult(jobId);
  await result.save(`./${jobId}.mp3`); // audio/mpeg, 1회만 다운로드 가능
  const subtitles = await client.downloadTtsSubtitles(jobId);
  await subtitles.save(`./${jobId}.ass`); // ASS 자막, 별도 1회 다운로드
}

// 취소는 waiting 또는 processing 상태에서 가능하며 이미 과금된 금액은 환불되지 않습니다.
// MP3와 ASS는 각각 다운로드 시작 시 해당 서버 원본이 즉시 폐기되어 재다운로드할 수 없습니다.

const pdf = await client.htmlToPdf('<h1>보고서</h1>', { pagination: true });
await pdf.save('./report.pdf');

const excel = await client.jsonToExcel([{ item: 'A', count: 3 }], {
  sheetName: '재고'
});
await excel.save('./inventory.xlsx');
```

파일 결과에는 `bytes`, `size`, `filename`, `contentType`, `meta`가 포함됩니다. `save()`는 Node.js에서 파일을 저장하며, `toBlob()`은 웹 표준 `Blob`을 만듭니다.

## 텍스트 AI

```js
const summary = await client.summarize(longText);
const polished = await client.polish(draftText);
```

입력 텍스트는 최대 100,000자입니다.

## 이미지 AI

품질(`quality`)별 장당 고정가입니다. `basic`(기본) 40P, `advanced`(고급) 350P, `premium`(최고급) 1,400P이며 크기와 관계없이 같습니다. 같은 요청을 다시 보내도 결과를 재사용하지 않고 매번 새로 생성·과금합니다. 접수 시 장수만큼 먼저 차감하고 실패한 장은 환급합니다. 이전 요금 정책으로 접수된 작업이 정산 보류(HTTP 202, `billing_status: "pending"`)로 응답하면 `getImageJob(job_id)`로 조회합니다.

```js
const result = await client.generateImages('흰 배경의 제품 사진', {
  imageCount: 4,
  size: '1024x1024',
  outputFormat: 'webp',
  quality: 'advanced'
});

const referenceResult = await client.generateImages('제품 모양과 구도는 유지하고 배경을 햇살 좋은 주방으로 변경', {
  referenceImage: './reference.png',
  referenceFilename: 'reference.png',
  referenceContentType: 'image/png'
});

const job = await client.createImageGenerationJob('가로형 커버 시안', { imageCount: 20, size: '1536x1024' });
const status = await client.getImageJob(job.data.job_id);
```

`imageCount`는 만들 이미지 장수이며 생략하면 1장입니다. 동기 생성·편집은 1~4장, 작업형 생성·편집은 1~50장입니다. 생성에 `referenceImage`를 함께 전달하면 참고 이미지의 구도·색감·제품 형태 등을 프롬프트와 조합할 수 있습니다. 편집은 50MB 이하의 PNG/JPEG/WebP 원본 이미지 한 장과 프롬프트를 받으며 마스크 파일은 지원하지 않습니다. 크기는 `1024x1024`, `1536x1024`, `1024x1536`, `1152x864`, `864x1152` 중에서 선택하고 프롬프트는 최대 28,000자까지 입력할 수 있습니다. 접수 시 이미지 장수×25포인트를 먼저 차감하며 실패한 이미지의 25포인트는 즉시 환급합니다. 접수된 작업은 취소할 수 없습니다. 결과 보관 기간은 완료 후 24시간입니다.

`idempotencyKey`는 같은 요청이 통신 오류로 두 번 전송됐을 때 중복 생성과 중복 과금을 막는 안전번호입니다. 영문·숫자·밑줄·하이픈으로 8~128자를 만들고, 같은 작업을 다시 보낼 때는 같은 값을 사용하세요. 프롬프트나 옵션이 달라진 새 작업에는 새 값을 사용해야 합니다.

지원 메서드: `generateImages`, `editImages`, `createImageGenerationJob`, `createImageEditJob`, `getImageJob`, `downloadImageJobImage`, `downloadImageJobArchive`.

## 응답 구조

JSON 메서드:

```ts
{
  data: unknown;
  meta: {
    cost: number | null;
    durationMs: number | null;
  };
}
```

`meta.cost`는 실제 응답에 포함된 차감 포인트입니다. API별 현재 요금은 에이픽 문서를 확인하세요.

## 신분증 마스킹

```js
const png = await client.maskResidentNumber('./id-card.jpg', { type: 3 });
await png.save('./masked.png');

const result = await client.maskDriverLicense('./license.jpg');
console.log(result.data.result.fields);
```

문서별 메서드는 `maskResidenceCard`, `maskPassport`, `maskIdCard`, `maskDriverLicense`입니다. 글자 판독 불가, 문서 불일치, 처리 실패는 각각 `IDENTITY_TEXT_UNREADABLE`, `IDENTITY_DOCUMENT_MISMATCH`, `IDENTITY_PROCESSING_FAILED`로 `ApickApiError.serviceCode`에 제공됩니다.

`maskResidenceCard`는 외국인등록증·영주증·외국국적동포 국내거소신고증의 앞면 한 장을 지원합니다. 영주증과 외국국적동포 국내거소신고증은 개인정보 마스킹만 지원하며 외국인등록증 진위확인 범위에는 포함되지 않습니다.

## 간편인증 데이터 조회

재직·소득·연금·면허·건강검진·현금영수증·국세 신고내역·주민등록표 발급·민원서류 통합 조회는 본인 간편인증이 필요해 접수(`request*`)와 결과 조회(`get*`)가 나뉩니다.

아래 함수는 7종 모두에 공통으로 사용합니다. 같은 `transactionId`로 순차 조회하며 5→10→20→30초 간격으로 늘린 뒤 30초를 유지합니다. `resultAvailable === true`이면 즉시 결과를 반환합니다. `SUCCESS`는 전체 성공, `PARTIAL_SUCCESS`는 부분 성공이므로 `sources`에서 누락·실패 항목을 확인하세요. `AUTH_REJECTED`·`AUTH_EXPIRED`·`FAILED`는 실패 종료이며, `errorCode: 'RESULT_EXPIRED'`는 결과 보관 기간 만료입니다. 실패·만료 시 자동으로 재접수하지 않습니다.

<!-- simple-auth-polling:start -->
```js
async function pollDataResult(getResult, accepted, { timeoutMs = 600_000 } = {}) {
  const pending = new Set([
    'AUTH_REQUESTED', 'AUTH_WAITING', 'AUTH_COMPLETED', 'COLLECTING', 'COLLECTED'
  ]);
  const failed = new Set(['AUTH_REJECTED', 'AUTH_EXPIRED', 'FAILED']);
  const completed = new Set(['SUCCESS', 'PARTIAL_SUCCESS']);
  const delays = [5_000, 10_000, 20_000, 30_000];
  const deadline = Date.now() + timeoutMs;
  const transactionId = accepted.data.transactionId;
  const stop = code => { throw Object.assign(new Error(code), { code }); };
  let response = accepted;
  let attempt = 0;

  for (;;) {
    const data = response.data;
    if (data.errorCode === 'RESULT_EXPIRED') stop('RESULT_EXPIRED');
    if (failed.has(data.status)) stop(data.errorCode || data.status);
    if (data.resultAvailable === true) {
      if (data.result == null) stop('INVALID_RESULT');
      return response;
    }
    if (completed.has(data.status)) stop('RESULT_NOT_AVAILABLE');
    if (!pending.has(data.status)) stop('UNKNOWN_STATUS');

    const awaitingApproval = ['AUTH_REQUESTED', 'AUTH_WAITING'].includes(data.status);
    const authDeadline = Date.parse(data.expiresAt || accepted.data.expiresAt);
    const limit = awaitingApproval && Number.isFinite(authDeadline)
      ? Math.min(deadline, authDeadline) : deadline;
    const timeoutCode = awaitingApproval && limit === authDeadline
      ? 'AUTH_WAIT_TIMEOUT' : 'CLIENT_POLL_TIMEOUT';
    const remaining = limit - Date.now();
    if (remaining <= 0) stop(timeoutCode);
    await new Promise(resolve => setTimeout(resolve,
      Math.min(delays[Math.min(attempt++, delays.length - 1)], remaining)));
    if (Date.now() >= limit) stop(timeoutCode);
    response = await getResult(transactionId);
  }
}
```
<!-- simple-auth-polling:end -->

`AUTH_REQUESTED`·`AUTH_WAITING`은 사용자 승인을 기다리고, `AUTH_COMPLETED`·`COLLECTING`·`COLLECTED`는 결과가 준비될 때까지 계속 조회합니다. 과금 여부(`charged`, `success`)는 완료 기준이 아닙니다. 인증 대기에만 `expiresAt`을 적용하고 승인 후에는 전체 대기 한도를 적용합니다. 예제의 10분 한도는 클라이언트 정책이며, 진행 중인 호출의 제한 시간은 SDK의 `timeoutMs`로 별도 설정하세요. `AUTH_WAIT_TIMEOUT`·`CLIENT_POLL_TIMEOUT`·`RESULT_NOT_AVAILABLE`·`INVALID_RESULT`·`UNKNOWN_STATUS`는 예제에서 만드는 로컬 오류로, 응답 모순이나 알 수 없는 상태에서 무한 반복하지 않습니다. 통신 오류도 재시도 없이 호출자에게 전달합니다.

<!-- simple-auth-usage:start -->
```js
const accepted = await client.requestDrivingLicense({
  name: '홍길동',
  birthDate: '19900101',
  phone: '01011112222',
  authProvider: 'kakao'
});

try {
  const result = await pollDataResult(id => client.getDrivingLicense(id), accepted);
  if (result.data.status === 'PARTIAL_SUCCESS') console.warn(result.data.sources);
  console.log(result.data.result);
} catch (error) {
  if ((error.serviceCode || error.code) === 'RESULT_EXPIRED') {
    console.error('결과 보관 기간 만료: 사용자 확인 후 새 인증을 요청하세요.');
  } else {
    throw error;
  }
}
```
<!-- simple-auth-usage:end -->

근거: [APICK 개발가이드](https://apick.app/dev_guide/data_health_checkup) · [MCP 3.5.0 상태 계약](https://github.com/lead788/apick-mcp/blob/a803abcb81d07377c85f49bb0b670baf0c17ed04/TOOLS.md)

`authProvider`는 `AUTH_PROVIDERS`(13종: kakao, naver, toss, pass, samsung, kb, shinhan, hana, woori, ibk, nh, kakaobank, banksalad) 중 하나입니다. 요금은 접수할 때 한 번에 모두 결제되고, 결과는 1회 무료, 2회부터 회당 20P입니다. `requestEmployment`는 `insuranceYears`(1~3), `requestPersonalIncome`은 `incomeYears`(1~5), `requestNpsJoinHistory`는 `from`/`to`(`YYYY-MM`) 선택 입력을 받습니다. `requestNpsDeductionCert`는 `years`(1~5), `requestNpsCareerHistory`는 `from`/`to`(`YYYY-MM`) 선택 입력을 받습니다. `requestCashReceiptDeduction`은 `incomeYears`(1~3), `requestTaxReturnHistory`는 `years`(1~10) 선택 입력을 받습니다. 나머지 상품은 `requestDrivingLicense`, `requestHealthCheckup`입니다. 국민연금 증명서 발급 9종(`requestNpsJoinCert`·`requestNpsCareerCert`·`requestNpsLumpSumCert`·`requestNpsRehabilitationCert`·`requestNpsPensionTaxCert`·`requestNpsPensionPaymentCert`·`requestNpsMemberCert`·`requestNpsPaidCert`·`requestNpsContributionUnpaidCert`)은 `purpose`(01~04)·`pdf`(boolean)·`format`(`json`·`pdf`·`both`)을 공통으로 받고, 가입증명·연금산정용·일시금·수급증명은 `lang`(K·E), 원천징수영수증은 `year`, 가입자증명서는 `maskRrn`, 납부확인서는 `workplaceNo`·`fromYear`·`toYear`를 더 받습니다. PDF를 발급하면 결과의 `발급.발급문서`(base64)로 받습니다.

국세청 상품(`requestPersonalIncome`·`requestCashReceiptDeduction`·`requestTaxReturnHistory`·세무 민원증명·증빙서류 묶음·국세 통합 조회)은 간편인증 대신 `certificate: { certFile, keyFile, password }`로 공동인증서를 실어 보낼 수 있습니다. 파일은 `signCert.der`·`signPri.key`를 Buffer·Uint8Array·base64 문자열로 넣고(각 64KB 이하), 법인 인증서면 `businessType: 'corporate'`를 더합니다. 인증서를 미리 등록하지 않아도 되고 휴대폰 승인이 없어 접수 직후 결과를 조회할 수 있으며, 이름·생년월일·휴대전화·인증방식은 보내지 않습니다. 인증서와 비밀번호는 이번 인증에만 쓰이고 보관되지 않습니다. 국세청 밖 상품에 `certificate`를 넣으면 서버를 부르기 전에 `TypeError`가 납니다.

주민등록표등본·초본은 `requestResidentRegistration()`·`requestResidentRegistrationCho()`로 발급하며 주민등록 주소지 `sido`·`sigungu`가 필수입니다. 발급 1건은 80P이고 결과의 `발급문서`는 PDF 원본의 base64, `문서해시`는 그 SHA-256입니다. 민원서류 통합 조회 `requestGov24Bundle()`은 `products`에 고른 상품만 한 번의 인증으로 조회하며, 과금은 고른 상품 단가의 합입니다. 선택 가능한 17개 키는 `GOV24_BUNDLE_PRODUCTS`로 제공하고 `sido`·`sigungu`는 등본·초본을 고를 때만 필요합니다.

한 번의 간편인증으로 여러 조회를 처리하는 묶음 상품도 있습니다. 국민연금 통합 `requestNpsBundle()`은 가입내역·소득공제용 납부확인서·경력이력을 항상 함께 조회하고(`from`/`to` 또는 `years`), 개인 국세 통합 `requestHometaxBundle()`은 `HOMETAX_BUNDLE_PRODUCTS`(9개) 중 `products`로 고른 조회만 실행합니다. 사업자 국세 통합 `requestHometaxBizBundle()`은 `HOMETAX_BIZ_BUNDLE_PRODUCTS`(15개)를 고른 만큼 실행하며, 대표자 본인 확인을 위해 `bind_id` 또는 `agreed: true`가 필요합니다. 과금은 고른 상품 단가의 합(국민연금은 묶음 단가)이고 모두 실패하면 과금되지 않습니다.

경찰청 교통민원 조회 13종(`requestEfine*`/`getEfine*`)은 본인 간편인증에 본인 주민등록번호(`rrn`, 13자리 또는 뒤 7자리)가 더 필요합니다. `requestEfineBundle()` 은 `EFINE_BUNDLE_PRODUCTS` 12개 중 `products` 로 고른 상품만 승인 한 번으로 실행하며 상품당 60P입니다. 서버는 `rrn` 을 암호화해 보관하고 응답에는 싣지 않습니다.

```js
const nps = await client.requestNpsBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', years: 5
});
const tax = await client.requestHometaxBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['personal_income', 'tax_return_history']
});
const biz = await client.requestHometaxBizBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['business_sales', 'etax_status'], business_no: '123-45-67890', agreed: true
});
```

```js
const bundle = await client.requestGov24Bundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['resident_registration', 'resident_registration_cho'],
  sido: '서울특별시', sigungu: '구로구'
});
const issued = await pollDataResult(id => client.getGov24Bundle(id), bundle);
```

세무 민원증명은 `requestIncomeAmountCert`(소득금액증명), `requestPensionCreditCert`(연금보험료등 소득세액 공제확인서), `requestFactCert`(납부내역증명), `requestTaxClearanceCert`(납세증명서)로 발급하며 발급 1건은 60P입니다. 모두 본인명의 발급이고 `year`·`use_purpose`·`submit_to`·`delivery`가 필수이며 `format`(`pdf`·`json`·`both`, 기본 `both`)으로 응답을 고릅니다. `json`·`both` 이면 발급된 PDF를 파싱한 `PDF데이터.필드`가 함께 오고, 표 구조에 따라 일부 필드는 비어 있을 수 있습니다. 결과 본문의 `문서확인번호`·`귀속연도` 같은 값이 정본입니다.

```js
const cert = await client.requestIncomeAmountCert({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  year: '2025', use_purpose: '99', submit_to: '99', delivery: '06', format: 'both'
});
const issuedCert = await pollDataResult(id => client.getIncomeAmountCert(id), cert);
```

증빙서류 묶음 `requestIncomeCertBundle`(소득금액증명·연금보험료등 소득세액 공제확인서)과 `requestBusinessCertBundle`(사업자등록증명·부가가치세 과세표준증명·표준재무제표증명)은 승인 한 번으로 담긴 증명을 함께 발급합니다. 발급 입력은 단건 증명과 같고 결과는 증명마다 `result.incomeAmountCert`처럼 섹션이 따로 옵니다. 요금은 접수할 때 104P·146P를 한 번에 결제하고, 결과는 1회 무료, 2회부터 회당 20P입니다. 사업자 묶음은 `business_no`와 대표자 본인 확인(`agreed: true` 또는 이전 응답의 `bind_id`)이 필요합니다. 일부 증명만 발급되면 `status`가 `PARTIAL_SUCCESS`이며 묶음 결과 단가는 그대로 적용되니 섹션이 비었는지 확인하세요.

```js
const incomeDocs = await client.requestIncomeCertBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  year: '2025', use_purpose: '99', submit_to: '99', delivery: '06', format: 'json'
});
const incomeResult = await pollDataResult(id => client.getIncomeCertBundle(id), incomeDocs);
console.log(incomeResult.data.result.incomeAmountCert?.문서확인번호, incomeResult.data.result.pensionCreditCert?.문서확인번호);
```

## 오류와 재시도

`ApickApiError`에는 공개 오류 정보인 `code`, `serviceCode`, `status`, `message`가 포함됩니다. SDK는 중복 호출과 중복 과금을 방지하기 위해 자동 재시도를 하지 않습니다. 재시도가 필요하면 작업의 멱등성과 오류 코드를 확인한 뒤 애플리케이션에서 명시적으로 결정하세요.
## TTS 이전 버전에서 전환 / TTS migration

기존 APICK 목소리와 자동 전환은 종료되었습니다. `createTtsJob`은 Gemini 기본 목소리 `Kore`를 사용합니다. `getTtsQuality`, `retryTtsJob`, `downloadTtsCandidate`의 기존 경로는 HTTP 409를 반환합니다.

Legacy APICK voices and automatic fallback have retired. `createTtsJob` now defaults to Gemini voice `Kore`. The legacy quality, retry and candidate endpoints return HTTP 409.

## 영상 모델 버전 선택

`version`을 생략하면 Seedance 2.5, Veo 3.1, Kling 3.0을 사용합니다. 버전과 등급을 명시하면 해당 조합으로 생성하며 다른 모델로 자동 대체하지 않습니다. 생성과 상태 응답의 `version`으로 확인할 수 있습니다.

| 제품 | 제공 버전 | 제약과 요금 |
|---|---|---|
| Seedance | 2.5, 2.0(Standard·Fast·Mini), 1.5, 1.0 | [버전별 지원표](https://apick.app/dev_guide/seedancejobs) |
| Veo | 3.1 (Standard, Fast, Lite) | [버전별 지원표](https://apick.app/dev_guide/veojobs) |
| Kling | 3.0, O3, O1, 2.6, 2.5, 2.1, 2.0, 1.6 | [버전별 지원표](https://apick.app/dev_guide/klingjobs) |

등급·해상도·길이·오디오·파일 개수와 초당 포인트는 선택 조합별로 다릅니다. Seedance 2.0은 Standard·Fast·Mini를 제공하며 Mini는 480p·720p와 4~15초를 지원합니다. 무음 전용 모델은 `audio=false`, 오디오 필수 모델은 `audio=true`만 허용합니다. Veo 3.0은 현재 제공하지 않습니다. 지원하지 않는 조합은 접수 전에 거절됩니다.

Seedance 참조 소재 모드는 지원 버전에서 `referenceImages`, `referenceVideos`, `referenceAudios`(MP3·WAV)를 함께 사용할 수 있습니다.

```js
const job = await client.createVideoJob("kling", "A boat crossing the sea", {
  version: "1.6", tier: "std", mode: "text", duration: 5, audio: false,
  idempotencyKey: "boat-video-0001"
});
const status = await client.getVideoJob("kling", job.data.job_id);
if (status.data.status === "completed") {
  await (await client.downloadVideoResult("kling", job.data.job_id)).save("boat.mp4");
}
```

## 상품별 조회 가이드

상품별 간편인증 조회 가이드에는 조회 데이터, 활용 사례와 자주 묻는 질문이 있습니다. 인증 요청은 해당 상품의 자료를 조회하기 위한 단계이며 결과 조회용 transactionId를 반환합니다. 요청·응답 계약과 인증 방식은 동일합니다. [공통 인증 흐름](https://apick.app/dev_guide/data)에서 절차와 오류 처리를 확인하세요.


TTS: [Gemini·ChatGPT·정규화 / engines and normalization](tts.md). `createOpenAiTtsJob`, `listOpenAiTtsVoices`, `getTtsOptions`를 포함한 최신 계약입니다.


## 리퀘오 이전 / Move to REQEO

스킬 판매·실행은 [리퀘오 REQEO](https://reqeo.com/dev_guide/skills)로 이전했습니다. 계정·포인트·인증키는 별개입니다. 이 SDK의 기존 스킬 메서드는 요청을 보내지 않고 `SKILLS_MOVED`(410)를 반환합니다. 에이픽 인증키를 리퀘오에 보내지 마세요. 일반 API·TTS·설치형 에이전트는 계속 지원합니다.

## 문서 작성과 DOCX

문서 만들기·목록·열기·수정·삭제·견적은 무료입니다. 공개 API의 에이픽에이전트 작성은 성공한 요청당 20P이며, 웹 무료 체험과 별도입니다. DOCX는 최초 100P, 같은 문서의 구매한 내용은 보관기간 내 재다운로드가 무료입니다. 출력 내용이 달라지면 다음 다운로드에 100P가 차감됩니다. 최초 저장 또는 마지막 실제 수정·성공한 다운로드부터 14일간 보관하며, 조회와 동일 내용 저장은 기한을 연장하지 않습니다.

메서드: `documentCreate`, `documentList`, `documentGet`, `documentUpdate`, `documentDelete`, `documentAiWrite`, `documentQuote`, `documentDownload`. 모든 메서드는 옵션 객체를 받으며 `documentList()`는 인자를 생략할 수 있습니다. [실행 예제](../examples/documents.mjs)를 참고하세요.

만들기·수정·AI·다운로드에는 `request_id`를 전달하고 같은 요청을 재시도할 때 같은 값을 사용합니다. 수정에는 읽은 `version`, 다운로드에는 견적의 `version`과 `content_hash`가 필요합니다. 충돌 응답을 받으면 문서를 다시 읽거나 사본으로 저장하세요. AI 결과는 제안이며 자동 저장되지 않습니다.

`content`는 `{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'본문'}]}]}` 구조입니다. 표·목록·이미지·명시적 페이지 나누기도 지원합니다. 서명·도장·이미지를 글자 사이에 넣으려면 문단 안에 `{type:'inlineImage',attrs:{src:'data:image/png;base64,...',kind:'stamp',layout:'front',width:64}}` 노드를 넣습니다. `kind`는 `signature`·`stamp`·`image`, `layout`은 `inline`(글자처럼 취급)·`front`(글자 위에 표시)이며 PNG·JPEG 2MB 이하, 문서당 12개까지입니다. 자세한 제한과 요청 필드는 [문서 개발가이드](https://apick.app/dev_guide/document_create)를 확인하세요.

### 서식 자동작성 — 준비중 서식

`formList`·`formFields` 결과의 서식마다 `status`(`'서비스'`·`'준비중'`)와 `available`(boolean)이 있습니다. 실제로 통용되는 양식을 확인하는 중인 서식은 `available: false`이며, 이 서식으로 `formDocument`를 부르면 `ApickApiError`(`serviceCode` `FORM_PREPARING`)가 나고 포인트는 차감되지 않습니다. `formBundle`은 준비중 서식을 ZIP의 `_index.txt`에 실패로 적고 과금하지 않으며, 나머지 서식은 그대로 만듭니다. 문서를 만들기 전에 `available`이 `true`인 서식을 고르세요.

```js
const list = await client.formList({ keyword: '재직' });
const usable = list.data.result.forms.filter((form) => form.available);
```

## 핵심 문서 작성·검증

핵심 30종의 목적·필수 항목은 `documentTemplates`로 검색하고 `documentTemplate`로 판본을 선택합니다. `documentWorkflowQuote` → `documentWorkflowStart` → `documentWorkflowGet` → `documentWorkflowAnswer` → `documentWorkflowApply` 순서로 작성합니다. 각 단계 `max_points`와 최초 `total_max_points`를 지정하며 후속 단계는 총 한도를 상속합니다. 추가 답변은 새 요청 ID와 단계별 동의가 필요합니다. `documentWorkflowCancel`은 미완료 작업을 취소합니다. 재시도는 같은 요청 ID와 본문을 재사용하세요.

`documentAssist`의 `history`에 같은 대화의 앞선 말(`{role, text}` 최근 8개)을 넣으면 이미 말한 값을 다시 묻지 않고 채웁니다. `document.form`과 다른 서식을 이름으로 요청하면 값을 채우기 전에 `switch: true` 응답으로 전환 여부를 먼저 묻고, 이 확인은 차감하지 않습니다.

`documentAssist`·`documentReview`는 작성 보조·검토, `documentAttachmentList/Add/Remove`는 첨부 관리입니다. 첨부 대조는 `action: 'attachment_review'`, `document_id`, `version`으로 별도 견적·접수하며 파일당 20P입니다. 이 대조는 작성 흐름과 별도의 예산입니다. 읽지 못한 이미지·개체는 검증 완료로 표시하지 않습니다.

저장 후 `documentVerify`로 근거·계산·공식 요건을 확인하고, 차단 항목이 없을 때 반환된 `verification_hash`와 현재 `version`으로 `documentFinalize`를 호출합니다. 자료와 일치함은 실재나 법적 효력 보증이 아닙니다. 수정하면 다시 검증해야 합니다. `documentDownloadPdf`·`documentDownloadBundle`은 DOCX와 같은 구매 권리를 사용합니다. 기존 8개 메서드는 그대로 유지합니다.
