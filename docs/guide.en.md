# apick-api English guide

### Vehicle register

Call `requestVehicleRegisterDoc({ name, birthDate, phone, authProvider, carNumber })` for an owner’s vehicle. After approval, poll `getVehicleRegisterDoc(transactionId)` until the result is available. Read `data.result.vehicleRegisterDoc.발급문서` for the base64 PDF and `문서내용` in the same section for its text (`본문`) and printed vehicle fields. The optional `차대번호` contains a full 17-character VIN only when readable. If extraction fails or the PDF has no text, the original PDF is still returned. The same section always includes `제원` (vehicle specifications such as displacement, fuel, dimensions, tires and wheels) found from the model name and year, at no extra charge; only `제원` is omitted when the model is not found. The register has no trim, so cars of the same model, year and engine can have different factory tires. Instead of presenting one size as certain, the result also carries `제원.추천타이어` (`{전륜, 후륜, 기준}`), `제원.등급별타이어` (`[{등급, 전륜, 후륜}]`, only when sizes differ), `제원.타이어옵션` and `제원.타이어안내`. Show `추천타이어` by default and let the user pick a trim from `등급별타이어`. `전륜타이어` and `후륜타이어` are filled only when the trim is confirmed.

## Request and response formats

All SDK requests with a body use `multipart/form-data`. Arrays use separate indexed fields such as `utterance_ids[0]`; let the SDK set the Content-Type boundary. GET requests have no body. The server continues accepting older JSON requests for compatibility.

The SDK preserves original LF/CR characters using UTF-8 Base64 and a `__apick_encoding[field]=base64-utf8` form metadata field. Excel cells also carry type metadata; dates become ISO strings and sparse array cells become null.

Responses remain service-specific JSON or direct files. A failed download may return JSON, which the SDK exposes as `ApickApiError`. Individual REST guides provide OpenAPI and Postman downloads. External MCP connections retain JSON-RPC.

`apick-api` is the official zero-dependency Node.js SDK for a focused set of popular APICK REST APIs. It supports ESM, CommonJS, and TypeScript.

## Install and authenticate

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

Pass the API key only to the constructor. The SDK does not keep it in enumerable client properties and never prints it in logs or error messages.

Leave the allowed-IP list blank for unrestricted access. To restrict access, register the public IPv4 address seen by APICK as an exact address or CIDR such as `/32`. Changes apply immediately with no separate synchronization.

## Business, validation, and addresses

```js
const business = await client.businessDetails('439-87-00761');
const venture = await client.ventureBusiness('4398700761');
const email = await client.validateEmail('sample@example.com');
const phone = await client.validatePhone('01012341234');
const holidays = await client.holidays(2026, 10);
const addresses = await client.searchAddress('가산디지털로', { page: 1 });
```

Hyphens are removed from business numbers automatically. Invalid required values fail locally with `TypeError` or `RangeError` before an API request is sent.

## Parcel tracking

Use carrier-specific tracking when you know the carrier:

```js
const parcel = await client.trackParcel('cj', '123456789012');
```

Use automatic carrier detection when you only have the tracking number:

```js
const parcel = await client.trackParcelAuto('123456789012');
```

## Domain and search tools

```js
const dns = await client.dnsLookup('apick.app');
const location = await client.geolocate('apick.app');
const registration = await client.whois('apick.app');
const web = await client.googleSearch('APICK API', { page: 1 });
const images = await client.googleImageSearch('Seoul skyline', { page: 1 }); // pages 1-5
const news = await client.googleNewsSearch('semiconductor', { page: 1 });
const shopping = await client.googleShoppingSearch('wireless earbuds');
const places = await client.googleMapsSearch('Gangnam cafe'); // usually 30-60 seconds
const rank = await client.googleRankCheck('address search API', 'apick.app'); // top 100
```

## Public social profiles

Only public information from public accounts is returned. Lookups usually take 20-60 seconds, so allow a request timeout of at least 100 seconds. Failed calls are not charged.

```js
const instagram = await client.instagramProfile('natgeo');
const post = await client.instagramPost('https://www.instagram.com/p/DeHufcWDCjf/');
const product = await client.amazonProduct('B0BDHWDR12');
const x = await client.xProfile('NASA');
const coupang = await client.coupangProduct('https://www.coupang.com/vp/products/8314992021');
const company = await client.linkedinCompany('https://www.linkedin.com/company/example/');
const job = await client.linkedinJob('https://www.linkedin.com/jobs/view/4001234567/');
```

Coupang accepts a product number or a product URL (`/vp/products/{id}`) and typically takes 15–30 s (at most 40 s). LinkedIn accepts company (`/company/`) and job posting (`/jobs/view/`) URLs. `tiktokProfile`, `naverShoppingProduct` and `linkedinProfile` were retired on 2026-11-12; calls return HTTP 410 (`PRODUCT_RETIRED`) without charge, and the methods will be removed in the next major version.

## OCR

OCR accepts PNG and JPEG files up to 50MB.

```js
const ocr = await client.ocr('./receipt.jpg');
console.log(ocr.data.result.full_text);
```

For in-memory input, supply a filename and MIME type when needed:

```js
await client.ocr(bytes, {
  filename: 'scan.png',
  contentType: 'image/png'
});
```

## Generated files

Query `listGeminiTtsVoices()` and `listOpenAiTtsVoices()` for current voices; legacy `TTS_VOICE_IDS` are retired.


Normalization is on by default and adds a skill charge. Set `normalize_text: false` (SDK `normalizeText: false`) to skip execution and billing. The skill price is its base fee (seller amount and base commission) plus the actual AI usage fee. Normalization failure stops synthesis; final server/provider failures refund normalization as well. ASS preserves the original spelling.

```js
const screenshot = await client.screenshot('https://example.com');
await screenshot.save('./example.jpeg');

// Public YouTube videos: a video URL or the 11-character video ID
const video = await client.youtubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
const tracks = await client.youtubeSubtitleList(video.data.video_id);
// Auto-translated captions (translated=true) may be refused by YouTube, so pick a manual or original-language track.
const track = tracks.data.subtitles[0] || tracks.data.automatic_captions.find(item => !item.translated);
const subtitle = await client.youtubeSubtitle(video.data.video_id, track.lang, { format: 'srt' });
await subtitle.save('./' + subtitle.filename);
await (await client.youtubeThumbnail(video.data.video_id)).save('./thumbnail.jpg');

// Search, channel, comments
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
  await result.save(`./${jobId}.mp3`); // audio/mpeg; downloadable once
  const subtitles = await client.downloadTtsSubtitles(jobId);
  await subtitles.save(`./${jobId}.ass`); // ASS subtitles; separately downloadable once
}

// Cancellation is available while waiting or processing and does not refund the accepted charge.
// MP3 and ASS downloads each consume their server copy immediately and cannot be repeated.

const pdf = await client.htmlToPdf('<h1>Report</h1>', { pagination: true });
await pdf.save('./report.pdf');

const excel = await client.jsonToExcel([{ item: 'A', count: 3 }], {
  sheetName: 'Inventory'
});
await excel.save('./inventory.xlsx');
```

Binary results expose `bytes`, `size`, `filename`, `contentType`, and `meta`. `save()` writes a file in Node.js, while `toBlob()` creates a standard `Blob`.

## Text AI

```js
const summary = await client.summarize(longText);
const polished = await client.polish(draftText);
```

Text input is limited to 100,000 characters.

## Image AI

Images use a fixed per-image price by `quality`: `basic` (default) 40 points, `advanced` 350 points and `premium` 1,400 points, regardless of size. Repeated requests are never reused; each request is generated and charged again. The total is deducted when a request is accepted and failed images are refunded. If a job accepted under the previous pricing returns a settlement-pending response (HTTP 202, `billing_status: "pending"`), poll `getImageJob(job_id)`.

```js
const result = await client.generateImages('A clean product photo on white', {
  imageCount: 4, size: '1024x1024', outputFormat: 'webp', quality: 'advanced'
});

const referenceResult = await client.generateImages('Keep the product shape and composition, and change the background to a sunny kitchen', {
  referenceImage: './reference.png',
  referenceFilename: 'reference.png',
  referenceContentType: 'image/png'
});

const job = await client.createImageGenerationJob('Landscape article cover concepts', { imageCount: 20, size: '1536x1024' });
const status = await client.getImageJob(job.data.job_id);
```

`imageCount` is the number of images to make and defaults to one. Synchronous generation and editing support 1–4 images; job methods support 1–50. Add `referenceImage` to generation when the prompt should build from an existing composition, palette, or product shape. Editing accepts one PNG, JPEG, or WebP source up to 50 MB plus a prompt; mask files are not supported. Choose one of five sizes: `1024x1024`, `1536x1024`, `1024x1536`, `1152x864`, or `864x1152`; prompts may contain up to 28,000 characters. The full image count × 25 points is deducted when accepted, and 25 points are refunded immediately for every failed image. Accepted jobs cannot be cancelled. Results remain available for 24 hours.

`idempotencyKey` is a safety identifier that prevents duplicate generation and billing if a network problem sends the same request twice. Use 8–128 letters, numbers, underscores, or hyphens. Reuse it only for the exact same request and create a new value when the prompt or options change.

Methods: `generateImages`, `editImages`, `createImageGenerationJob`, `createImageEditJob`, `getImageJob`, `downloadImageJobImage`, and `downloadImageJobArchive`.

## Response shape

JSON methods resolve to:

```ts
{
  data: unknown;
  meta: {
    cost: number | null;
    durationMs: number | null;
  };
}
```

`meta.cost` is the point charge reported by the API response. See the APICK documentation for current rates.

## Identity masking

```js
const png = await client.maskResidentNumber('./id-card.jpg', { type: 3 });
await png.save('./masked.png');

const result = await client.maskDriverLicense('./license.jpg');
console.log(result.data.result.fields);
```

The document-specific methods are `maskResidenceCard`, `maskPassport`, `maskIdCard`, and `maskDriverLicense`. Identity errors are exposed as `IDENTITY_TEXT_UNREADABLE`, `IDENTITY_DOCUMENT_MISMATCH`, or `IDENTITY_PROCESSING_FAILED` through `ApickApiError.serviceCode`.

`maskResidenceCard` accepts one front-side image of a residence card, permanent resident card, or overseas Korean resident card. Permanent and overseas Korean card support is limited to PII masking and does not expand the alien registration card authenticity-check scope.

## Simple-auth data lookups

Employment, income, pension, driver's license, health checkup, cash receipt deduction, and tax return history lookups require the user's own simple-auth verification, so the call is split into acceptance (`request*`) and result polling (`get*`).

Use this helper for all seven products. Poll sequentially with the same `transactionId`, waiting 5→10→20→30 seconds and then keeping the 30-second interval. Return the result immediately when `resultAvailable === true`. `SUCCESS` means full success; `PARTIAL_SUCCESS` means partial success, so inspect `sources` for missing or failed items. `AUTH_REJECTED`, `AUTH_EXPIRED`, and `FAILED` are terminal failures; `errorCode: 'RESULT_EXPIRED'` means the retained result has expired. Never resubmit automatically after failure or expiry.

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

`AUTH_REQUESTED` and `AUTH_WAITING` wait for the user's approval; `AUTH_COMPLETED`, `COLLECTING`, and `COLLECTED` keep polling until a result is available. Billing fields (`charged`, `success`) do not indicate completion. Apply `expiresAt` only while awaiting approval, then use the overall waiting limit. The example's 10-minute limit is a client policy; configure the SDK's `timeoutMs` separately to bound each in-flight call. `AUTH_WAIT_TIMEOUT`, `CLIENT_POLL_TIMEOUT`, `RESULT_NOT_AVAILABLE`, `INVALID_RESULT`, and `UNKNOWN_STATUS` are local example errors that prevent endless polling on inconsistent responses or unknown states. Transport errors propagate without retries.

<!-- simple-auth-usage:start -->
```js
const accepted = await client.requestDrivingLicense({
  name: 'Hong Gildong',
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
    console.error('Result expired. Ask the user before starting a new authentication request.');
  } else {
    throw error;
  }
}
```
<!-- simple-auth-usage:end -->

Sources: [APICK development guide](https://apick.app/dev_guide/data_health_checkup) · [MCP 3.5.0 status contract](https://github.com/lead788/apick-mcp/blob/a803abcb81d07377c85f49bb0b670baf0c17ed04/TOOLS.md)

`authProvider` is one of the 13 values in `AUTH_PROVIDERS` (kakao, naver, toss, pass, samsung, kb, shinhan, hana, woori, ibk, nh, kakaobank, banksalad). Acceptance is billed at a flat rate; the result is billed only on its first return and free to re-poll afterward. `requestEmployment` takes an optional `insuranceYears` (1-3), `requestPersonalIncome` takes `incomeYears` (1-5), and `requestNpsJoinHistory` takes optional `from`/`to` (`YYYY-MM`). `requestNpsDeductionCert` takes optional `years` (1-5) and `requestNpsCareerHistory` takes optional `from`/`to` (`YYYY-MM`). `requestCashReceiptDeduction` takes optional `incomeYears` (1-3) and `requestTaxReturnHistory` takes optional `years` (1-10). The remaining products are `requestDrivingLicense` and `requestHealthCheckup`. The nine National Pension certificate methods (`requestNpsJoinCert`, `requestNpsCareerCert`, `requestNpsLumpSumCert`, `requestNpsRehabilitationCert`, `requestNpsPensionTaxCert`, `requestNpsPensionPaymentCert`, `requestNpsMemberCert`, `requestNpsPaidCert`, `requestNpsContributionUnpaidCert`) share `purpose` (01-04), `pdf` (boolean) and `format` (`json`, `pdf`, `both`); the enrollment, pension-calculation, lump-sum and recipient certificates also take `lang` (K or E), the withholding receipt takes `year`, the subscriber certificate takes `maskRrn`, and the payment confirmation takes `workplaceNo`, `fromYear` and `toYear`. An issued PDF arrives as base64 in the result's `발급.발급문서`.

Hometax products (`requestPersonalIncome`, `requestCashReceiptDeduction`, `requestTaxReturnHistory`, the tax certificates, the certificate bundles and the Hometax bundles) accept a joint certificate instead of simple-auth via `certificate: { certFile, keyFile, password }`. Pass `signCert.der` and `signPri.key` as a Buffer, Uint8Array or base64 string (64KB each at most) and add `businessType: 'corporate'` for a corporate certificate. No prior registration or phone approval is needed, so the result can be polled right after acceptance; omit the simple-auth fields. The certificate and password are used for this verification only and are not stored. Passing `certificate` to a non-Hometax method throws a `TypeError` before any request.

`requestResidentRegistration()` and `requestResidentRegistrationCho()` issue the resident registration certificate and require the resident address `sido` and `sigungu`. Each issue costs 80P, and the result carries the PDF base64 in `발급문서` and its SHA-256 in `문서해시`. `requestGov24Bundle()` collects only the products named in `products` with a single authentication, and the charge is the sum of the selected products' prices. `GOV24_BUNDLE_PRODUCTS` exports the 17 selectable keys, and `sido`/`sigungu` are required only when a resident registration product is selected.

Bundles also cover several lookups under one approval. `requestNpsBundle()` always runs the three pension lookups (`from`/`to` or `years`), `requestHometaxBundle()` runs only the products named in `products` from `HOMETAX_BUNDLE_PRODUCTS` (9 keys), and `requestHometaxBizBundle()` runs the selected products from `HOMETAX_BIZ_BUNDLE_PRODUCTS` (15 keys) and requires `bind_id` or `agreed: true` for the representative identity check. Billing is the sum of the selected products' prices (a fixed price for the pension bundle), and nothing is charged when every lookup fails.

The 13 police traffic civil-service products (`requestEfine*`/`getEfine*`) additionally need your own resident registration number (`rrn`, 13 digits or the last 7). `requestEfineBundle()` runs only the products named in `products` from the 12 `EFINE_BUNDLE_PRODUCTS` under a single approval at 60P each. The server stores `rrn` encrypted and never returns it.

```js
const nps = await client.requestNpsBundle({
  name: 'Hong Gildong', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', years: 5
});
const tax = await client.requestHometaxBundle({
  name: 'Hong Gildong', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['personal_income', 'tax_return_history']
});
const biz = await client.requestHometaxBizBundle({
  name: 'Hong Gildong', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['business_sales', 'etax_status'], business_no: '123-45-67890', agreed: true
});
```

```js
const bundle = await client.requestGov24Bundle({
  name: 'Hong Gildong', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['resident_registration', 'resident_registration_cho'],
  sido: '서울특별시', sigungu: '구로구'
});
const issued = await pollDataResult(id => client.getGov24Bundle(id), bundle);
```

Hometax certificates are issued with `requestIncomeAmountCert` (income amount), `requestPensionCreditCert` (pension credit), `requestFactCert` (tax payment fact) and `requestTaxClearanceCert` (tax clearance) at a flat 60P per issuance. Every call issues for the authenticated person and requires `year`, `use_purpose`, `submit_to` and `delivery`; `format` (`pdf`, `json` or `both`, default `both`) selects the response. With `json`/`both` the parsed PDF fields arrive in `PDF데이터.필드`, and some fields may be empty depending on the table layout. The values in the result body such as `문서확인번호` and `귀속연도` are authoritative.

```js
const cert = await client.requestIncomeAmountCert({
  name: 'Hong Gildong', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  year: '2025', use_purpose: '99', submit_to: '99', delivery: '06', format: 'both'
});
const issuedCert = await pollDataResult(id => client.getIncomeAmountCert(id), cert);
```

The certificate bundles `requestIncomeCertBundle` (income amount and pension credit certificates) and `requestBusinessCertBundle` (business registration, VAT tax base and standard financial statement certificates) issue every included certificate after one approval. They take the same issue inputs as the single certificates, and each certificate has its own result section such as `result.incomeAmountCert`. The full 104P (income) or 146P (business) is paid at submission; the first result delivery is free and each delivery from the second costs 20P. The business bundle needs `business_no` and representative consent (`agreed: true` or a `bind_id` from a previous response). With `PARTIAL_SUCCESS` some certificates were not issued and the bundle result price still applies, so check for empty sections.

```js
const incomeDocs = await client.requestIncomeCertBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  year: '2025', use_purpose: '99', submit_to: '99', delivery: '06', format: 'json'
});
const incomeResult = await pollDataResult(id => client.getIncomeCertBundle(id), incomeDocs);
console.log(incomeResult.data.result.incomeAmountCert?.문서확인번호, incomeResult.data.result.pensionCreditCert?.문서확인번호);
```

## Errors and retries

`ApickApiError` includes public error information: `code`, optional `serviceCode`, `status`, and `message`. The SDK does not retry automatically because a retry could duplicate an API call and its charge. If your application needs retries, decide explicitly after checking the error code and whether the operation is safe to repeat.
## TTS 이전 버전에서 전환 / TTS migration

기존 APICK 목소리와 자동 전환은 종료되었습니다. `createTtsJob`은 Gemini 기본 목소리 `Kore`를 사용합니다. `getTtsQuality`, `retryTtsJob`, `downloadTtsCandidate`의 기존 경로는 HTTP 409를 반환합니다.

Legacy APICK voices and automatic fallback have retired. `createTtsJob` now defaults to Gemini voice `Kore`. The legacy quality, retry and candidate endpoints return HTTP 409.

## Video model versions

Omitting `version` preserves Seedance 2.5, Veo 3.1 and Kling 3.0. Set `version` and `tier` explicitly to select a generation; jobs are never silently switched to another version. Submission and status responses include `version`.

Available generations: Seedance 1.0/1.5/2.0/2.5, including Seedance 2.0 Standard/Fast/Mini; Veo 3.1 (Standard/Fast/Lite); Kling 1.6/2.0/2.1/2.5/2.6/3.0/O1/O3. Veo 3.0 is unavailable. Seedance 2.0 Mini supports 480p/720p and 4–15 seconds. Modes, tiers, resolutions, durations, audio, file limits and prices vary by combination. See the [Seedance](https://apick.app/dev_guide/seedancejobs), [Veo](https://apick.app/dev_guide/veojobs) and [Kling](https://apick.app/dev_guide/klingjobs) version tables. Unsupported combinations are rejected before submission.

Seedance reference mode accepts `referenceImages`, `referenceVideos`, and `referenceAudios` (MP3/WAV) when supported by the selected version.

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

## Product-specific data guides

Product-specific authenticated-data guides describe returned fields, source institutions, use cases, and FAQs. An authentication request starts access to the selected product and returns a transactionId for result polling. Request and response contracts and authentication are unchanged. See the [shared authentication guide](https://apick.app/dev_guide/data) for the flow and error handling.


TTS: [Gemini·ChatGPT·정규화 / engines and normalization](tts.md). `createOpenAiTtsJob`, `listOpenAiTtsVoices`, `getTtsOptions`를 포함한 최신 계약입니다.


## 리퀘오 이전 / Move to REQEO

Skill sales and execution have moved to [REQEO](https://reqeo.com/dev_guide/skills). Accounts, points and API keys are separate. Legacy Skill methods reject locally with `SKILLS_MOVED` (410) without making a request. Do not send your APICK key to REQEO. General APIs, TTS and the installed agent remain supported.

## Documents and DOCX

Create, list, get, update, delete and quote are free. Public API AI writing costs 20P per successful request, independently of the website's free trial. DOCX costs 100P for new output; previously purchased content of the same document can be downloaded free during retention. Changed output costs 100P on the next download. Retention is 14 days from creation, the last actual edit or successful download; reads and unchanged saves do not extend it.

Methods: `documentCreate`, `documentList`, `documentGet`, `documentUpdate`, `documentDelete`, `documentAiWrite`, `documentQuote`, `documentDownload`. Each takes an options object; `documentList()` needs no argument. See the [example](../examples/documents.mjs) and [API guide](https://apick.app/dev_guide/document_create).

Supply a `request_id` for create, update, AI and download; reuse it when retrying the same request. Updates require the last read `version`. Downloads require the quote's `version` and `content_hash`. On conflicts, reload or save a separate copy. AI results are proposals and are not automatically saved. Document `content` uses a JSON tree with a `doc` root, e.g. `{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Hello'}]}]}`. To place a signature, stamp or image between characters, put an `{type:'inlineImage',attrs:{src:'data:image/png;base64,...',kind:'stamp',layout:'front',width:64}}` node inside a paragraph. `kind` is `signature`, `stamp` or `image`; `layout` is `inline` (treated like a character) or `front` (drawn over the text). PNG or JPEG up to 2MB, up to 12 per document.

### Form generation — forms in preparation

Each form in `formList` and `formFields` results carries `status` (`'서비스'` in service, `'준비중'` preparing) and `available` (boolean). Forms whose commonly used layout is still being confirmed have `available: false`; calling `formDocument` with one throws `ApickApiError` with `serviceCode` `FORM_PREPARING`, and no points are deducted. `formBundle` lists those forms as failures in the ZIP's `_index.txt` without charging for them and builds the rest. Pick forms with `available: true` before generating.

```js
const list = await client.formList({ keyword: '재직' });
const usable = list.data.result.forms.filter((form) => form.available);
```

## Core document workflows and verification

Search 30 core profiles with `documentTemplates`, and select an edition with `documentTemplate`. Use `documentWorkflowQuote`, `documentWorkflowStart`, `documentWorkflowGet`, `documentWorkflowAnswer` and `documentWorkflowApply` in sequence. Supply a per-step `max_points` and an initial `total_max_points`; child steps inherit the total cap. Each additional step needs a new request ID and consent. Reuse the identical ID and body on retry. Cancel pending work with `documentWorkflowCancel`.

Pass earlier turns to `documentAssist` as `history` (`{role, text}`, last 8) so values already given are filled without asking again. If the request names a template different from `document.form`, it first asks whether to switch (`switch: true`) without filling values; this confirmation is not charged.

`documentAssist` and `documentReview` provide assistance and review. Manage files with `documentAttachmentList`, `documentAttachmentAdd` and `documentAttachmentRemove`. Attachment review uses a separate quote/start with `action: 'attachment_review'`, `document_id` and `version`, at 20P per file, under its own budget. Unread images or objects remain unverified.

Run `documentVerify` after saving. Only finalize when no blocking issues remain, using the current version and returned `verification_hash` with `documentFinalize`. Grounding does not guarantee real-world facts or legal effect. Changes require re-verification. `documentDownloadPdf` and `documentDownloadBundle` share the DOCX purchase entitlement. The original eight document methods remain compatible.
