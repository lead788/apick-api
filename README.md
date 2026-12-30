<div align="center">

# APICK API for Node.js

<!-- hero-image:start -->
[![apick-api — 에이픽 API](https://raw.githubusercontent.com/lead788/apick-api/main/assets/hero.png)](https://apick.app/?utm_source=github&utm_medium=readme&utm_campaign=apick-api)
<!-- hero-image:end -->

**에이픽 데이터·AI·이미지 API를 API 키 하나로 호출하는 공식 Node.js SDK**

**Official zero-dependency Node.js SDK for APICK data, AI, and image APIs**

[![npm](https://img.shields.io/npm/v/apick-api?color=%230a7cff&label=npm%20apick-api)](https://www.npmjs.com/package/apick-api)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

[한국어 가이드](docs/guide.ko.md) · [English guide](docs/guide.en.md) · [APICK](https://apick.app) · [API 문서](https://apick.app/dev_guide)

</div>

## 새 상품 (6.42.0) / New in 6.42.0

입력 이름은 [개발가이드](https://apick.app/dev_guide)의 요청 필드 그대로입니다. Input names follow the request fields in the developer guide.

```js
const { ApickClient } = require('apick-api');
const client = new ApickClient({ apiKey: process.env.APICK_API_KEY });

// 승인형: 접수 후 휴대폰 승인을 마치면 결과를 조회합니다.
const accepted = await client.requestVehicleTuningCheck({ name, birthDate, phone, authProvider, carNumber, rrn });
const result = await client.getVehicleTuningCheck(accepted.data.transactionId);

// 한 번 호출
await client.ipVpnCheck({ ip: '8.8.8.8' });
```

승인형: `requestVehicleTuningCheck` · `requestVehicleTotalLossCheck` · `requestVehicleTaxCheck` · `requestVehicleInsuranceCheck` · `requestVehicleLienCheck` 외. 전체 메서드는 `SERVICES` 와 타입 선언에서 확인합니다.

## 파일 입력 상품 / File inputs (6.43.0)

파일을 받는 메서드는 개발가이드의 파일 필드 이름을 그대로 쓰며, 값은 로컬 경로·`Buffer`·`Blob` 입니다. Pass file fields as a local path, `Buffer` or `Blob`.

```js
const card = await client.identiCardImage1({ image: './id.jpg' });
const merged = await client.pdfMerge({ pdf1: './a.pdf', pdf2: './b.pdf' }); // 파일 결과는 ApickBinaryResult
```

> 문자열 파일 입력은 **이 프로그램이 읽을 수 있는 로컬 경로**입니다. 웹 요청처럼 외부에서 받은 값을 그대로 넘기지 말고 바이트(Buffer·Blob)로 넘기세요.
> Node.js 내장 `fetch` 는 응답 시작을 300초까지만 기다립니다. 더 오래 걸리는 `stt`·`llmChat` 호출은 대기 시간을 늘린 `fetch` 를 생성자 `fetch` 옵션으로 넘기세요.

## 빠른 시작 / Quick start

본문이 있는 요청은 `multipart/form-data`로 전송됩니다. 배열·객체도 개별 폼 항목으로 전달하고 SDK가 boundary를 자동 설정합니다. 기존 메서드와 JSON·파일 응답 형식은 유지됩니다.

Requests with a body use `multipart/form-data`, including indexed fields for nested values. The SDK sets the boundary automatically; method signatures and JSON/file results remain unchanged.

```bash
npm install apick-api
```

ES modules:

```js
import { ApickClient } from 'apick-api';

const apick = new ApickClient(process.env.APICK_API_KEY);
const { data, meta } = await apick.businessDetails('439-87-00761');

console.log(data);
console.log(`사용 포인트: ${meta.cost}`);
```

CommonJS:

```js
const { ApickClient } = require('apick-api');

const apick = new ApickClient(process.env.APICK_API_KEY);
const result = await apick.trackParcelAuto('123456789012');
console.log(result.data);
```

인증키는 [apick.app](https://apick.app) 가입 후 마이페이지에서 발급할 수 있습니다.
Get an API key from your account page after signing up at [apick.app](https://apick.app).

마이페이지의 허용 IP가 공란이면 제한 없이 호출할 수 있습니다. 제한하려면 APICK에 도착하는 공인 IPv4를 단일 주소 또는 CIDR(`/32` 등)로 등록하세요. 저장 즉시 반영되며 별도 동기화는 필요하지 않습니다.
Leave the allowed-IP list blank for unrestricted access. To restrict access, register the public IPv4 address seen by APICK as an exact address or CIDR such as `/32`. Changes apply immediately with no separate synchronization.

<!-- product-reference:start -->
## 상품별 사용법·응답 샘플 / Usage and sample responses per product

[![가입부터 첫 호출까지 4단계](https://raw.githubusercontent.com/lead788/apick-api/main/assets/flow.png)](https://apick.app/?utm_source=github&utm_medium=readme&utm_campaign=apick-api)

[![무료 포인트와 무료 체험 안내](https://raw.githubusercontent.com/lead788/apick-api/main/assets/free-start.png)](https://apick.app/?utm_source=github&utm_medium=readme&utm_campaign=apick-api)

기능 하나마다 **사용법, 입력값(한·영 설명), 응답 샘플(개인정보·키 가림), 응답 필드, 오류**를 정리한 문서가 있습니다. 샘플은 개발가이드의 가상 예시입니다. / Each feature has a guide with **usage, inputs (Korean and English), a sample response (personal data and keys masked), response fields and errors**. Samples are fictional examples from the developer guide.

가장 많이 쓰는 호출 예 / Most common call:

```bash
curl -X POST https://apick.app/rest/biz_detail \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"biz_no":"1234567890"}'
```

요금 없이 형식만 보려면 주소 끝에 `/test` 를 붙입니다. / Append `/test` to the URL to see the format without being charged.

| 기능 | Feature | 문서 Guide |
| --- | --- | --- |
| 계좌 예금주 조회 | Korean bank account holder lookup | [korean-account-holder](https://github.com/lead788/apick-api/blob/main/reference/korean-account-holder.md) |
| 신분증 진위확인 | Korean ID card authenticity verification | [korean-id-verify](https://github.com/lead788/apick-api/blob/main/reference/korean-id-verify.md) |
| 법인등기부등본 검색·열람·발급 | Korean corporate registry search and issuance | [korean-corp-registry](https://github.com/lead788/apick-api/blob/main/reference/korean-corp-registry.md) |
| 부동산 등기부등본 검색·열람·발급 | Korean real estate registry search and issuance | [korean-realestate-registry](https://github.com/lead788/apick-api/blob/main/reference/korean-realestate-registry.md) |
| 사업자 상세정보 조회 | Korean business detail lookup | [korean-biz-detail](https://github.com/lead788/apick-api/blob/main/reference/korean-biz-detail.md) |
| 1원 인증 계좌 소유 확인 | Korean 1 won account ownership verification | [korean-transfer-1won](https://github.com/lead788/apick-api/blob/main/reference/korean-transfer-1won.md) |
| 실명 확인(이름·주민번호 일치) | Korean real-name verification by name and resident number | [korean-name-rrn-verify](https://github.com/lead788/apick-api/blob/main/reference/korean-name-rrn-verify.md) |
| 신분증 이미지 판독·마스킹 | Korean ID document reading and masking | [korean-id-masking](https://github.com/lead788/apick-api/blob/main/reference/korean-id-masking.md) |
| 벤처기업 확인 | Korean venture company verification | [korean-venture-check](https://github.com/lead788/apick-api/blob/main/reference/korean-venture-check.md) |
| 범용 문서 OCR | Korean document OCR | [korean-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-ocr.md) |
| 신분증 OCR | Korean ID card OCR | [korean-id-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-id-ocr.md) |
| 신분증 이미지 진위확인 | Korean ID image authenticity verification | [korean-id-image-verify](https://github.com/lead788/apick-api/blob/main/reference/korean-id-image-verify.md) |
| 차량 이력·자동차등록원부 조회 | Korean vehicle history and registration document lookup | [korean-vehicle-history](https://github.com/lead788/apick-api/blob/main/reference/korean-vehicle-history.md) |
| 전화번호 유효성·스팸 확인 | Korean phone number validation and spam check | [korean-phone-validator](https://github.com/lead788/apick-api/blob/main/reference/korean-phone-validator.md) |
| 건축물대장 조회 | Korean building register lookup | [korean-building-register](https://github.com/lead788/apick-api/blob/main/reference/korean-building-register.md) |
| URL 마크다운 변환 | URL to Markdown converter | [korean-url-to-markdown](https://github.com/lead788/apick-api/blob/main/reference/korean-url-to-markdown.md) |
| 재직·고용 이력 조회 | Korean employment history lookup | [korean-employment-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-employment-cert.md) |
| 구글 검색 결과 조회 | Google search results API | [korean-google-search](https://github.com/lead788/apick-api/blob/main/reference/korean-google-search.md) |
| 사업자등록증명 발급 | Korean business registration certificate issuance | [korean-biz-registration-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-biz-registration-cert.md) |
| 개인통관고유부호 조회 | Korean personal customs clearance code lookup | [korean-pccc](https://github.com/lead788/apick-api/blob/main/reference/korean-pccc.md) |
| 기업 재무정보 조회 | Korean corporate financials lookup | [korean-corp-finance](https://github.com/lead788/apick-api/blob/main/reference/korean-corp-finance.md) |
| 택배 배송조회 | Korean parcel tracking | [korean-parcel-tracking](https://github.com/lead788/apick-api/blob/main/reference/korean-parcel-tracking.md) |
| 납세·납부 이력 조회 | Korean tax payment history lookup | [korean-tax-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-tax-cert.md) |
| 토지대장 조회 | Korean land register lookup | [korean-land-register](https://github.com/lead788/apick-api/blob/main/reference/korean-land-register.md) |
| 소득 내역 조회 | Korean income by payer lookup | [korean-income-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-income-cert.md) |
| 주소 좌표 변환 | Korean address geocoding | [korean-geocode](https://github.com/lead788/apick-api/blob/main/reference/korean-geocode.md) |
| 통신판매업 신고 조회 | Korean e-commerce business registration lookup | [korean-ecommerce-registration](https://github.com/lead788/apick-api/blob/main/reference/korean-ecommerce-registration.md) |
| 부정당제재 업체 조회 | Korean debarred company check | [korean-debarred-company](https://github.com/lead788/apick-api/blob/main/reference/korean-debarred-company.md) |
| 기업 공시·재무 분석 | Korean corporate disclosure and financials | [korean-corp-disclosure](https://github.com/lead788/apick-api/blob/main/reference/korean-corp-disclosure.md) |
| 입찰 공고·낙찰 분석 | Korean public bid notice and award analysis | [korean-bid-notice](https://github.com/lead788/apick-api/blob/main/reference/korean-bid-notice.md) |
| 자동차 리콜 조회 | Korean vehicle recall check | [korean-vehicle-recall](https://github.com/lead788/apick-api/blob/main/reference/korean-vehicle-recall.md) |
| 자동차세 계산 | Korean vehicle tax calculator | [korean-vehicle-tax-calc](https://github.com/lead788/apick-api/blob/main/reference/korean-vehicle-tax-calc.md) |
| 차량 침수·폐차 이력 조회 | Korean vehicle flood and scrapping history check | [korean-car-flooding-check](https://github.com/lead788/apick-api/blob/main/reference/korean-car-flooding-check.md) |
| 차량 제원·부품 정보 | Korean vehicle catalog, emission and parts data | [korean-vehicle-data](https://github.com/lead788/apick-api/blob/main/reference/korean-vehicle-data.md) |
| 부동산 실거래가·전월세 시세 | Korean real estate trade and rent prices | [korean-real-estate-trade](https://github.com/lead788/apick-api/blob/main/reference/korean-real-estate-trade.md) |
| 공시가격·기준시가 조회 | Korean official property price lookup | [korean-public-price](https://github.com/lead788/apick-api/blob/main/reference/korean-public-price.md) |
| 법원경매 물건 조회 | Korean court auction search | [korean-court-auction](https://github.com/lead788/apick-api/blob/main/reference/korean-court-auction.md) |
| 도로명주소 검색 | Korean road-name address search | [korean-address-search](https://github.com/lead788/apick-api/blob/main/reference/korean-address-search.md) |
| 환율 조회 | Korean exchange rate lookup | [korean-exchange-rate](https://github.com/lead788/apick-api/blob/main/reference/korean-exchange-rate.md) |
| 대출·국제 금리 조회 | Korean loan and international interest rates | [korean-interest-rate](https://github.com/lead788/apick-api/blob/main/reference/korean-interest-rate.md) |
| 암호화폐 시세·김치프리미엄 | Korean crypto market prices and kimchi premium | [korean-crypto-market](https://github.com/lead788/apick-api/blob/main/reference/korean-crypto-market.md) |
| 공휴일·특일 조회 | Korean public holiday lookup | [korean-holiday](https://github.com/lead788/apick-api/blob/main/reference/korean-holiday.md) |
| 이메일 유효성·위험도 검사 | Korean email validation and risk check | [korean-email-validator](https://github.com/lead788/apick-api/blob/main/reference/korean-email-validator.md) |
| 도메인 WHOIS·IP 조회 | Domain WHOIS and IP lookup | [korean-domain-whois](https://github.com/lead788/apick-api/blob/main/reference/korean-domain-whois.md) |
| IP 평판·위험도 조회 | IP reputation and risk lookup | [korean-ip-intel](https://github.com/lead788/apick-api/blob/main/reference/korean-ip-intel.md) |
| URL 화면캡처·HTML 추출 | URL screenshot and HTML extraction | [korean-url-screenshot](https://github.com/lead788/apick-api/blob/main/reference/korean-url-screenshot.md) |
| PDF·문서 변환 | PDF and document conversion | [korean-pdf-tools](https://github.com/lead788/apick-api/blob/main/reference/korean-pdf-tools.md) |
| 음성 텍스트 변환(STT) | Korean speech-to-text | [korean-stt](https://github.com/lead788/apick-api/blob/main/reference/korean-stt.md) |
| 텍스트 요약·다듬기 | Korean text summarization and polishing | [korean-text-summary](https://github.com/lead788/apick-api/blob/main/reference/korean-text-summary.md) |
| 얼굴 인식·유사도·모자이크 | Face detection, similarity and blur | [korean-face-compare](https://github.com/lead788/apick-api/blob/main/reference/korean-face-compare.md) |
| 결제카드·사업자 서류 판독(OCR) | Payment card and business document OCR | [korean-card-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-card-ocr.md) |
| 하이패스 미납 조회 | Korean Hi-Pass unpaid toll check | [korean-hipass-unpaid](https://github.com/lead788/apick-api/blob/main/reference/korean-hipass-unpaid.md) |
| 연금 가입·납부 증명서 발급 | Korean pension enrollment and payment certificates | [korean-pension-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-pension-cert.md) |
| 연금 가입·경력·수급 내역 조회 | Korean pension history and benefit records | [korean-pension-history](https://github.com/lead788/apick-api/blob/main/reference/korean-pension-history.md) |
| 보험료 납부·사업장 부과 내역 조회 | Korean insurance premium and workplace charge records | [korean-insurance-premium-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-insurance-premium-cert.md) |
| 납세증명·소득금액증명 등 세금 증명서 | Korean tax clearance and income certificates | [korean-tax-clearance-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-tax-clearance-cert.md) |
| 현금영수증 발급·소득공제 내역 조회 | Korean cash receipt records | [korean-cash-receipt](https://github.com/lead788/apick-api/blob/main/reference/korean-cash-receipt.md) |
| 전자세금계산서 매입·매출 조회 | Korean electronic tax invoice records | [korean-etax-invoice](https://github.com/lead788/apick-api/blob/main/reference/korean-etax-invoice.md) |
| 사업자 매출·매입 내역 조회 | Korean business sales and purchase records | [korean-business-sales-purchase](https://github.com/lead788/apick-api/blob/main/reference/korean-business-sales-purchase.md) |
| 개인 소득·신고 내역 조회 | Korean personal income and tax filing records | [korean-personal-tax-records](https://github.com/lead788/apick-api/blob/main/reference/korean-personal-tax-records.md) |
| 운전면허·무사고·과태료 조회 | Korean driver license and traffic record check | [korean-driver-license-check](https://github.com/lead788/apick-api/blob/main/reference/korean-driver-license-check.md) |
| 주택금융 대출·보증 내역 조회 | Korean housing finance records | [korean-housing-finance](https://github.com/lead788/apick-api/blob/main/reference/korean-housing-finance.md) |
| 가족관계·기본·혼인관계 증명서 | Korean family relation certificates | [korean-family-cert](https://github.com/lead788/apick-api/blob/main/reference/korean-family-cert.md) |
| 주민등록 등본·초본 발급 | Korean resident registration certificates | [korean-resident-registration](https://github.com/lead788/apick-api/blob/main/reference/korean-resident-registration.md) |
| 병적·여권·출입국 등 생활 행정 증명 | Korean civil records and certificates | [korean-life-records](https://github.com/lead788/apick-api/blob/main/reference/korean-life-records.md) |
| 채용·대출·회생·폐업 패키지 조회 | Korean hiring, loan and closure check packages | [korean-verification-packages](https://github.com/lead788/apick-api/blob/main/reference/korean-verification-packages.md) |
| 구글 이미지·뉴스·쇼핑·지도 검색과 순위 확인 | Google image, news, shopping and maps search with rank check | [korean-google-media-search](https://github.com/lead788/apick-api/blob/main/reference/korean-google-media-search.md) |
| 이미지로 검색하는 역검색 | Reverse image search | [korean-reverse-image-search](https://github.com/lead788/apick-api/blob/main/reference/korean-reverse-image-search.md) |
| 이미지 유해성 탐지와 유사도 비교 | Image moderation and similarity | [korean-image-moderation](https://github.com/lead788/apick-api/blob/main/reference/korean-image-moderation.md) |
| 사업자 통합 검색 | Korean business search | [korean-biz-search](https://github.com/lead788/apick-api/blob/main/reference/korean-biz-search.md) |
| 서식 자동 작성과 AI 채우기 | Form document auto-fill | [korean-form-document](https://github.com/lead788/apick-api/blob/main/reference/korean-form-document.md) |
| 증명서·세금계산서·등기 발급 진위 확인 | Certificate and tax invoice authenticity check | [korean-tax-verify](https://github.com/lead788/apick-api/blob/main/reference/korean-tax-verify.md) |
| 한국어 AI 내레이션(TTS) 음성 생성 | Korean AI narration text-to-speech | [korean-ai-narration](https://github.com/lead788/apick-api/blob/main/reference/korean-ai-narration.md) |
| AI 영상 생성(텍스트·이미지 투 비디오) | AI video generation from text and images | [korean-ai-video](https://github.com/lead788/apick-api/blob/main/reference/korean-ai-video.md) |
| 부동산·법인 등기 변동 감시 알림 | Korean real estate and corporate registry change monitoring | [korean-registry-watch](https://github.com/lead788/apick-api/blob/main/reference/korean-registry-watch.md) |
| 부동산종합보고서 PDF 자동 생성 | Korean real estate comprehensive report PDF generator | [korean-realestate-report](https://github.com/lead788/apick-api/blob/main/reference/korean-realestate-report.md) |
| 사업자 통합 검색·시장 통계 | Korean business search and market statistics | [korean-business-search-pro](https://github.com/lead788/apick-api/blob/main/reference/korean-business-search-pro.md) |
| 연락처 보유 사업자 검색 | Korean business search with contact info | [korean-business-leads](https://github.com/lead788/apick-api/blob/main/reference/korean-business-leads.md) |
| 온라인 셀러·쇼핑몰 사업자 검색 | Korean online seller and e-commerce business search | [korean-online-seller-search](https://github.com/lead788/apick-api/blob/main/reference/korean-online-seller-search.md) |
| 신설·휴폐업 사업자 변동 검색 | Korean newly opened and closed business search | [korean-new-closed-business](https://github.com/lead788/apick-api/blob/main/reference/korean-new-closed-business.md) |
| 업종별 사업자 검색(외식·의료·교육·제조 등) | Korean business search by industry | [korean-industry-business-search](https://github.com/lead788/apick-api/blob/main/reference/korean-industry-business-search.md) |
| 지역·반경·규모별 사업자 검색 | Korean business search by region, radius and size | [korean-business-by-area](https://github.com/lead788/apick-api/blob/main/reference/korean-business-by-area.md) |
| 토지 종합 분석·입지 분석 | Korean land analysis and site analysis | [korean-land-analysis](https://github.com/lead788/apick-api/blob/main/reference/korean-land-analysis.md) |
| 법원 경매 문서 조회 | Korean court auction documents | [korean-court-auction-docs](https://github.com/lead788/apick-api/blob/main/reference/korean-court-auction-docs.md) |
| 건축물대장 초본 발급 | Korean building register extract issuance | [korean-building-register-issue](https://github.com/lead788/apick-api/blob/main/reference/korean-building-register-issue.md) |
| 연금 증명서 통합·개인회생 증빙 | Korean pension certificate bundles | [korean-pension-certificates](https://github.com/lead788/apick-api/blob/main/reference/korean-pension-certificates.md) |
| 전자세금계산서 거래처·품목 목록 조회 | Korean e-tax invoice partner and item lists | [korean-tax-invoice-partners](https://github.com/lead788/apick-api/blob/main/reference/korean-tax-invoice-partners.md) |
| 자격 확인서 진위확인 | Korean qualification certificate verification | [korean-qualification-verify](https://github.com/lead788/apick-api/blob/main/reference/korean-qualification-verify.md) |
| 여권 텍스트 추출(OCR) | Korean passport OCR | [korean-passport-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-passport-ocr.md) |
| 외국인등록증 텍스트 추출(OCR) | Korean alien registration card OCR | [korean-foreigner-id-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-foreigner-id-ocr.md) |
| 주민등록등본 텍스트 추출(OCR) | Korean resident register OCR | [korean-resident-register-ocr](https://github.com/lead788/apick-api/blob/main/reference/korean-resident-register-ocr.md) |
| 등본·외국인등록증 진위 확인(이미지·PDF) | Korean document authenticity check from image or PDF | [korean-document-authenticity](https://github.com/lead788/apick-api/blob/main/reference/korean-document-authenticity.md) |
| JSON·base64 변환(엑셀·이미지) | JSON to Excel and base64 to image converter | [korean-excel-converter](https://github.com/lead788/apick-api/blob/main/reference/korean-excel-converter.md) |
| 동영상 MP3 추출·썸네일·워드클라우드 | Video audio extraction, thumbnails and word clouds | [korean-video-tools](https://github.com/lead788/apick-api/blob/main/reference/korean-video-tools.md) |
| 이미지·PDF 워터마크 삽입과 조회 | Image and PDF watermarking | [korean-watermark](https://github.com/lead788/apick-api/blob/main/reference/korean-watermark.md) |
| eKYC 촬영 본인확인 | Korean eKYC selfie and ID verification | [korean-ekyc](https://github.com/lead788/apick-api/blob/main/reference/korean-ekyc.md) |
| LLM 채팅 API(모델 목록·대화) | Korean LLM chat API | [korean-llm-chat](https://github.com/lead788/apick-api/blob/main/reference/korean-llm-chat.md) |
| LLM 대화 세션 관리 | LLM conversation session management | [korean-chat-session](https://github.com/lead788/apick-api/blob/main/reference/korean-chat-session.md) |
| 한글 표기 정규화(숫자·단위 읽기) | Korean text normalization for speech | [korean-text-normalize](https://github.com/lead788/apick-api/blob/main/reference/korean-text-normalize.md) |
| AI 이미지 생성 | AI image generation | [korean-image-ai](https://github.com/lead788/apick-api/blob/main/reference/korean-image-ai.md) |
| 음성 변조 | Voice changer | [korean-voice-change](https://github.com/lead788/apick-api/blob/main/reference/korean-voice-change.md) |
| 주소 표준화·검색·품질 진단 | Korean address standardization and quality tools | [korean-address-tools](https://github.com/lead788/apick-api/blob/main/reference/korean-address-tools.md) |
| 좌표 변환·장소 검색 | Korean geocoding, reverse geocoding and place search | [korean-geocode-batch](https://github.com/lead788/apick-api/blob/main/reference/korean-geocode-batch.md) |
| 거리·면적 측량과 행정구역 경계 분석 | Distance, area and district boundary analysis | [korean-geo-measure](https://github.com/lead788/apick-api/blob/main/reference/korean-geo-measure.md) |
| 입지 점수·주변 생활시설 분석 | Location score and neighborhood amenity analysis | [korean-location-score](https://github.com/lead788/apick-api/blob/main/reference/korean-location-score.md) |
| 택배 배송조회(운송사 자동 인식) | Korean parcel tracking with automatic carrier detection | [korean-parcel-auto-tracking](https://github.com/lead788/apick-api/blob/main/reference/korean-parcel-auto-tracking.md) |
| 법원경매 분석(주소 역조회·예상 낙찰가·권리 요약) | Korean court auction analysis | [korean-court-auction-analysis](https://github.com/lead788/apick-api/blob/main/reference/korean-court-auction-analysis.md) |
| 가격 변동 감지·검색 순위 확인 | Price change watch and search rank check | [korean-commerce-watch](https://github.com/lead788/apick-api/blob/main/reference/korean-commerce-watch.md) |
| 웹페이지 캡처+텍스트 좌표·URL 유사도 비교 | Web page capture with text boxes and URL similarity | [korean-url-tools](https://github.com/lead788/apick-api/blob/main/reference/korean-url-tools.md) |
| 한국어 웹페이지 읽기 | Korean web page reader | [korean-web-reader](https://github.com/lead788/apick-api/blob/main/reference/korean-web-reader.md) |
| 한국어 웹 검색 | Korean web search | [korean-web-search](https://github.com/lead788/apick-api/blob/main/reference/korean-web-search.md) |
| 한국어 사이트 크롤링 | Korean site crawl and URL map | [korean-web-crawl](https://github.com/lead788/apick-api/blob/main/reference/korean-web-crawl.md) |
| 웹 구조화 추출·변경 감지 | Structured web extraction and change detection | [korean-web-extract](https://github.com/lead788/apick-api/blob/main/reference/korean-web-extract.md) |
| 한국 지원사업·채용·뉴스 피드 | Korean subsidy, hiring and news feeds | [korean-web-feeds](https://github.com/lead788/apick-api/blob/main/reference/korean-web-feeds.md) |

[![에이픽이 제공하는 API 분야](https://raw.githubusercontent.com/lead788/apick-api/main/assets/all-apis.png)](https://apick.app/all_products_list?utm_source=github&utm_medium=readme&utm_campaign=apick-api)

### 지금 시작하기 / Get started now

1. [무료 회원가입](https://apick.app/?utm_source=github&utm_medium=readme&utm_campaign=apick-api) — 승인·계약 없이 가입하면 무료 포인트가 지급됩니다. / Sign up with no approval or contract; free points are granted.
2. 인증키를 발급받아 `/test` 로 무료 체험한 뒤 실제 호출로 전환합니다. / Get your key, try `/test` for free, then switch to real calls.
3. 유료 호출은 사이트에서 충전한 포인트로만 실행됩니다. 더 쓰고 싶을 때 [충전 페이지](https://apick.app/charge)에서 포인트를 충전하세요. 월 고정비 없이 쓴 만큼만 차감되고 같은 키로 모든 API를 씁니다. 카드 자동결제를 등록하면 잔여가 기준 포인트 아래로 내려갈 때 자동 충전되며, 같은 페이지에서 언제든 해제할 수 있습니다. / Paid calls run only on points topped up on apick.app — top up at https://apick.app/charge when you need more. No monthly fee, one key for every API. Register a card and APICK tops up automatically when the balance drops below your threshold; cancel any time on the same page.

**[→ 에이픽에서 무료로 시작하기 / Start free at APICK](https://apick.app/?utm_source=github&utm_medium=readme&utm_campaign=apick-api)**

<!-- product-reference:end -->

## 웹 데이터 / Web data

한국어 사이트(EUC-KR·CP949)와 자바스크립트 렌더링 페이지를 같은 키로 수집합니다. Jina Reader·Firecrawl 과 같은 입력·호환 경로(`/rest/r/*`, `/rest/s/*`, `/rest/v1/*`, `/rest/v2/*`)를 쓰고, 모든 호출이 요청 안에서 결과를 돌려줍니다. 결과는 `data`·`api` 봉투에 담깁니다.

```js
const page = await apick.webReader('https://example.com/news/1', { format: 'markdown' });
const map = await apick.webMap('https://example.com', { limit: 500 });
const found = await apick.webSearch({ query: '에이픽', sources: ['naver', 'google'], limit: 10 });
const crawl = await apick.webCrawl({
  url: 'https://example.com', limit: 10, maxDepth: 1, includePaths: ['/news/'],
});
const batch = await apick.webBatchScrape({ urls: ['https://example.com/a', 'https://example.com/b'], formats: ['markdown'] });
const items = await apick.webExtract({
  url: 'https://example.com/item/1',
  schema: { title: 'h1', price: '.price' },
});
const scraped = await apick.firecrawlScrape({
  url: 'https://example.com', actions: [{ type: 'click', selector: '#more' }], mobile: true,
});
const jina = await apick.jinaReader('https://example.com');
const results = await apick.jinaSearch('에이픽', { limit: 10 });

// llms.txt 생성·딥 리서치·HTML 직접 정제·검색 결과 본문 함께 받기
const llms = await apick.webLlmstxt('https://example.com', { maxUrls: 10, showFullText: true });
const answer = await apick.webResearch('2027년 최저임금 결정 과정', { maxUrls: 5, maxDepth: 2 });
const cleaned = await apick.webScrape({ html: '<html>...</html>', blockAds: true, removeSelector: '.banner' });
const withBody = await apick.webSearch({ query: '에이픽', withContent: true, scrapeLimit: 3 });
```

| 메서드 | 상품 | 방식 |
| --- | --- | --- |
| `webScrape` · `webReader` · `webLinks` · `webMetadata` · `webParsePdf` | 본문·링크·메타·PDF | 동기 |
| `webMap` · `webSitemap` · `webDiff` · `webExtract` · `webSiteSearch` | 지도·비교·구조화 추출 | 동기 |
| `webSearch` · `webCrawl` · `webBatchScrape` | 검색·크롤·배치 | 동기(성공 결과만 과금) |
| `firecrawlScrape` · `firecrawlMap` · `firecrawlCrawl` · `firecrawlSearch` · `firecrawlBatchScrape` · `firecrawlExtract` | Firecrawl `/v1` 호환 | 동기 |
| `webLlmstxt` · `webResearch` | llms.txt 생성(페이지당)·딥 리서치(근거 번호가 달린 답변) | 동기 |
| `firecrawlLlmstxt` · `firecrawlDeepResearch` | Firecrawl `/v2/llmstxt`·`/v2/deep-research` 호환 | 동기 |
| `jinaReader` · `jinaReaderPost` · `jinaSearch` · `jinaDeepSearch` | Jina Reader(GET·POST)·Search·DeepSearch 호환 | 동기 |
| `priceWatch` · `subsidyProgram` · `companyNews` · `realestateNews` | 가격·지원사업·뉴스 | 동기 |

`webCrawl`·`webBatchScrape`·`webLlmstxt` 는 성공한 페이지만 과금합니다(실패·빈 결과 0P). `webSearch` 에 `withContent: true` 를 주면 결과 페이지 본문 1건당 추가 차감됩니다. `webScrape` 는 `url` 대신 `html` 을 받을 수 있고 `blockAds`·`withIframe`·`removeSelector`·`headers` 옵션을 씁니다. 공통 옵션 `actions`(wait·click·write·press·scroll), `mobile`, `removeBase64Images`, `jsonOptions`, `storeInCache`, `waitFor`, `includePaths`·`excludePaths`·`ignoreQueryParameters`·`allowExternalLinks`·`delay` 를 쓸 수 있습니다. 과거 접수형 작업은 `getWebJob(job_id)` 으로 조회합니다.

All web data calls are synchronous. Crawl and batch scrape bill only successful pages (0P for failures and empty results), and the Firecrawl/Jina compatible methods return the same `data`·`api` envelope.

## 모든 상품 바로 호출 · 12월 신규 상품 / Call any product · New in December

전용 메서드가 없는 상품도 `callApi(상품 키, 요청 값)` 로 바로 부를 수 있습니다. 요청 값의 이름은 개발가이드의 요청 필드와 같습니다. 응답이 PDF 같은 파일이면 `ApickBinaryResult`, JSON 이면 일반 결과를 돌려줍니다.

Any product can be called with `callApi(productKey, params)` using the field names from the developer guide. File responses come back as `ApickBinaryResult`.

```js
import { ApickClient } from 'apick-api';
const client = new ApickClient({ apiKey: process.env.APICK_API_KEY });

// 상품 키로 바로 호출
const rights = await client.callApi('court_auction_rights', { case_no: '2024타경1234' });

// 등기부 AI 권리분석: JSON 또는 PDF 보고서
const report = await client.registryAiAnalysis({ pdf: pdfBase64, format: 'pdf' });
await report.save('report.pdf');

// 등기부 여러 개 + 매각물건명세서, 법원 경매 진행 정보 결합(190P)과 대안 가정
const full = await client.registryAiAnalysis({
  documents: [{ pdf: landPdf }, { pdf: buildingPdf }, { pdf: statementPdf }],
  auction_lookup: true,
  subrogee_small_tenant: 'deny', // 보증기관 승계분 최우선변제 인정 안 함(기본) | 'allow'
  claim_basis: 'max',            // 신청채권자 근저당권 채권최고액(기본) | 'claim'(경매 청구금액)
});
console.log(full.data.alternatives); // 반대 가정으로 다시 계산한 배당표
// 점검 항목: basis 가 'conditional'(가정에 기댐)이면 최고 등급 대신 level_note '확인 전',
// 서류 간 불일치에는 배당 영향 effect('none' | 'possible')가 붙는다
full.data.insights.checks.forEach((c) => console.log(c.level, c.basis, c.level_note, c.effect, c.title));

// 감정평가서의 토지·건물 감정가를 주면 매각대금을 토지·건물 재원으로 나눠 배당합니다
// (합계가 매각물건명세서 감정평가액과 같을 때만, 다르면 나누지 않고 점검 항목으로 알림)
const split = await client.registryAiAnalysis({
  documents: [{ pdf: landPdf }, { pdf: buildingPdf }, { pdf: statementPdf }],
  appraisal: { land: 1130090400, building: 753393600, extra: 0 },
});
console.log(split.data.distribution.apportioned, split.data.distribution.pools); // true, { land, building }
split.data.distribution.rows.forEach((r) => console.log(r.label, r.by_pool)); // 행마다 토지분·건물분
console.log(split.data.price_thresholds); // 낙찰가 구간별로 어느 채권까지 전액 배당되는지
console.log(split.data.quality.passed);   // 출고 전 자동 점검(배당 합계·표지와 본문 일치 등) 결과

// 경매 물건 권리분석 묶음: 사건번호만으로 등기 열람(1장 1300P)부터 권리분석(150~250P)까지. 요금은 접수 때 모두 결제합니다.
// 비동기: 요청 → job_id → 결과(준비 중이면 HTTP 202·0P, 결과는 1회 무료·2회부터 회당 30P)
const job = await client.courtAuctionTotalAiRequest({ court: '수원지방법원', case_no: '2024타경50731', item_no: 1, idempotency_key: 'my-order-0001' });
let res = await client.courtAuctionTotalAiResult(job.data.job_id);
while (['waiting', 'analyzing'].includes(res.data.status)) { await new Promise((r) => setTimeout(r, res.data.estimate_seconds > 30 ? 30_000 : 10_000)); res = await client.courtAuctionTotalAiResult(job.data.job_id); }
console.log(res.data.bundle.included, res.data.bundle.cost); // 들어간 구성(명세서·감정가 안분·대장 첨부)과 분석료
console.log(res.data.ledgers);               // 토지(임야)대장·건축물대장 기재 사항(보고서 '대장 첨부' 장, 빼려면 include_ledger: false)
// 동기: 서버가 요청·결과를 이어 부르며 최대 9분 기다립니다(넘으면 202 와 job_id → 위 결과 메서드로 이어 받기)
const done = await client.courtAuctionTotalAi({ court: '수원지방법원', case_no: '2024타경50731', item_no: 1 });
// 이미 받은 등기부를 넣는 판(등기 수수료 없음): registry_job_ids 또는 documents
const mine = await client.courtAuctionRightsAi({ court: '수원지방법원', case_no: '2024타경50731', item_no: 1, documents: [{ pdf: landPdf }, { pdf: buildingPdf }] });

// 승인형(간편인증) 상품: 인증 요청 → 휴대폰 승인 → 결과 받기
const { data } = await client.requestFamilyCertBasic({ name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', rrn: '9001011234567' });
const result = await client.getFamilyCertBasic(data.transactionId);
```

2026년 12월에 더한 상품 85종은 전용 메서드도 제공합니다. / Dedicated methods for the 85 products added in December 2026:

| 메서드 / Method | 상품 / Product | 응답 / Output |
|---|---|---|
| `publicPrice(params)` | 공시가격 추이 분석 | JSON |
| `courtAuctionAddress(params)` | 법원 경매 주소 역조회 | JSON |
| `courtAuctionEstimate(params)` | 법원 경매 예상 낙찰가 | JSON |
| `courtAuctionStats(params)` | 법원 경매 지역·용도 통계 | JSON |
| `courtAuctionMarket(params)` | 법원 경매 시세 비교 | JSON |
| `courtAuctionRights(params)` | 법원 경매 권리관계 요약 | JSON |
| `courtAuctionReport(params)` | 법원 경매 종합 보고서 | JSON |
| `courtAuctionAi(params)` | 법원 경매 AI 분석 | JSON |
| `courtAuctionBidCalc(params)` | 법원 경매 입찰가 계산 | JSON |
| `courtAuctionBatch(params)` | 법원 경매 대량 일괄 분석 | JSON |
| `courtAuctionBrief(params)` | 법원 경매 고객 브리핑 | JSON |
| `courtAuctionRecommend(params)` | 법원 경매 조건 맞춤 추천 | JSON |
| `courtAuctionCompare(params)` | 법원 경매 물건 비교 분석 | JSON |
| `courtAuctionInvestment(params)` | 법원 경매 수익형 투자·대출 분석 | JSON |
| `courtAuctionMarketReport(params)` | 법원 경매 시장 리포트 | JSON |
| `geocode(params)` | 주소·필지 입지 분석 | JSON |
| `bizSearchPro(params)` | 사업자 통합 검색 Pro — 2026-12-16 폐지, `bizSearch` 를 쓰세요 | JSON |
| `bizSearchMarketing(params)` | 마케팅 채널 사업자 검색 | JSON |
| `bizSearchMobile(params)` | 휴대폰 번호 보유 사업자 검색 | JSON |
| `bizSearchEmail(params)` | 이메일 보유 사업자 검색 | JSON |
| `bizBulkMatch(params)` | 거래처 목록 일괄 정제 — 매칭 1건 10P(전화번호·이메일이 담긴 건 20P), 매칭 없는 건 0P | JSON |
| `bizAddressHistory(params)` | 주소 영업 이력 — 1회 40P(전화번호·이메일 포함 60P), 결과 없음 0P | JSON |
| `bizWorkforce(params)` | 사업장 인원 지표 — 1회 30P(전화번호·이메일 포함 40P), 자료 없음 0P | JSON |
| `bizBidProfile(params)` | 조달 실적 프로필 — 1회 40P(전화번호·이메일 포함 50P), 자료 없음 0P | JSON |
| `bizChangeFeed(params)` | 개업·폐업 업체 조회 — 1건 20P(전화번호·이메일이 담긴 건 30P), 새 항목 없음 0P | JSON |
| `bizDataFile(params)` | 사업자 데이터 파일 — 1건 5P(전화번호·이메일이 담긴 건 10P), 1,000~10,000건, 7일 안 다시 받기·묶음 목록 0P | JSON |
| `bizSearchSeller(params)` | 온라인 셀러·쇼핑몰 사업자 검색 | JSON |
| `bizSearchFresh(params)` | 신설 사업자·법인 검색 | JSON |
| `bizSearchClosed(params)` | 휴·폐업 변동 사업자 검색 | JSON |
| `bizSearchFood(params)` | 외식·요식업 사업자 검색 | JSON |
| `bizSearchCafe(params)` | 카페·디저트 사업자 검색 | JSON |
| `bizSearchMedical(params)` | 병원·약국·의료기관 검색 | JSON |
| `bizSearchBeauty(params)` | 뷰티·미용·헬스 사업자 검색 | JSON |
| `bizSearchAcademy(params)` | 교육·학원·교습소 검색 | JSON |
| `bizSearchFactory(params)` | 전국 등록공장·제조업 검색 | JSON |
| `bizSearchIt(params)` | IT·소프트웨어·스타트업 검색 | JSON |
| `bizSearchConstruction(params)` | 건설·건축·인테리어 사업자 검색 | JSON |
| `bizSearchRealty(params)` | 부동산·공인중개사 검색 | JSON |
| `bizSearchRegion(params)` | 지역별 사업자 검색 | JSON |
| `bizSearchNearby(params)` | 위치 반경 기반 사업자 검색 | JSON |
| `bizSearchScale(params)` | 근로자수·기업 규모별 검색 | JSON |
| `bizSearchFinance(params)` | 기업 재무·상장사 검색 | JSON |
| `bizSearchVenture(params)` | 벤처기업·투자유치 기업 검색 | JSON |
| `bizSearchProcurement(params)` | 공공 입찰 참여 기업 검색 | JSON |
| `bizSearchStats(params)` | 사업자 통계·시장 분석 API | JSON |
| `bizPackageLead(params)` | B2B 영업 리드 패키지 API | JSON |
| `bizPackageCompany(params)` | 기업 종합 분석 패키지 API | JSON |
| `bizPackageRegion(params)` | 상권·지역 분석 패키지 API | JSON |
| `vehicleVin(params)` | 차량 차대번호 해석 | JSON |
| `vehicleMaintenanceKit(params)` | 차량 정비 소모품 키트 | JSON |
| `ipIntel(params)` | IP 평판 통합 조회 | JSON |
| `requestFamilyCertBasic(input)` / `getFamilyCertBasic(transactionId)` | 기본증명서 | JSON |
| `requestFamilyCertFamily(input)` / `getFamilyCertFamily(transactionId)` | 가족관계증명서 | JSON |
| `requestFamilyCertMarriage(input)` / `getFamilyCertMarriage(transactionId)` | 혼인관계증명서 | JSON |
| `requestFamilyCertBasicDetail(input)` / `getFamilyCertBasicDetail(transactionId)` | 기본증명서 상세 | JSON |
| `requestFamilyCertFamilyDetail(input)` / `getFamilyCertFamilyDetail(transactionId)` | 가족관계증명서 상세 | JSON |
| `requestFamilyCertMarriageDetail(input)` / `getFamilyCertMarriageDetail(transactionId)` | 혼인관계증명서 상세 | JSON |
| `requestFamilyCertAdoption(input)` / `getFamilyCertAdoption(transactionId)` | 입양관계증명서 | JSON |
| `requestFamilyCertAdoptionDetail(input)` / `getFamilyCertAdoptionDetail(transactionId)` | 입양관계증명서 상세 | JSON |
| `requestFamilyCertFullAdoption(input)` / `getFamilyCertFullAdoption(transactionId)` | 친양자입양관계증명서 | JSON |
| `requestFamilyCertFullAdoptionDetail(input)` / `getFamilyCertFullAdoptionDetail(transactionId)` | 친양자입양관계증명서 상세 | JSON |
| `requestNhisPaymentCertificate(input)` / `getNhisPaymentCertificate(transactionId)` | 건강보험료 납부확인서 | JSON |
| `requestWithholdingSubmitHistory(input)` / `getWithholdingSubmitHistory(transactionId)` | 지급명세서 제출내역 | JSON |
| `requestWageIncomeStatement(input)` / `getWageIncomeStatement(transactionId)` | 근로소득지급명세서 | JSON |
| `requestVehicleOwnerVerify(input)` / `getVehicleOwnerVerify(transactionId)` | 차량 소유자 확인 | JSON |
| `requestImmigrationFactCert(input)` / `getImmigrationFactCert(transactionId)` | 출입국에 관한 사실증명 | JSON |
| `requestNhisBundle(input)` / `getNhisBundle(transactionId)` | 건강보험 통합조회· | JSON |
| `requestFamilyCertBundle(input)` / `getFamilyCertBundle(transactionId)` | 가족관계 증명서 통합 | JSON |
| `requestNpsCertBundle(input)` / `getNpsCertBundle(transactionId)` | 국민연금 증명서 통합 | JSON |
| `requestNpsInsolvencyBundle(input)` / `getNpsInsolvencyBundle(transactionId)` | 개인회생 국민연금 증빙 통합 | JSON |
| `requestHanacardBizStatement(input)` / `getHanacardBizStatement(transactionId)` | 하나카드 법인카드 이용대금명세서조회 | JSON |
| `requestHanacardBizNextPayment(input)` / `getHanacardBizNextPayment(transactionId)` | 하나카드 법인카드 결제예정내역조회 | JSON |
| `requestHanacardBizOverdue(input)` / `getHanacardBizOverdue(transactionId)` | 하나카드 법인카드 연체현황조회 | JSON |
| `requestHanacardBizMonthlyUsage(input)` / `getHanacardBizMonthlyUsage(transactionId)` | 하나카드 법인카드 월별사용액조회 | JSON |
| `requestHanacardBizSlipHistory(input)` / `getHanacardBizSlipHistory(transactionId)` | 하나카드 법인카드 매입전표조회 | JSON |
| `requestShinhancardBizStatement(input)` / `getShinhancardBizStatement(transactionId)` | 신한카드 법인카드 이용대금명세서조회 | JSON |
| `requestShinhancardBizNextPayment(input)` / `getShinhancardBizNextPayment(transactionId)` | 신한카드 법인카드 결제예정내역조회 | JSON |
| `requestShinhancardBizOverdue(input)` / `getShinhancardBizOverdue(transactionId)` | 신한카드 법인카드 연체현황조회 | JSON |
| `requestShinhancardBizMonthlyUsage(input)` / `getShinhancardBizMonthlyUsage(transactionId)` | 신한카드 법인카드 월별사용액조회 | JSON |
| `requestShinhancardBizSlipHistory(input)` / `getShinhancardBizSlipHistory(transactionId)` | 신한카드 법인카드 매입전표조회 | JSON |
| `requestLottecardBizStatement(input)` / `getLottecardBizStatement(transactionId)` | 롯데카드 법인카드 이용대금명세서조회 | JSON |
| `requestLottecardBizNextPayment(input)` / `getLottecardBizNextPayment(transactionId)` | 롯데카드 법인카드 결제예정내역조회 | JSON |
| `requestLottecardBizOverdue(input)` / `getLottecardBizOverdue(transactionId)` | 롯데카드 법인카드 연체현황조회 | JSON |
| `requestLottecardBizMonthlyUsage(input)` / `getLottecardBizMonthlyUsage(transactionId)` | 롯데카드 법인카드 월별사용액조회 | JSON |
| `requestLottecardBizSlipHistory(input)` / `getLottecardBizSlipHistory(transactionId)` | 롯데카드 법인카드 매입전표조회 | JSON |
| `requestWooricardBizStatement(input)` / `getWooricardBizStatement(transactionId)` | 우리카드 법인카드 이용대금명세서조회 | JSON |
| `requestWooricardBizNextPayment(input)` / `getWooricardBizNextPayment(transactionId)` | 우리카드 법인카드 결제예정내역조회 | JSON |
| `requestWooricardBizOverdue(input)` / `getWooricardBizOverdue(transactionId)` | 우리카드 법인카드 연체현황조회 | JSON |
| `requestWooricardBizMonthlyUsage(input)` / `getWooricardBizMonthlyUsage(transactionId)` | 우리카드 법인카드 월별사용액조회 | JSON |
| `requestWooricardBizSlipHistory(input)` / `getWooricardBizSlipHistory(transactionId)` | 우리카드 법인카드 매입전표조회 | JSON |
| `requestNhcardBizStatement(input)` / `getNhcardBizStatement(transactionId)` | NH농협카드 법인카드 이용대금명세서조회 | JSON |
| `requestNhcardBizNextPayment(input)` / `getNhcardBizNextPayment(transactionId)` | NH농협카드 법인카드 결제예정내역조회 | JSON |
| `requestNhcardBizOverdue(input)` / `getNhcardBizOverdue(transactionId)` | NH농협카드 법인카드 연체현황조회 | JSON |
| `requestNhcardBizMonthlyUsage(input)` / `getNhcardBizMonthlyUsage(transactionId)` | NH농협카드 법인카드 월별사용액조회 | JSON |
| `requestNhcardBizSlipHistory(input)` / `getNhcardBizSlipHistory(transactionId)` | NH농협카드 법인카드 매입전표조회 | JSON |
| `requestHanacardBizTransactionDetail(input)` / `getHanacardBizTransactionDetail(transactionId)` | 하나카드 법인카드 이용내역상세조회 | JSON |
| `requestShinhancardBizTransactionDetail(input)` / `getShinhancardBizTransactionDetail(transactionId)` | 신한카드 법인카드 이용내역상세조회 | JSON |
| `requestLottecardBizTransactionDetail(input)` / `getLottecardBizTransactionDetail(transactionId)` | 롯데카드 법인카드 이용내역상세조회 | JSON |
| `requestWooricardBizTransactionDetail(input)` / `getWooricardBizTransactionDetail(transactionId)` | 우리카드 법인카드 이용내역상세조회 | JSON |
| `requestNhcardBizTransactionDetail(input)` / `getNhcardBizTransactionDetail(transactionId)` | NH농협카드 법인카드 이용내역상세조회 | JSON |
| `requestBccardBizTransactionDetail(input)` / `getBccardBizTransactionDetail(transactionId)` | BC카드 법인카드 이용내역상세조회 | JSON |
| `requestWetaxHistory(input)` / `getWetaxHistory(transactionId)` | 지방세 내역조회 | JSON |
| `requestNhBizAccountDetail(input)` / `getNhBizAccountDetail(transactionId)` | NH농협은행 기업 계좌상세 조회 | JSON |
| `requestNhBizPassbookCopy(input)` / `getNhBizPassbookCopy(transactionId)` | NH농협은행 기업 통장사본 조회 | JSON |
| `requestWooriBizPassbookCopy(input)` / `getWooriBizPassbookCopy(transactionId)` | 우리은행 기업 통장사본 조회 | JSON |
| `requestNhBizForeignAccountList(input)` / `getNhBizForeignAccountList(transactionId)` | NH농협은행 기업 외화계좌 조회 | JSON |
| `requestNhBizLoanAccountList(input)` / `getNhBizLoanAccountList(transactionId)` | NH농협은행 기업 대출계좌 조회 | JSON |
| `requestWooriBizForeignAccountList(input)` / `getWooriBizForeignAccountList(transactionId)` | 우리은행 기업 외화계좌 조회 | JSON |
| `requestWooriBizLoanAccountList(input)` / `getWooriBizLoanAccountList(transactionId)` | 우리은행 기업 대출계좌 조회 | JSON |
| `requestNhBizBankBundle(input)` / `getNhBizBankBundle(transactionId)` | NH농협은행 기업 계좌·거래내역 통합조회 | JSON |
| `requestWooriBizBankBundle(input)` / `getWooriBizBankBundle(transactionId)` | 우리은행 기업 계좌·거래내역 통합조회 | JSON |
| `requestBccardBizCardList(input)` / `getBccardBizCardList(transactionId)` | BC카드 법인카드 목록조회 | JSON |
| `requestBccardBizTransactionHistory(input)` / `getBccardBizTransactionHistory(transactionId)` | BC카드 법인카드 이용내역조회 | JSON |
| `requestShinhancardBizCardList(input)` / `getShinhancardBizCardList(transactionId)` | 신한카드 법인카드 목록조회 | JSON |
| `requestShinhancardBizTransactionHistory(input)` / `getShinhancardBizTransactionHistory(transactionId)` | 신한카드 법인카드 이용내역조회 | JSON |
| `requestPkgCorporateLoanCheck(input)` / `getPkgCorporateLoanCheck(transactionId)` | 법인 대출·정책자금 패키지 | JSON |
| `requestPkgPhoneSaleCheck(input)` / `getPkgPhoneSaleCheck(transactionId)` | 휴대폰 판매 고객확인 패키지 | JSON |
| `requestPkgPhoneRecycleCheck(input)` / `getPkgPhoneRecycleCheck(transactionId)` | 중고폰 매입·거래 검증 패키지 | JSON |
| `requestPkgRentalCustomerCheck(input)` / `getPkgRentalCustomerCheck(transactionId)` | 렌탈 고객 확인 패키지 | JSON |
| `requestPkgRentalInstallCheck(input)` / `getPkgRentalInstallCheck(transactionId)` | 렌탈 설치지·계약지 확인 패키지 | JSON |
| `requestPkgSellerOnboardingCheck(input)` / `getPkgSellerOnboardingCheck(transactionId)` | 온라인 판매업자 온보딩 패키지 | JSON |
| `requestPkgRentalBizCheck(input)` / `getPkgRentalBizCheck(transactionId)` | 렌탈 법인·사업자 계약 검증 패키지 | JSON |
| `scourtCase({ court, case_no, party_name })` | 법원 사건 조회 | JSON |
| `requestPkgDriverHiringCheck(input)` / `getPkgDriverHiringCheck(transactionId)` | 운전직 채용 패키지 | JSON |
| `requestPkgCareerVerification(input)` / `getPkgCareerVerification(transactionId)` | 경력 검증 패키지 | JSON |
| `requestPkgYearEndTaxCheck(input)` / `getPkgYearEndTaxCheck(transactionId)` | 연말정산·종소세 패키지 | JSON |
| `requestPkgPersonalRehabilitationCheck(input)` / `getPkgPersonalRehabilitationCheck(transactionId)` | 개인회생·파산 신청 패키지 | JSON |
| `requestPkgBusinessLoanCheck(input)` / `getPkgBusinessLoanCheck(transactionId)` | 사업자 대출·정책자금 패키지 | JSON |
| `requestPkgBusinessClosureCheck(input)` / `getPkgBusinessClosureCheck(transactionId)` | 폐업 정리 패키지 | JSON |
| `requestPkgRentalEligibilityCheck(input)` / `getPkgRentalEligibilityCheck(transactionId)` | 대여 자격 확인 패키지 | JSON |
| `requestPkgTrafficAccidentCheck(input)` / `getPkgTrafficAccidentCheck(transactionId)` | 교통사고 처리 패키지 | JSON |
| `requestPkgHealthcareCheck(input)` / `getPkgHealthcareCheck(transactionId)` | 헬스케어 조회 패키지 | JSON |
| `requestPkgVatFilingCheck(input)` / `getPkgVatFilingCheck(transactionId)` | 부가가치세 통합 조회 패키지 | JSON |
| `requestPkgFranchiseSalesCheck(input)` / `getPkgFranchiseSalesCheck(transactionId)` | 가맹점 매출 정산 패키지 | JSON |
| `requestPkgCounterpartyDocsCheck(input)` / `getPkgCounterpartyDocsCheck(transactionId)` | 거래처 검증 서류 패키지 | JSON |
| `vehicleTotalCheck(input)` | 자동차 종합 조회 패키지(필수 입력: car_no) | JSON |
| `realestateTotalCheck(input)` | 부동산 통합 조회 패키지(address 또는 pnu 중 하나) | JSON |
| `threatIpCheck(input)` | IP 위협 이력 조회(필수 입력: ip) | JSON |
| `threatWalletCheck(input)` | 가상자산 지갑 위협 이력 조회(필수 입력: address) | JSON |
| `threatPhoneCheck(input)` | 해외 발신번호 신고 이력 조회(필수 입력: phone) | JSON |
| `threatIpList({ page, limit, category })` | 악성 IP 목록 조회(모두 선택) | JSON |
| `ipThreat({ ip })` | IP 위협·악성 행위 조회 | JSON |
| `ipThreatBulk({ ips })` | IP 대량 위협 조회(최대 1,000개 배열) | JSON |
| `ipThreatFeed({ since, level })` | IP 위협 피드 전체·변경분(모두 선택) | JSON |
| `fileConvert({ file, to })` | 파일 형식 변환(한글·워드·엑셀·PPT·이메일·전자책·이미지 등, 필수 입력: file, to) | 파일(여러 개면 ZIP) |
| `hwpToPdf({ file })` | 한글(HWP·HWPX) 파일을 PDF로 변환 | PDF |
| `fileToMarkdown({ file })` | 문서 파일을 Markdown으로 변환 | JSON |
| `fileConvertFormats()` | 지원 형식 목록(무료) | JSON |
| `removeWatermarkImage({ image, rights_confirmed: '1' })` | 이미지 워터마크 제거(편집 권한이 있는 파일만) | 이미지 |
| `removeWatermarkPdf({ pdf, rights_confirmed: '1' })` | PDF 배경 글자·도장 워터마크 제거(편집 권한이 있는 파일만) | PDF |
| `removeWatermarkVideo({ video, regions, rights_confirmed: '1' })` | 동영상 고정 워터마크 제거(2분 이하, 편집 권한이 있는 파일만) | MP4 |
| `buildingStdValue({ address, dong, ho, page_size })` | 건축물 시가표준액 조회(address 또는 pnu 중 하나, 금액 상태 `data.value_status`, 줄마다 원래 금액 `original_std_value`·계산된 금액 `calculated_std_value`) | JSON |
| `houseMarketValue(input)` | 주택 시가인정액 조회(필수 입력: base_date, address 또는 pnu) | JSON |
| `propertyTradeCases({ property_type, address, base_date })` | 부동산 거래사례 조회(필수 입력: property_type, address 또는 pnu). 같은 필지 `data.same_parcel`, 같은 법정동 `data.same_area` | JSON |
| `requestCadastralMap(input)` / `getCadastralMap(transactionId)` | 지적도 등본 발급(address 또는 pnu 중 하나) | JSON |
| `requestForestMap(input)` / `getForestMap(transactionId)` | 임야도 등본 발급(address 또는 pnu 중 하나) | JSON |
| `registryAiAnalysis(params)` | 등기부등본 AI 권리분석 | JSON 또는 PDF |
| `registryRealestateAi(params)` | 부동산 등기 열람 + AI 권리분석 | JSON 또는 PDF |
| `courtAuctionRightsAiRequest(params)` / `courtAuctionRightsAiResult(jobId)` / `courtAuctionRightsAi(params)` | 경매 물건 권리분석(등기 직접 입력) — 요청·결과·동기 | JSON 또는 PDF |
| `courtAuctionTotalAiRequest(params)` / `courtAuctionTotalAiResult(jobId)` / `courtAuctionTotalAi(params)` | 경매 물건 토탈 권리분석(등기 열람·발급 포함) — 요청·결과·동기 | JSON 또는 PDF |
| `registryRisk(params)` | 등기부등본 위험 분석 | JSON |
| `leaseSafetyCheck(params)` | 전세·임대차 안전 점검 | JSON |
| `counterpartyComplianceReport(params)` | 거래처 컴플라이언스 리포트 | JSON |
| `naverRank(params)` | 네이버 검색 순위 | JSON |
| `jobPostings(params)` | 채용공고 검색 | JSON |
| `hiringSignal(params)` | 채용 증가 신호 | JSON |
| `usedCarPrice({ keyword, year_from, year_to, grade })` | 중고차 시세(판매 희망가, 연식·등급 조건) | JSON |
| `carMarketTrend({ keyword, year_from, year_to, grade })` | 차종별 시세 추이(가격대·연식별 분포) | JSON |
| `aptSchool(params)` | 학교 기본정보·위치 조회 | JSON |
| `commercialZone(params)` | 상권 업종 분석 | JSON |
| `auctionInsight(params)` | 경매 수익성 분석 | JSON |

## 에이픽이 지원하는 전체 상품 (722개)

에이픽의 모든 상품은 **같은 인증키 하나**로 쓸 수 있습니다. 상품마다 이용 방법은 세 가지입니다.

| 이용 방법 | 안내 |
| --- | --- |
| 기능별 패키지 | 아래 표의 "기능별 패키지"에 있는 상품은 `npm install <패키지>` 로 설치해 바로 씁니다. 저장소는 `https://github.com/lead788/<패키지>` 입니다. |
| 통합 SDK [`apick-api`](https://www.npmjs.com/package/apick-api) · AI 도구 [`apick-mcp`](https://www.npmjs.com/package/apick-mcp) | 별도 패키지가 없는 상품을 포함해 **모든 상품**을 쓸 수 있습니다. 코드에서는 `apick-api`, Claude·Cursor 같은 AI 에이전트에서는 `apick-mcp` 를 쓰세요. |
| REST API | 어떤 언어에서든 HTTP 로 **모든 상품**을 호출합니다. [REST 연동 가이드](https://apick.app/dev_guide/start?utm_source=npm&utm_medium=apick-api&utm_campaign=apick-api)와 [전체 상품 목록](https://apick.app/all_products_list?utm_source=npm&utm_medium=apick-api&utm_campaign=apick-api)에서 입력값과 응답을 확인하세요. |

기능별 패키지 109종을 한곳에 모은 목록은 [awesome-korean-api](https://github.com/lead788/awesome-korean-api) 에서도 볼 수 있습니다. 패키지가 없는 상품도 `apick-api`·`apick-mcp`·REST API 로 같은 요금에 쓸 수 있습니다.

<details>
<summary><b>계좌·본인 확인 (171개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 진위 확인 | [`korean-tax-verify`](https://www.npmjs.com/package/korean-tax-verify) — 전자세금계산서 발급사실 확인<br>[`korean-id-verify`](https://www.npmjs.com/package/korean-id-verify) — (텍스트) 주민등록증 진위 확인, (텍스트) 운전면허증 진위 확인, (텍스트) 여권 진위 확인, (텍스트) 주민등록등본 진위 확인, (텍스트) 외국인등록증 진위 확인<br>[`korean-id-image-verify`](https://www.npmjs.com/package/korean-id-image-verify) — (이미지·PDF) 주민등록증 진위 확인, (이미지·PDF) 운전면허증 진위 확인, (이미지·PDF) 여권 진위 확인<br>[`korean-document-authenticity`](https://www.npmjs.com/package/korean-document-authenticity) — (이미지·PDF) 주민등록등본 진위 확인, (이미지·PDF) 외국인등록증 진위 확인<br>[`korean-name-rrn-verify`](https://www.npmjs.com/package/korean-name-rrn-verify) — 성명/주민등록번호 실명확인 | - |
| 금융 | [`korean-transfer-1won`](https://www.npmjs.com/package/korean-transfer-1won) — 1원 인증<br>[`korean-interest-rate`](https://www.npmjs.com/package/korean-interest-rate) — 대출금리 조회, 국제금리 조회<br>[`korean-account-holder`](https://www.npmjs.com/package/korean-account-holder) — 계좌 예금주 실명 조회, 은행코드 조회 | KB국민카드 법인카드 이용대금명세서 조회 · KB국민카드 법인카드 결제예정내역 조회 · KB국민카드 법인카드 연체현황 조회 · KB국민카드 법인카드 월별사용액 조회 · KB국민카드 법인카드 매입전표 조회 · 하나카드 법인카드 이용대금명세서 조회 · 하나카드 법인카드 결제예정내역 조회 · 하나카드 법인카드 연체현황 조회 · 하나카드 법인카드 월별사용액 조회 · 하나카드 법인카드 매입전표 조회 · 신한카드 법인카드 이용대금명세서 조회 · 신한카드 법인카드 결제예정내역 조회 · 신한카드 법인카드 연체현황 조회 · 신한카드 법인카드 월별사용액 조회 · 신한카드 법인카드 매입전표 조회 · 롯데카드 법인카드 이용대금명세서 조회 · 롯데카드 법인카드 결제예정내역 조회 · 롯데카드 법인카드 연체현황 조회 · 롯데카드 법인카드 월별사용액 조회 · 롯데카드 법인카드 매입전표 조회 · 우리카드 법인카드 이용대금명세서 조회 · 우리카드 법인카드 결제예정내역 조회 · 우리카드 법인카드 연체현황 조회 · 우리카드 법인카드 월별사용액 조회 · 우리카드 법인카드 매입전표 조회 · NH농협카드 법인카드 이용대금명세서 조회 · NH농협카드 법인카드 결제예정내역 조회 · NH농협카드 법인카드 연체현황 조회 · NH농협카드 법인카드 월별사용액 조회 · NH농협카드 법인카드 매입전표 조회 · 하나카드 법인카드 이용내역상세 조회 · 신한카드 법인카드 이용내역상세 조회 · 롯데카드 법인카드 이용내역상세 조회 · 우리카드 법인카드 이용내역상세 조회 · NH농협카드 법인카드 이용내역상세 조회 · BC카드 법인카드 이용내역상세 조회 · 국민은행 계좌목록 조회 · 국민은행 계좌 거래내역 조회 · 국민은행 기업 계좌목록 조회 · 국민은행 기업 계좌 거래내역 조회 · IBK기업은행 계좌목록 조회 · IBK기업은행 계좌 거래내역 조회 · IBK기업은행 기업 계좌목록 조회 · IBK기업은행 기업 계좌 거래내역 조회 · 하나은행 계좌목록 조회 · 하나은행 계좌 거래내역 조회 · 하나은행 기업 계좌목록 조회 · 하나은행 기업 계좌 거래내역 조회 · NH농협은행 계좌목록 조회 · NH농협은행 계좌 거래내역 조회 · KB국민은행 계좌 상세정보 조회 · KB국민은행 기업 계좌 상세정보 조회 · IBK기업은행 계좌 상세내역 조회 · IBK기업은행 기업 계좌 상세내역 조회 · 하나은행 계좌 상세정보 조회 · 하나은행 기업 계좌 상세정보 조회 · NH농협은행 계좌 상세정보 조회 · KB국민은행 이체한도 조회 · 신한은행 기업 이체한도 조회 · 우리은행 기업 이체한도 조회 · NH농협은행 기업 이체한도 조회 · BC카드 법인카드 한도 조회 · 신한카드 법인카드 한도 조회 · 하나카드 법인카드 한도 조회 · 하나은행 기업 법인카드 한도 조회 · 우리은행 기업 법인카드 한도 조회 · 신한은행 기업 법인카드 한도 조회 · 롯데카드 법인카드 목록 조회 · 롯데카드 법인카드 이용내역 조회 · 롯데카드 법인카드 한도 조회 · 우리카드 법인카드 목록 조회 · 우리카드 법인카드 이용내역 조회 · 우리카드 법인카드 한도 조회 · NH농협카드 법인카드 목록 조회 · NH농협카드 법인카드 이용내역 조회 · NH농협카드 법인카드 한도 조회 · KB국민은행 기업 이체한도 조회 · IBK기업은행 이체한도 조회 · IBK기업은행 기업 이체한도 조회 · 하나은행 출금가능금액·이체한도 조회 · 하나은행 기업 출금가능금액·이체한도 조회 · NH농협은행 이체한도 조회 · KB국민은행 통장사본 조회 · KB국민은행 기업 통장사본 조회 · IBK기업은행 통장사본 조회 · IBK기업은행 기업 통장사본 조회 · 하나은행 통장사본 조회 · 하나은행 기업 통장사본 조회 · NH농협은행 통장사본 조회 · KB국민은행 계좌·거래내역 통합 조회 · KB국민은행 기업 계좌·거래내역 통합 조회 · IBK기업은행 계좌·거래내역 통합 조회 · IBK기업은행 기업 계좌·거래내역 통합 조회 · 하나은행 계좌·거래내역 통합 조회 · 하나은행 기업 계좌·거래내역 통합 조회 · 신한은행 기업 계좌목록 조회 · 신한은행 기업 계좌 거래내역 조회 · 신한은행 기업 계좌 상세내역 조회 · 신한은행 기업 통장사본 조회 · 신한은행 기업 계좌·거래내역 통합 조회 · 우리은행 기업 계좌목록 조회 · 우리은행 기업 계좌 거래내역 조회 · 우리은행 기업 계좌상세 조회 · NH농협은행 기업 계좌상세 조회 · NH농협은행 기업 통장사본 조회 · 우리은행 기업 통장사본 조회 · NH농협은행 기업 외화계좌 조회 · NH농협은행 기업 대출계좌 조회 · 우리은행 기업 외화계좌 조회 · 우리은행 기업 대출계좌 조회 · NH농협은행 기업 계좌·거래내역 통합 조회 · 우리은행 기업 계좌·거래내역 통합 조회 · NH농협은행 기업 계좌목록 조회 · NH농협은행 기업 계좌 거래내역 조회 · NH농협은행 계좌·거래내역 통합 조회 · KB국민카드 법인카드 목록 조회 · KB국민카드 법인카드 한도 조회 · KB국민카드 법인카드 카드상세 조회 · KB국민카드 법인카드 이용내역 조회 · KB국민카드 법인카드 이용내역상세 조회 · BC카드 법인카드 목록 조회 · BC카드 법인카드 이용내역 조회 · 신한카드 법인카드 목록 조회 · 신한카드 법인카드 이용내역 조회 · 하나은행 기업 법인카드 목록·결제예정 조회 · 하나은행 기업 법인카드 승인내역 조회 · 하나카드 법인카드 목록 조회 · 하나카드 법인카드 이용내역 조회 · 신한은행 기업 법인카드 목록 조회 · 신한은행 기업 법인카드 이용내역 조회 · 우리은행 기업 법인카드 목록 조회 · IBK기업은행 법인카드 목록 조회 · IBK기업은행 법인카드 한도 조회 · IBK기업은행 법인카드 이용내역 조회 · IBK기업은행 법인카드 이용내역상세 조회 · IBK기업은행 법인카드 월별 결제금액 조회 · IBK기업은행 법인카드 이번 결제예정금액 조회 · IBK기업은행 법인카드 이용대금명세서 조회 · IBK기업은행 법인카드 연체현황 조회 · IBK기업은행 법인카드 매출표매입내역 조회 · IBK기업은행 법인카드 교통·하이패스 이용내역 조회 · 계좌 예금주 일치 확인 |
| 정보 조회 | [`korean-pccc`](https://www.npmjs.com/package/korean-pccc) — 개인통관고유부호, 개인통관고유부호 조회 | - |
| 유효성 검사 | [`korean-email-validator`](https://www.npmjs.com/package/korean-email-validator) — 이메일 유효성 검사, 이메일 위험도 일괄 검사<br>[`korean-phone-validator`](https://www.npmjs.com/package/korean-phone-validator) — 전화번호 유효성 검사, 스팸/광고/범죄 전화번호 조회 | - |
| 자격·진위확인 | [`korean-qualification-verify`](https://www.npmjs.com/package/korean-qualification-verify) — 자격 확인서 진위확인 조회 | - |
| 개인 검증·채용 | [`korean-verification-packages`](https://www.npmjs.com/package/korean-verification-packages) — 운전직 채용 패키지 조회, 경력 검증 패키지 조회 | 헬스케어 조회 패키지 조회 · 휴대폰 판매 고객확인 패키지 조회 · 중고폰 매입·거래 검증 패키지 조회 |

</details>

<details>
<summary><b>사업자·기업·입찰 (158개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 입찰·조달 | [`korean-bid-notice`](https://www.npmjs.com/package/korean-bid-notice) — 입찰 기회 분석, 낙찰 경쟁 분석<br>[`korean-debarred-company`](https://www.npmjs.com/package/korean-debarred-company) — 부정당제재 업체 조회 | - |
| 기업·공시 | [`korean-corp-disclosure`](https://www.npmjs.com/package/korean-corp-disclosure) — 공시 이벤트 분석, 기업 스냅샷, 재무 건전성 분석<br>[`korean-corp-finance`](https://www.npmjs.com/package/korean-corp-finance) — 기업 재무정보 | 재무 추이 분석 · 주주·임원·자사주 현황 · 기업 종합 리포트 · 기업 개황 조회 |
| 부동산 | [`korean-real-estate-trade`](https://www.npmjs.com/package/korean-real-estate-trade) — 매매 시장 분석, 전월세 시장 분석<br>[`korean-public-price`](https://www.npmjs.com/package/korean-public-price) — 공시가격 추이 분석, 상가·오피스텔 기준시가<br>[`korean-land-analysis`](https://www.npmjs.com/package/korean-land-analysis) — 토지 종합 분석, 주소·필지 입지 분석<br>[`korean-building-register`](https://www.npmjs.com/package/korean-building-register) — 건축물대장 조회, 건축물대장 등본 발급 접수<br>[`korean-tax-verify`](https://www.npmjs.com/package/korean-tax-verify) — 등기·증명서 발급확인, 국세 증명서 원본 확인<br>[`korean-court-auction`](https://www.npmjs.com/package/korean-court-auction) — 법원 경매 사건 조회, 법원 경매 목록 검색, 법원 경매 물건 사진, 법원 경매 신규·변경 피드<br>[`korean-court-auction-analysis`](https://www.npmjs.com/package/korean-court-auction-analysis) — 법원 경매 주소 역조회, 법원 경매 예상 낙찰가, 법원 경매 지역·용도 통계, 법원 경매 시세 비교, 법원 경매 권리관계 요약, 법원 경매 종합 보고서<br>[`korean-court-auction-docs`](https://www.npmjs.com/package/korean-court-auction-docs) — 법원 경매 문서<br>[`korean-building-register-issue`](https://www.npmjs.com/package/korean-building-register-issue) — 건축물대장 초본 발급 접수<br>[`korean-land-register`](https://www.npmjs.com/package/korean-land-register) — 토지(임야)대장 등본 발급 접수<br>[`korean-realestate-registry`](https://www.npmjs.com/package/korean-realestate-registry) — 부동산 등기 검색, 부동산 등기 열람·발급<br>[`korean-corp-registry`](https://www.npmjs.com/package/korean-corp-registry) — 법인 등기 검색, 법인 등기 열람·발급<br>[`korean-registry-watch`](https://www.npmjs.com/package/korean-registry-watch) — 등기 변동 모니터링<br>[`korean-realestate-report`](https://www.npmjs.com/package/korean-realestate-report) — 부동산종합보고서 | 법원 경매 AI 분석 · 법원 경매 입찰가 계산 · 공매 목록 검색 · 공매 신규·변경 피드 · 공매 과거 사건검색 · 공매 주소 역조회 · 공매 예상 낙찰가 · 공매 통계 · 공매 시세 비교 · 공매 종합 보고서 · 공매 입찰가 계산 · 공매 물건 사진 · 공매 문서 · 법원 경매 대량 일괄 분석 · 법원 경매 고객 브리핑 · 법원 경매 조건 맞춤 추천 · 법원 경매 물건 비교 분석 · 법원 경매 수익형 투자·대출 분석 · 법원 경매 시장 리포트 · 법원 경매 감정평가서 · 건축물 소유자 일치 확인 발급 접수 · 지적도 등본 발급 접수 · 임야도 등본 발급 접수 · 렌탈 설치지·계약지 확인 패키지 조회 · 경매 물건 권리분석(등기 직접 입력) · 경매 물건 토탈 권리분석(등기 발급 포함) · 등기부등본 AI 권리분석 · 부동산 등기 열람 + AI 권리분석 · 등기부등본 PDF 분석 · 등기부등본 위험 분석 · 전세·임대차 안전 점검 · 등기신청사건 처리현황 · 건축물 시가표준액 조회 · 주택 시가인정액 조회 · 부동산 거래사례 조회 · 건물 용도 확인(주거용·근생 여부) · 등기부 현재 소유자 일치 확인 · 근저당·전세권 잔존 확인(금액 합계) · 압류·가압류·경매 잔존 확인 · 전세 계약 전 등기부 점검 묶음 · 신탁 등기 여부 확인 · 공유(지분) 소유 여부 확인 · 건물 노후 여부 확인(사용승인 경과 연수) · 매매 계약 전 등기부 점검 묶음 · 건물 전유면적 확인(기준 면적 이상 여부) · 지역지구 지정 확인(용도지역·지구·구역) · 건물 내진설계 적용 확인 · 건물 주차·승강기 확인 · 매물 정보 자동완성 · 전세가율 확인 · 아파트 시세 추이 · 부동산 통합 조회 패키지 |
| 정보 조회 | [`korean-real-estate-trade`](https://www.npmjs.com/package/korean-real-estate-trade) — 부동산 실거래가 조회 | - |
| 사업자 | [`korean-biz-detail`](https://www.npmjs.com/package/korean-biz-detail) — 사업자 정보 조회<br>[`korean-biz-search`](https://www.npmjs.com/package/korean-biz-search) — 사업자 통합 검색<br>[`korean-business-leads`](https://www.npmjs.com/package/korean-business-leads) — 마케팅 채널 사업자 검색, 휴대폰 번호 보유 사업자 검색, 이메일 보유 사업자 검색<br>[`korean-online-seller-search`](https://www.npmjs.com/package/korean-online-seller-search) — 온라인 셀러·쇼핑몰 사업자 검색<br>[`korean-new-closed-business`](https://www.npmjs.com/package/korean-new-closed-business) — 신설 사업자·법인 검색, 휴·폐업 변동 사업자 검색<br>[`korean-industry-business-search`](https://www.npmjs.com/package/korean-industry-business-search) — 외식·요식업 사업자 검색, 카페·디저트 사업자 검색, 병원·약국·의료기관 검색, 뷰티·미용·헬스 사업자 검색, 교육·학원·교습소 검색, 전국 등록공장·제조업 검색, IT·소프트웨어·스타트업 검색, 건설·건축·인테리어 사업자 검색, 부동산·공인중개사 검색<br>[`korean-business-by-area`](https://www.npmjs.com/package/korean-business-by-area) — 지역별 사업자 검색, 위치 반경 기반 사업자 검색, 근로자수·기업 규모별 검색<br>[`korean-business-search-pro`](https://www.npmjs.com/package/korean-business-search-pro) — 기업 재무·상장사 검색, 벤처기업·투자유치 기업 검색, 공공 입찰 참여 기업 검색, 사업자 통계·시장 분석 API<br>[`korean-venture-check`](https://www.npmjs.com/package/korean-venture-check) — 벤처기업 정보조회<br>[`korean-ecommerce-registration`](https://www.npmjs.com/package/korean-ecommerce-registration) — 통신판매업 신고 조회 | B2B 영업 리드 패키지 API · 거래처 목록 일괄 정제 · 주소 영업 이력 조회 · 사업장 인원 지표 조회 · 조달 실적 프로필 조회 · 개업·폐업 업체 조회 · 지역×업종 사업자 데이터 파일 · 기업 종합 분석 패키지 API · 상권·지역 분석 패키지 API · 거래처 컴플라이언스 리포트 · 부정당 제재 여부 확인(예/아니오) · 사업자 정상 영업 확인(예/아니오) · 사업자 대표자 일치 확인(예/아니오) · 거래처 온보딩 점검 묶음(영업·대표자·제재) · 세금계산서 발행 가능 판정 · 법인등기 요약 · 사업자 인허가 조회 · 조달청 계약 현황 조회 |
| 라이선스 정보 | - | 라이선스 정보 조회 · 이용내역 조회 · 결제내역 조회 |
| 기업·B2B | [`korean-verification-packages`](https://www.npmjs.com/package/korean-verification-packages) — 폐업 정리 패키지 조회 | 가맹점 매출 정산 패키지 조회 · 거래처 검증 서류 패키지 조회 · 온라인 판매업자 온보딩 패키지 조회 · 렌탈 법인·사업자 계약 검증 패키지 조회 |
| 사업자·금융 | - | 제재명단 조회(AML 스크리닝) |
| 사업 | - | 상권 밀도 확인 · 사업자 서류 유효 확인 |
| 상권 | - | 개폐업 추이 확인 · 업종 생존율 확인 · 공실 위험 확인 · 가게 영업상태 확인 · 상권 A/B 비교 · 신규 개업 확인 |
| 부동산·자동차 | - | 학교 기본정보·위치 조회 · 상권 업종 분석 · 경매 수익성 분석 · 지역 부동산 뉴스 |

</details>

<details>
<summary><b>차량 (42개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 자동차 | [`korean-car-flooding-check`](https://www.npmjs.com/package/korean-car-flooding-check) — 차량 침수차 여부 조회, 차량 폐차사고처리 여부 조회<br>[`korean-vehicle-data`](https://www.npmjs.com/package/korean-vehicle-data) — 차종별 차량정보 조회, 차량목록 조회, 배출가스 인증정보 조회, 차량 부품정보 조회, 차량 부품 품번 조회<br>[`korean-vehicle-history`](https://www.npmjs.com/package/korean-vehicle-history) — 자동차등록원부 발급 접수, 차량 통합이력 조회<br>[`korean-driver-license-check`](https://www.npmjs.com/package/korean-driver-license-check) — 운전경력증명서 발급 접수, 대여 자격 확인 패키지 조회, 교통사고 처리 패키지 조회<br>[`korean-vehicle-recall`](https://www.npmjs.com/package/korean-vehicle-recall) — 자동차 리콜 여부<br>[`korean-hipass-unpaid`](https://www.npmjs.com/package/korean-hipass-unpaid) — 하이패스 미납 여부<br>[`korean-vehicle-tax-calc`](https://www.npmjs.com/package/korean-vehicle-tax-calc) — 자동차세 계산 | 차량 차대번호 해석 · 차량 정비 소모품 키트 · 차량 부품 적용성 확인 · 운전면허 벌점 조회 · 무인단속내역 조회 · 차량 소유자 확인 발급 접수 · 운전면허 유효 확인 조회 · 차량 말소·검사유효 여부 확인 발급 접수 · 차량 영업용 여부 확인 발급 접수 · 차량 차대번호 일치 확인 발급 접수 · 차량 정기검사 만료 확인 발급 접수 · 차량 압류·저당 여부 확인 조회 · 자동차세 체납 여부 확인 조회 · 의무보험 가입 여부 확인 조회 · 튜닝 이력 확인 조회 · 전손 처리 이력 확인 조회 · 침수 이력 확인(예/아니오) · 리콜·무상점검 대상 확인(예/아니오) · 중고차 매입 점검 묶음(침수·리콜) · 차대번호 해독 확인 · 타이어 규격 일치 확인 · 고속도로 통행료 조회 · 전기차 충전소 조회 · 유가 조회 · 자동차 종합 조회 패키지 |
| 부동산·자동차 | - | 중고차 시세 · 차종별 시세 추이 |

</details>

<details>
<summary><b>문서·서식·변환 (72개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 진위 확인 | [`korean-id-masking`](https://www.npmjs.com/package/korean-id-masking) — 개인정보 마스킹(주민등록번호), 외국인등록증 개인정보 마스킹, 여권 개인정보 마스킹, 주민등록증 개인정보 마스킹, 운전면허증 개인정보 마스킹 | - |
| OCR | [`korean-ocr`](https://www.npmjs.com/package/korean-ocr) — 이미지 텍스트 추출(OCR)<br>[`korean-card-ocr`](https://www.npmjs.com/package/korean-card-ocr) — 사업자 서류 판독(OCR), 결제카드 판독(OCR)<br>[`korean-id-ocr`](https://www.npmjs.com/package/korean-id-ocr) — 주민등록증 텍스트 추출(OCR), 운전면허증 텍스트 추출(OCR)<br>[`korean-passport-ocr`](https://www.npmjs.com/package/korean-passport-ocr) — 여권 텍스트 추출(OCR)<br>[`korean-resident-register-ocr`](https://www.npmjs.com/package/korean-resident-register-ocr) — 주민등록등본 텍스트 추출(OCR)<br>[`korean-foreigner-id-ocr`](https://www.npmjs.com/package/korean-foreigner-id-ocr) — 외국인등록증 텍스트 추출(OCR) | - |
| 파일 변환 | [`korean-face-compare`](https://www.npmjs.com/package/korean-face-compare) — 얼굴 모자이크 처리<br>[`korean-pdf-tools`](https://www.npmjs.com/package/korean-pdf-tools) — PDF 파일 DOCX 변환, PDF 파일 이미지 변환, PDF 파일 합치기, HTML PDF 변환, DOCX 파일을 PDF 파일로 변환<br>[`korean-excel-converter`](https://www.npmjs.com/package/korean-excel-converter) — JSON 데이터 EXCEL 파일 변환, base64 이미지 변환 | 파일 형식 변환 · 한글(HWP) 파일을 PDF로 변환 · 파일을 Markdown으로 변환 |
| 파일 추출 | [`korean-image-moderation`](https://www.npmjs.com/package/korean-image-moderation) — 선정적인 컨텐츠(NSFW) 탐지, 이미지 유사도 비교<br>[`korean-video-tools`](https://www.npmjs.com/package/korean-video-tools) — 동영상 MP3 추출, 동영상 미리보기 이미지 추출, 워드클라우드 생성 | - |
| 워터마크 | [`korean-watermark`](https://www.npmjs.com/package/korean-watermark) — 비가시성 워터마크 삽입, 비가시성 워터마크 조회, PDF 워터마크 삽입, Image 워터마크 삽입 | 이미지 워터마크 제거 · PDF 워터마크 제거 · 동영상 워터마크 제거 |
| 물체 인식 AI | [`korean-face-compare`](https://www.npmjs.com/package/korean-face-compare) — 이미지 얼굴 인식, 얼굴 유사도 비교<br>[`korean-ekyc`](https://www.npmjs.com/package/korean-ekyc) — eKYC 본인확인 | eKYC 임시 토큰 · eKYC 촬영 세션 · eKYC 촬영 서명 |
| 문서 | [`korean-form-document`](https://www.npmjs.com/package/korean-form-document) — 서식 자동작성, 서식 AI 채우기 | 문서 구조화 준비 확인 · 서식 자동채움 입력 정리 · 문서 만들기 · 내 문서 목록 · 내 문서 열기 · 문서 수정 · 문서 삭제 · AI 문서 작성 · 문서 다운로드 견적 · 문서 DOCX 다운로드 · 문서 AI 이용 기준 · 서식·판본 불러오기 · 핵심 문서 작성 기준 · 문서 작성 보조 · 문서 검토 · 문서 첨부 목록 · 문서 첨부 추가 · 문서 첨부 삭제 · 문서·첨부 ZIP 다운로드 · 문서 PDF 다운로드 · 문서 작성 단계 견적 · 대화 문서 작성 시작 · 문서 작성 상태 · 문서 작성 추가 답변 · 문서 초안 저장 · 문서 작성 취소 · 문서 자료·규칙 검증 · 문서 완성본 확정 |

</details>

<details>
<summary><b>생활·행정·세금·보험 증명서 (122개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 금융 | [`korean-crypto-market`](https://www.npmjs.com/package/korean-crypto-market) — 암호화폐 통합 시세·김치프리미엄<br>[`korean-exchange-rate`](https://www.npmjs.com/package/korean-exchange-rate) — 환율 조회(월평균·연평균·일별) | - |
| 사회보험 | [`korean-employment-cert`](https://www.npmjs.com/package/korean-employment-cert) — 재직·보험료 확인 조회<br>[`korean-pension-history`](https://www.npmjs.com/package/korean-pension-history) — 국민연금 가입내역 조회, 국민연금 경력 이력 조회, 국민연금 연금산정용 가입내역 확인서 발급 접수, 국민연금 일시금 지급내역 발급 접수, 국민연금 개인회생 신청용 확인서 발급 접수, 국민연금 연금소득 원천징수영수증 발급 접수, 국민연금 수급증명서 재 발급 접수<br>[`korean-pension-cert`](https://www.npmjs.com/package/korean-pension-cert) — 국민연금 소득공제용 납부확인서 조회, 국민연금 가입자 가입증명 발급 접수, 국민연금 가입자증명서 발급 접수, 국민연금보험료 납부확인서 발급 접수, 국민연금보험료 미납증명 발급 접수, 국민연금 통합 조회<br>[`korean-insurance-premium-cert`](https://www.npmjs.com/package/korean-insurance-premium-cert) — 국가 건강검진 결과 조회, 사업장 4대 사회보험료 조회, 건강·연금보험료 납부 현황 조회, 건강보험 통합조회· 발급 접수<br>[`korean-pension-certificates`](https://www.npmjs.com/package/korean-pension-certificates) — 국민연금 증명서 통합 발급 접수, 개인회생 국민연금 증빙 통합 발급 접수 | - |
| 국세 | [`korean-personal-tax-records`](https://www.npmjs.com/package/korean-personal-tax-records) — 금융소득(이자·배당) 조회, 소득자료 확인 조회, 국세 신고내역 조회, 지급명세서 제출내역 조회, 근로소득지급명세서 조회, 국세 신고서 원본 PDF 조회, 소득 통합 조회, 국세 신고·납부 통합 조회<br>[`korean-cash-receipt`](https://www.npmjs.com/package/korean-cash-receipt) — 현금영수증 소득공제 내역 조회, 현금영수증 발급 접수, 현금영수증 취소 조회, 현금영수증 정정 조회, 현금영수증 발급내역 조회<br>[`korean-income-cert`](https://www.npmjs.com/package/korean-income-cert) — 일용·간이·용역 소득내역 조회<br>[`korean-tax-cert`](https://www.npmjs.com/package/korean-tax-cert) — 국세 납부·환급·체납 조회<br>[`korean-business-sales-purchase`](https://www.npmjs.com/package/korean-business-sales-purchase) — 가맹점 매출내역 누계 조회, 사업자 매입내역 누계 조회, 소비자 사용내역 누계 조회, 사업자 매출 조회, 사업자 매입 조회, 사업자 증빙서류 통합 발급 접수<br>[`korean-tax-clearance-cert`](https://www.npmjs.com/package/korean-tax-clearance-cert) — 소득금액증명 발급 접수, 부가가치세 과세표준증명 발급 접수, 표준재무제표증명 발급 접수, 납부내역증명(납세사실증명) 발급 접수, 납세증명서 발급 접수, 폐업사실증명 발급 접수<br>[`korean-pension-certificates`](https://www.npmjs.com/package/korean-pension-certificates) — 연금보험료등 소득세액 공제확인서 발급 접수<br>[`korean-biz-registration-cert`](https://www.npmjs.com/package/korean-biz-registration-cert) — 사업자등록증명 발급 접수<br>[`korean-etax-invoice`](https://www.npmjs.com/package/korean-etax-invoice) — 전자세금계산서 매출내역 조회, 전자세금계산서 매입내역 조회, 전자세금계산서 매출 합계표 조회, 전자세금계산서 매입 합계표 조회, 전자세금계산서 매입·매출 통계 조회, 전자세금계산서 발급 접수, 수정세금계산서 발급 접수, 전자세금계산서 전송 상태 조회<br>[`korean-tax-invoice-partners`](https://www.npmjs.com/package/korean-tax-invoice-partners) — 전자세금계산서 거래처 목록 조회, 전자세금계산서 내품목 목록 조회 | 소득 증빙서류 통합 발급 접수 · 개인 국세 통합 조회 · 사업자 국세 통합 조회 |
| 증명서 | [`korean-family-cert`](https://www.npmjs.com/package/korean-family-cert) — 기본증명서 발급 접수, 가족관계증명서 발급 접수, 혼인관계증명서 발급 접수, 가족관계 증명서 통합 발급 접수<br>[`korean-insurance-premium-cert`](https://www.npmjs.com/package/korean-insurance-premium-cert) — 건강보험료 납부확인서 발급 접수 | 기본증명서 상세 발급 접수 · 가족관계증명서 상세 발급 접수 · 혼인관계증명서 상세 발급 접수 · 입양관계증명서 발급 접수 · 입양관계증명서 상세 발급 접수 · 친양자입양관계증명서 발급 접수 · 친양자입양관계증명서 상세 발급 접수 |
| 운전면허·범칙금 | [`korean-driver-license-check`](https://www.npmjs.com/package/korean-driver-license-check) — 운전면허 조회, 기납 과태료·범칙금 조회, 7년 무사고 조회, 운전·차량 행정 통합 조회 | 운전면허 보유·상태 조회 · 운전면허 정지기간 조회 · 운전면허 결격기간 조회 · 국제운전면허 발급 조회 · 교통 미납과태료 조회 · 교통 기납과태료 조회 · 교통 미납범칙금 조회 · 교통 기납범칙금 조회 · 교통법규 위반 사실확인 요청 조회 · 교통사고 사실확인원 대상 조회 · 교통민원 통합 조회 |
| 지방세 | [`korean-life-records`](https://www.npmjs.com/package/korean-life-records) — 지방세 납부·환급 조회 | 지방세 내역 조회 |
| 주택금융 | [`korean-housing-finance`](https://www.npmjs.com/package/korean-housing-finance) — 주택담보대출 조회, 주택자금대출 보증료 미환급금 조회, 주택연금 보증잔액 조회, 주택금융 대출진행단계 조회, 모기지론 신청결과 조회, 주택금융 통합 조회 | - |
| 행정·과태료 | [`korean-life-records`](https://www.npmjs.com/package/korean-life-records) — 주정차 과태료 납부 대상 확인 조회, 국가기술자격증 진위확인 조회<br>[`korean-resident-registration`](https://www.npmjs.com/package/korean-resident-registration) — 주민등록표등본 발급 접수, 주민등록표초본 발급 접수 | - |
| 전력요금 | [`korean-life-records`](https://www.npmjs.com/package/korean-life-records) — 전기요금 납부내역 조회 | - |
| 세금 | [`korean-tax-clearance-cert`](https://www.npmjs.com/package/korean-tax-clearance-cert) — 지방세 납세증명서 발급 접수 | 건강·연금보험료 체납 확인 조회 · 지방세 체납 확인 발급 접수 · 임대인 국세 체납 확인 발급 접수 |
| 출입국 | [`korean-life-records`](https://www.npmjs.com/package/korean-life-records) — 출입국에 관한 사실증명 발급 접수 | - |
| 민원서류 | - | 민원서류 통합 조회 |
| 금융·대출·보험·세무 | [`korean-verification-packages`](https://www.npmjs.com/package/korean-verification-packages) — 연말정산·종소세 패키지 조회, 개인회생·파산 신청 패키지 조회, 사업자 대출·정책자금 패키지 조회 | 법인 대출·정책자금 패키지 조회 · 부가가치세 통합 조회 패키지 조회 · 렌탈 고객 확인 패키지 조회 |
| 통신 | - | SKT 휴대폰 가입정보 조회 · KT 휴대폰 가입정보 조회 · LG U+ 휴대폰 가입정보 조회 · SKT 가입·약정·단말·청구 통합 조회 · KT 가입·약정·단말·청구 통합 조회 · LG U+ 가입·약정·단말·청구 통합 조회 |

</details>

<details>
<summary><b>AI·LLM·생성 (31개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 파일 변환 | [`korean-stt`](https://www.npmjs.com/package/korean-stt) — 오디오 텍스트 변환(STT)<br>[`korean-voice-change`](https://www.npmjs.com/package/korean-voice-change) — 음성 변조 | - |
| AI | [`korean-llm-chat`](https://www.npmjs.com/package/korean-llm-chat) — LLM 모델 카탈로그·가격·컨텍스트, LLM 채팅 API 레퍼런스<br>[`korean-chat-session`](https://www.npmjs.com/package/korean-chat-session) — LLM 대화 세션 관리 API<br>[`korean-text-summary`](https://www.npmjs.com/package/korean-text-summary) — 텍스트 요약 AI, 텍스트 다듬기 AI<br>[`korean-text-normalize`](https://www.npmjs.com/package/korean-text-normalize) — 한글 표기 정규화 AI | LLM 단발 호출 가이드 · LLM 멀티챗 가이드 · LLM 챗봇 구축 가이드 · AI 에이전트(비서) 구축 가이드 · DeepSeek Flash·Pro 대화 API · 문서 스키마 값 추출 · 계약 핵심 조항 추출 · 텍스트 번역 · 텍스트 임베딩 벡터 |
| AI•LLM | [`korean-ai-narration`](https://www.npmjs.com/package/korean-ai-narration) — 한국어 AI 내레이션 TTS<br>[`korean-image-ai`](https://www.npmjs.com/package/korean-image-ai) — 에이픽 이미지 AI<br>[`korean-ai-video`](https://www.npmjs.com/package/korean-ai-video) — Seedance 영상 생성 AI, Veo 영상 생성 AI, Kling 영상 생성 AI | Gemini Omni 영상 생성 AI · Wan 3.0 영상 생성 AI · MiniMax H3 영상 생성 AI · Grok Imagine Video 영상 생성 AI · Vidu Q4 Preview 영상 생성 AI · Magi 2 영상 생성 AI · HappyWan 영상 생성 AI · HappyHorse 영상 생성 AI · 문서 정형화 추출 |

</details>

<details>
<summary><b>업무 유틸리티 (93개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 정보 조회 | [`korean-insurance-premium-cert`](https://www.npmjs.com/package/korean-insurance-premium-cert) — 고용·산재보험 사업장 부과내역 조회, 중소기업사업주 기준보수이력 조회<br>[`korean-life-records`](https://www.npmjs.com/package/korean-life-records) — 여권 발급 상태 조회, 여권 발급 이력 조회, 병적증명서 발급 접수 | 나의사건검색 조회 · 광주 상수도요금 전자고지 신청 결과 조회 · 조회 API 공통 가이드 |
| 배송 | [`korean-parcel-tracking`](https://www.npmjs.com/package/korean-parcel-tracking) — 택배 배송조회<br>[`korean-parcel-auto-tracking`](https://www.npmjs.com/package/korean-parcel-auto-tracking) — 택배 배송조회(자동) | - |
| 도메인·IP 정보 조회 | [`korean-domain-whois`](https://www.npmjs.com/package/korean-domain-whois) — 도메인으로 IP 조회, IP로 도메인 조회, IP 변경 이력 조회, WHOIS 조회<br>[`korean-geocode`](https://www.npmjs.com/package/korean-geocode) — 도메인/IP 위치 조회<br>[`korean-ip-intel`](https://www.npmjs.com/package/korean-ip-intel) — IP 평판 통합 조회 | IP 위협·악성 행위 조회 · IP 대량 위협 조회 · IP 위협 피드 · IP 위치 기본 조회 · IP 위치·네트워크 상세 조회 · IP ASN 조회 · IP ISP 조회 · IP 도메인 조회 · IP 연결 유형 조회 · IP 네트워크 대역 조회 · IP 위치 정확도 조회 · IP EU 국가 여부 조회 · IP 기업·조직 정보 조회 · IP VPN 여부 판정 · IP 프록시 여부 판정 · IP 호스팅 여부 판정 · IP Tor 출구 여부 판정 · IP 익명 네트워크 종합 판정 · IP 위험도 점수 · IP 지역 정책 판정 · IP 봇 가능성 점수 · IP 위치·위험 일괄 조회 |
| 사이트 정보 | [`korean-url-screenshot`](https://www.npmjs.com/package/korean-url-screenshot) — URL HTML 추출, URL 화면캡처<br>[`korean-url-to-markdown`](https://www.npmjs.com/package/korean-url-to-markdown) — URL을 Markdown·JSON으로 변환<br>[`korean-url-tools`](https://www.npmjs.com/package/korean-url-tools) — 웹페이지 캡처+텍스트 좌표, URL 유사도 비교 | - |
| 기타 | [`korean-holiday`](https://www.npmjs.com/package/korean-holiday) — 공휴일 조회<br>[`korean-address-search`](https://www.npmjs.com/package/korean-address-search) — 도로명주소 조회 | - |
| 공간정보 | [`korean-address-tools`](https://www.npmjs.com/package/korean-address-tools) — 주소 표준화·코드 변환, 주소 검색·정규화, 행정구역 코드 조회, 주소 동일성 판정, 주소 품질 진단, 주소 자동완성, 주소록 중복·권역 정비<br>[`korean-geocode-batch`](https://www.npmjs.com/package/korean-geocode-batch) — 대량 주소 좌표 변환, 좌표→주소·행정구역, 장소 검색·거리 정렬<br>[`korean-geo-measure`](https://www.npmjs.com/package/korean-geo-measure) — 좌표 거리·면적 측량, GeoJSON 면적·포함 분석, 행정구역 경계·면적 분석<br>[`korean-location-score`](https://www.npmjs.com/package/korean-location-score) — 주변 생활시설 분석, 입지 종합 점수 | 행정동 인구 통계 · 행정동 가구 통계 · 행정동 사업체 통계 · 행정동 경계 GeoJSON · 좌표계 변환 (WGS84·UTM-K) · 좌표 → 행정동·도로명 주소 · 서울 생활인구 (행정동) · 서울 생활인구 (자치구 일별) · 서울 골목상권 추정매출 · 지하철역 승하차 유동 · 상권 사업체 밀도 · 상권 업종 구성비 · 상권 개폐업 추이 · 상권 경쟁 사업체 목록 · 상권 빈 점포·폐업 스캔 · 사업체 영업상태 조회 · 업종 생존 통계 · 두 상권 비교 · 상권 밀도 격자 · 최근 신규 점포 스캔 · 경매 입지 브리핑 · 상권 월매출 추정 · 골목상권 피크타임 리포트 · 입지 A/B 비교 · 유동인구 시계열 · 연령구조·고령화 · 소멸위험 진단 · 지하철역 혼잡도 확인 · 저녁 유동인구 확인 |
| 보안·위협 조회 | - | IP 위협 이력 조회 · 가상자산 지갑 위협 이력 조회 · 해외 발신번호 신고 이력 조회 · 악성 해킹 IP 목록 조회 |

</details>

<details>
<summary><b>웹·검색·SNS (33개)</b></summary>

| 분류 | 기능별 패키지 (npm·GitHub) | 패키지 없이 `apick-api`·`apick-mcp`·REST API 로 쓰는 상품 |
| --- | --- | --- |
| 커머스 | [`korean-commerce-watch`](https://www.npmjs.com/package/korean-commerce-watch) — 가격 변동 감지, 네이버 검색 순위 | 쿠팡 상품 조회 · 네이버 브랜드스토어 상품 조회 · 쇼핑몰 비교 검색 |
| 구글 검색 | [`korean-google-search`](https://www.npmjs.com/package/korean-google-search) — 구글 키워드 검색<br>[`korean-google-media-search`](https://www.npmjs.com/package/korean-google-media-search) — 구글 이미지 검색(키워드로 검색), 구글 뉴스 검색, 구글 쇼핑 검색, 구글 지도 장소 검색, 구글 검색 순위 확인<br>[`korean-reverse-image-search`](https://www.npmjs.com/package/korean-reverse-image-search) — 구글 렌즈 검색(이미지로 검색) | - |
| 웹 | - | 웹 페이지 변경 확인 |
| 개발 | - | 웹훅 서명 확인 |
| 사이트 정보 | - | 웹페이지 본문 추출(Markdown·JSON) · URL 리더(Jina 호환) · 사이트 URL 지도 · 페이지 링크 추출 · 페이지 메타데이터 · 사이트맵 URL 목록 · PDF 텍스트 추출 · 페이지 변경 감지 · 구조화 데이터 추출 · 사이트 내 검색 · 한국형 웹 검색 · 사이트 전체 페이지 탐색 · 여러 URL 한 번에 · llms.txt 생성 · 딥 리서치(근거 링크 포함 종합 답변) |
| B2B 리드 | - | 채용공고 검색 · 채용 증가 신호 · 정부 지원사업 공고 · 기업 뉴스 조회 |

</details>

## 제공 서비스 / Included services

| Method | APICK service | Result |
| --- | --- | --- |
| `businessDetails(businessNumber)` | 사업자 정보 조회 / Business details | JSON |
| `ventureBusiness(businessNumber)` | 벤처기업 정보 / Venture business data | JSON |
| `ecommerceRegistration(businessNumber)` | 통신판매업 신고 이력 전부·정상영업 여부(건당 10P, 결제 이력 필요, 이력 없으면 차감 없음) / All e-commerce (mail-order) business registrations and whether one is active (10P; paid account required; no charge when none) | JSON |
| `trackParcel(carrier, trackingNumber)` | 택배 배송조회 / Parcel tracking | JSON |
| `trackParcelAuto(trackingNumber)` | 택배사 자동판별 배송조회 / Auto carrier tracking | JSON |
| `validateEmail(email)` | 이메일 유효성 / Email validation | JSON |
| `validatePhone(number)` | 전화번호 유효성 / Phone validation | JSON |
| `holidays(year, month)` | 대한민국 공휴일 / Korean holidays | JSON |
| `searchAddress(query, options)` | 도로명주소 검색 / Road address search | JSON |
| `vehicleModelInfo(options)` | 차종별 차량정보 조회 / Vehicle model specifications for cars and motorcycles/scooters (승용차·이륜차 / 표기가 달라도 가장 비슷한 차종 / closest match when spelled differently · 값은 표준 표기 / standard notation values) | JSON |
| `vehicleCatalog(options)` | 차량목록 조회(제조사·차명·연식·등급, 무료, 최대 10,000건) / Vehicle catalog list by brand, model, year and trim (free of charge, up to 10,000 rows) | JSON |
| `ocr(image, options)` | 이미지 OCR / Image OCR | JSON |
| `readBusinessDocument(image, { docType, checkStatus, includeText })` | 사업자등록증·통신판매업 신고증·법인 등기사항증명서·인감증명서 항목 판독, 등록번호 검증·사업자 상태 확인(판독 20P, 상태 확인 추가 요금 없음, 결제 이력 필요, 주민등록번호 가림) / Business registration, e-commerce registration, corporate registry and seal certificate reading with number validation and optional business status (20P; status check free; paid account required; resident numbers masked) | JSON |
| `faceSimilarity(image, compareImages, { threshold })` | 얼굴 유사도 비교(0~1 점수·판정, 비교 사진 최대 10장, 기본 10P·2장째부터 장당 5P, 얼굴 없으면 0P) / Face similarity between a reference photo and 1-10 photos (score and match; 10P, +5P per extra photo; 0P when no face) | JSON |
| `dnsLookup(domain)` | DNS 조회 / DNS lookup | JSON |
| `geolocate(address)` | 도메인·IP 위치 / Domain and IP location | JSON |
| `whois(address)` | WHOIS 조회 / WHOIS lookup | JSON |
| `googleSearch(keyword, options)` | 웹 검색 / Web search | JSON |
| `googleImageSearch(keyword, options)` | 이미지 검색(page 1~5) / Image search (pages 1-5) | JSON |
| `googleNewsSearch(keyword, options)` | 구글 뉴스 검색 / Google News search | JSON |
| `googleShoppingSearch(keyword, options)` | 구글 쇼핑 검색 / Google Shopping search | JSON |
| `googleMapsSearch(keyword)` | 구글 지도 장소 검색 / Google Maps place search | JSON |
| `googleRankCheck(keyword, domain)` | 구글 검색 순위 확인(1~100위) / Google rank check (top 100) | JSON |
| `screenshot(url)` | 웹페이지 화면캡처 / Web screenshot | Binary |
| `coupangProduct(urlOrProductId)` | 쿠팡 상품 정보 / Coupang product | JSON |
| `courtAuction(caseNo, court)` | 법원 경매사건 조회 / Court auction case | JSON |
| `courtAuctionSearch(options)` | 법원 경매 목록 검색 / Court auction item search | JSON |
| `courtAuctionChanges(options)` | 법원 경매 신규·변경 피드 / Court auction new & changed feed | JSON |
| `courtAuctionPhotos(options)` | 법원 경매 물건 사진 / Court auction item photos | JSON |
| `courtAuctionDocs(options)` | 법원 경매 문서(매각물건명세서·현황조사서) / Court auction documents | JSON |
| `courtAuctionDocsStatus(jobId)` | 문서 작업 상태 / Document job status | JSON |
| `courtAuctionAppraisal(options)` | 법원 경매 감정평가서(원본 PDF·감정가 내역) / Court auction appraisal report | JSON |
| `courtAuctionAppraisalStatus(jobId)` | 감정평가서 작업 상태 / Appraisal job status | JSON |
| `courtAuctionJob(jobId)` | 사진·문서 작업 상태 / Photo & document job status | JSON |
| `courtAuctionJobFile(jobId, options)` | 사진·문서 파일 내려받기 / Photo & document file download | Binary |
| `bidNotice(options)` | 입찰 공고 분석 / Bid notice analytics | JSON |
| `bidAward(options)` | 낙찰 경쟁 분석 / Bid award analytics | JSON |
| `dartDisclosure(options)` | 공시 이벤트 분석 / Disclosure event analytics | JSON |
| `dartCompany(corpCode)` | 기업 스냅샷 / Company snapshot | JSON |
| `dartFinancials(corpCode, bsnsYear, options)` | 재무 건전성 분석 / Financial health analytics | JSON |
| `dartFinancialTrend(params)` | 재무 추이 분석 / Multi-year financial trend | JSON |
| `dartOwnership(params)` | 주주·임원·자사주 현황 / Ownership and governance | JSON |
| `dartCompanyReport(params)` | 기업 종합 보고서 / Company due-diligence report | JSON |
| `rtmsTrade(lawdCd, dealYmd, options)` | 매매 시장 분석 / Sale market analytics | JSON |
| `rtmsRent(lawdCd, dealYmd, options)` | 전월세 시장 분석 / Rent market analytics | JSON |
| `registryDocVerify(issueNo, options)` | 등기·증명서 발급확인 / Registry certificate verification | JSON |
| `registryPdfParse({ pdf, type })` | 등기부등본 PDF 분석 / Registry certificate PDF to JSON | JSON |
| `corpFinance(crno, options)` | 기업 재무정보 / Corporate financial statements | JSON |
| `buildingRegister(options)` | 건축물대장 / Building register | JSON |
| `registryRealestateSearch(query, { page })` | 부동산 등기 검색 / Real-estate registry search | JSON |
| `registryCorporateSearch({ corpRegNo | bizNo | corpName, registryOffice, page })` | 법인 등기 검색(번호 또는 상호·관할 등기소) / Corporate registry search by number or company name | JSON |
| `createRegistryRealestateJob(options)` / `createRegistryCorporateJob(options)` | 등기 열람·발급: 접수 후 완료까지 기다려 PDF 반환(열람 1300P·발급 1700P, 실패 시 결과 조회 때 환급) / Registry view or issue: submits and waits for the PDF (refund on the result call when it fails) | PDF |
| `submitRegistryRealestateJob(options)` / `submitRegistryCorporateJob(options)` | 등기 접수만(`jobId` 반환) / Submit a registry job only | JSON |
| `getRegistryResult(jobId, { format })` / `waitRegistryResult(jobId, options)` | 등기 결과 조회 1회·완료까지 반복(처리 중 0P, 완료 첫 조회 0P, 재조회 30P) / Registry result once or until done | PDF·JSON |
| `vehicleEmission(certNo)` | 배출가스 인증정보 / Emission certification | JSON |
| `exchangeRate({ month, currency })` | 월평균·연평균 환율(원화 기준, 건당 5P) / Monthly and yearly average KRW exchange rates (5P per call) | JSON |
| `vehicleRecall({ carNo | vin })` | 자동차 리콜 대상 여부(대상 아니면 0P) / Vehicle recall check (0P when none) | JSON |
| `hipassUnpaid(carNo)` | 하이패스 미납 여부(미납 없으면 0P) / Unpaid expressway toll check (0P when none) | JSON |
| `buildingUseCheck(options)` | 건물(호실)이 주거용인지 예/아니오 / Is the building or unit residential (yes/no) | JSON |
| `registryOwnerMatch(jobId, ownerName)` · `registrySecuredRights(jobId)` · `registryRestrictions(jobId)` | 발급받은 등기부로 소유자 일치·근저당 등 담보권·압류 등 처분제한 판정 / Owner match, secured rights and restrictions from an issued registry | JSON |
| `jeonseRegistryCheck(jobId, ownerName)` | 전세 계약 전 등기부 3종 판정 묶음 / Pre-lease registry check bundle | JSON |
| `debarredCheck(businessNumber)` | 공공조달 부정당제재 대상 여부 / Public-procurement debarment (yes/no) | JSON |
| `vehicleFloodCheck({ carNo \| vin })` · `vehicleRecallCheck({ carNo \| vin })` | 침수 이력·리콜 대상 예/아니오 / Flood history and recall (yes/no) | JSON |
| `usedCarCheck({ carNo \| vin })` | 중고차 침수·리콜 판정 묶음 / Used-car flood and recall bundle | JSON |
| `registryTrustCheck(jobId)` | 발급한 등기부의 신탁 등기 여부 / Trust registration on an issued registry (yes/no) | JSON |
| `registrySharedOwnership(jobId)` | 발급한 등기부의 공유(지분) 소유 여부 / Co-ownership on an issued registry (yes/no) | JSON |
| `buildingAgeCheck({ pnu \| sigunguCd, bjdongCd, bun, years? })` | 사용승인 후 기준 연수 경과 여부 / Building older than N years (yes/no) | JSON |
| `bizActiveCheck(businessNumber)` | 휴업·폐업이 아닌 계속사업자 여부 / Business currently active (yes/no) | JSON |
| `bizCeoMatch(businessNumber, ceoName)` | 등록 대표자 일치 여부 / Representative name match (yes/no) | JSON |
| `partnerOnboardingCheck(businessNumber, ceoName)` | 거래처 온보딩 묶음(영업·대표자·제재) / Partner onboarding bundle | JSON |
| `saleRegistryCheck(jobId, ownerName)` | 매매 계약 전 등기부 점검 묶음(소유자·근저당·처분제한·신탁·공유) / Pre-purchase registry check bundle | JSON |
| `vehicleTaxCalc(cc, options)` | 자동차세 계산 / Annual automobile tax | JSON |
| `geoStandardize(input)` · `geoBatchGeocode(addresses)` · `geoReverse(input)` · `geoAdminCode(input)` | 주소 표준화·대량 좌표 변환·좌표→주소·행정코드 / Address standardisation, batch geocoding, reverse geocoding, admin codes | JSON |
| `geoAddressSearch(query)` · `geoAddressAutocomplete(query)` · `geoPlaceSearch(query)` · `geoCompareAddress(a, b)` · `geoAddressQuality(addresses)` | 주소 검색·자동완성·장소 검색·주소 동일성·주소 품질 / Address search, autocomplete, place search, address matching, address quality | JSON |
| `geoMeasure(coordinates)` · `geoGeojsonAnalyze(geojson)` · `geoDistrictBoundary(query)` · `geoNeighborhood(input)` | 거리·면적 측량·GeoJSON 분석·행정구역 경계·주변 생활시설 / Distance and area, GeoJSON analysis, district boundaries, nearby facilities | JSON |
| `createTtsJob(text, options)` | 한국어 내레이션 작업 접수 / Create TTS job | JSON |
| `getTtsJob(jobId)` | TTS 작업 상태 / TTS job status | JSON |
| `cancelTtsJob(jobId)` | 대기·생성 중 TTS 작업 취소 / Cancel waiting or processing TTS job | JSON |
| `downloadTtsResult(jobId)` | TTS 결과 1회 다운로드 / One-time TTS result | MP3 |
| `downloadTtsSubtitles(jobId)` | TTS 자막 1회 다운로드 / One-time TTS subtitles | ASS |
| `getTtsQuality(jobId)` | 폐기됨 / Retired | HTTP 409 |
| `retryTtsJob(jobId, utteranceIds, idempotencyKey)` | 폐기됨 / Retired | HTTP 409 |
| `downloadTtsCandidate(jobId, candidateId)` | 폐기됨 / Retired | HTTP 409 |
| `htmlToPdf(html, options)` | HTML→PDF | Binary |
| `jsonToExcel(data, options)` | JSON→Excel | Binary |
| `formDocument(form, options)` | 서식 자동작성(계약서·증명서·신고서 338종, 서명·도장 이미지, PDF·DOCX·HWPX·RTF·HTML·MD·TXT·JSON·XLSX) / Korean form generation | Binary |
| `formBundle(forms)` | 서식 묶음 ZIP(최대 10건, 성공한 건만 과금) / Multi-form ZIP bundle | Binary |
| `formList(options)` | 서식 목록·제공 상태(무료, `available: false`는 준비중) / Form catalog with availability (free) | JSON |
| `formFields(form)` | 서식 필드 정의·제공 상태(무료) / Form field guide with availability (free) | JSON |
| `formPreview(form, options)` | 서식 미리보기(무료) / Form preview (free) | JSON |
| `formAiFill(form, text, options)` | 서식 AI 채우기(상황 설명 → 항목 값, 글에 없는 사실은 빈칸, 20P) / AI form filling | JSON |
| `summarize(text)` | 텍스트 요약 / Text summarization | JSON |
| `polish(text)` | 텍스트 다듬기 / Text polishing | JSON |
| `generateImages(prompt, options)` | 이미지 생성 / Image generation | JSON |
| `editImages(image, prompt, options)` | 이미지 편집 / Image editing | JSON |
| `createImageGenerationJob(prompt, options)` | 대량 이미지 생성 작업 / Batch generation job | JSON |
| `createImageEditJob(image, prompt, options)` | 대량 이미지 편집 작업 / Batch edit job | JSON |
| `getImageJob(jobId)` | 이미지 작업 상태 조회 / Job status | JSON |
| `downloadImageJobImage(jobId, index)` | 개별 결과 / Individual result | Binary |
| `downloadImageJobArchive(jobId)` | ZIP 결과 / ZIP archive | Binary |
| `requestEmployment(input)` / `getEmployment(transactionId)` | 재직·보험료 확인 / Employment & insurance premium check | JSON |
| `requestPersonalIncome(input)` / `getPersonalIncome(transactionId)` | 금융소득(이자·배당) 조회 / Financial income (interest/dividend) | JSON |
| `requestNpsJoinHistory(input)` / `getNpsJoinHistory(transactionId)` | 국민연금 가입내역조회 / National Pension join history | JSON |
| `requestNpsDeductionCert(input)` / `getNpsDeductionCert(transactionId)` | 국민연금 소득공제용 납부확인서 / National Pension payment certificate for income deduction | JSON |
| `requestNpsCareerHistory(input)` / `getNpsCareerHistory(transactionId)` | 국민연금 경력 이력 조회 / National Pension career history | JSON |
| `requestNpsJoinCert(input)` / `getNpsJoinCert(transactionId)` | 국민연금 가입자 가입증명 발급 / NPS enrollment certificate | JSON·PDF |
| `requestNpsCareerCert(input)` / `getNpsCareerCert(transactionId)` | 국민연금 연금산정용 가입내역 확인서 발급 / NPS contribution record for pension calculation | JSON·PDF |
| `requestNpsLumpSumCert(input)` / `getNpsLumpSumCert(transactionId)` | 국민연금 일시금 지급내역 발급 / NPS lump-sum payment record | JSON·PDF |
| `requestNpsRehabilitationCert(input)` / `getNpsRehabilitationCert(transactionId)` | 국민연금 개인회생 신청용 확인서 발급 / NPS statement for personal rehabilitation filing | JSON·PDF |
| `requestNpsPensionTaxCert(input)` / `getNpsPensionTaxCert(transactionId)` | 국민연금 연금소득 원천징수영수증 발급 / NPS pension income withholding receipt | JSON·PDF |
| `requestNpsPensionPaymentCert(input)` / `getNpsPensionPaymentCert(transactionId)` | 국민연금 수급증명서 재발급 / NPS pension recipient certificate (reissue) | JSON·PDF |
| `requestNpsMemberCert(input)` / `getNpsMemberCert(transactionId)` | 국민연금 가입자증명서 발급 / NPS subscriber certificate | JSON·PDF |
| `requestNpsPaidCert(input)` / `getNpsPaidCert(transactionId)` | 국민연금보험료 납부확인서 발급 / NPS contribution payment confirmation | JSON·PDF |
| `requestNpsContributionUnpaidCert(input)` / `getNpsContributionUnpaidCert(transactionId)` | 국민연금보험료 미납증명 발급 / NPS unpaid contribution certificate | JSON·PDF |
| `requestDrivingLicense(input)` / `getDrivingLicense(transactionId)` | 운전면허 조회 / Driver's license check | JSON |
| `requestDrivingLicenseValid(input)` / `getDrivingLicenseValid(transactionId)` | 운전면허 유효 여부 예/아니오(취소·정지·갱신기간 경과) / Driver's license validity (yes/no) | JSON |
| `requestHealthCheckup(input)` / `getHealthCheckup(transactionId)` | 국가 건강검진 결과 조회 / National health checkup results | JSON |
| `requestCashReceiptDeduction(input)` / `getCashReceiptDeduction(transactionId)` | 현금영수증 소득공제 내역 / Cash receipt income deductions | JSON |
| `requestTaxReturnHistory(input)` / `getTaxReturnHistory(transactionId)` | 국세 신고내역 조회 / National tax return history | JSON |
| `requestResidentRegistration(input)` / `getResidentRegistration(transactionId)` | 주민등록표등본 발급 / Resident registration certificate | JSON |
| `requestResidentRegistrationCho(input)` / `getResidentRegistrationCho(transactionId)` | 주민등록표초본 발급 / Resident registration certificate (cho) | JSON |
| `requestGov24Bundle(input)` / `getGov24Bundle(transactionId)` | 민원서류 통합 조회 / Selectable civil-document bundle | JSON |
| `requestVehicleRegisterDoc(input)` / `getVehicleRegisterDoc(transactionId)` | 자동차등록원부 등본 PDF·본문·차대번호 / Vehicle register PDF, text and VIN when present | JSON |
| `requestNpsBundle(input)` / `getNpsBundle(transactionId)` | 국민연금 통합 조회 / National pension bundle | JSON |
| `requestHometaxBundle(input)` / `getHometaxBundle(transactionId)` | 개인 국세 통합 조회 / Personal tax bundle | JSON·PDF |
| `requestHometaxBizBundle(input)` / `getHometaxBizBundle(transactionId)` | 사업자 국세 통합 조회 / Business tax bundle | JSON·PDF |
| `requestEfineBundle(input)` / `getEfineBundle(transactionId)` | 교통민원 통합 조회(`products` 로 고른 상품만 실행) / Traffic civil-service bundle | JSON |
| `requestEfineLicenseInfo(input)` / `getEfineLicenseInfo(transactionId)` | 운전면허 보유·상태 / Driver's licence status (`rrn` 필수) | JSON |
| `requestEfinePenaltyPoints(input)` / `getEfinePenaltyPoints(transactionId)` | 운전면허 벌점·누산점수 / Penalty points (`rrn` 필수) | JSON |
| `requestEfineLicenseSuspension(input)` / `getEfineLicenseSuspension(transactionId)` | 운전면허 정지기간 / Suspension period (`rrn` 필수) | JSON |
| `requestEfineLicenseIncapacity(input)` / `getEfineLicenseIncapacity(transactionId)` | 운전면허 결격기간 / Disqualification period (`rrn` 필수) | JSON |
| `requestEfineInternationalLicense(input)` / `getEfineInternationalLicense(transactionId)` | 국제운전면허 발급 / International licence (`rrn` 필수) | JSON |
| `requestEfineMuinList(input)` / `getEfineMuinList(transactionId)` | 무인단속내역 / Automated enforcement records (`rrn` 필수) | JSON |
| `requestEfineFineUnpaid(input)` / `getEfineFineUnpaid(transactionId)` | 미납 과태료 / Unpaid fines (`rrn` 필수) | JSON |
| `requestEfineFinePaid(input)` / `getEfineFinePaid(transactionId)` | 기납 과태료 / Paid fines (`rrn` 필수) | JSON |
| `requestEfinePenaltyUnpaid(input)` / `getEfinePenaltyUnpaid(transactionId)` | 미납 범칙금 / Unpaid penalties (`rrn` 필수) | JSON |
| `requestEfinePenaltyPaid(input)` / `getEfinePenaltyPaid(transactionId)` | 기납 범칙금 / Paid penalties (`rrn` 필수) | JSON |
| `requestEfineViolationCheck(input)` / `getEfineViolationCheck(transactionId)` | 위반 사실확인 요청 / Violation confirmation requests (`rrn` 필수) | JSON |
| `requestEfineAccidentConfirm(input)` / `getEfineAccidentConfirm(transactionId)` | 교통사고 사실확인원 대상 / Accident confirmation cases (`rrn` 필수) | JSON |
| `requestEmploymentInsuranceBurden(input)` / `getEmploymentInsuranceBurden(transactionId)` | 고용·산재보험 사업장별 보험료 부담 조회 / Employment & accident insurance premium burden | JSON |
| `requestGwangjuWaterBill(input)` / `getGwangjuWaterBill(transactionId)` | 광주 상수도 요금 조회 / Gwangju water bill | JSON |
| `requestTechCertVerify(input)` / `getTechCertVerify(transactionId)` | 자격증 진위확인 / Technical certificate verification | JSON |
| `requestSocialInsuranceWorkplace(input)` / `getSocialInsuranceWorkplace(transactionId)` | 4대보험 사업장 가입 현황 조회 / Social insurance workplace enrollment | JSON |
| `requestNhisPremiumStatus(input)` / `getNhisPremiumStatus(transactionId)` | 건보료 납부 현황 조회 / NHIS premium payment status | JSON |
| `requestAccidentFree7y(input)` / `getAccidentFree7y(transactionId)` | 7년 무사고 운전 경력 확인 / 7-year accident-free driving record | JSON |
| `requestFranchiseSalesTotal(input)` / `getFranchiseSalesTotal(transactionId)` | 프랜차이즈 총매출 조회 / Franchise total sales | JSON |
| `requestBizPurchaseTotal(input)` / `getBizPurchaseTotal(transactionId)` | 기업 총구매액 조회 / Business total purchase | JSON |
| `requestConsumerUsageTotal(input)` / `getConsumerUsageTotal(transactionId)` | 소비자 총사용액 조회 / Consumer total usage | JSON |
| `requestStandardPayHistory(input)` / `getStandardPayHistory(transactionId)` | 기준급여 이력 조회 / Standard pay history | JSON |
| `requestPassportStatus(input)` / `getPassportStatus(transactionId)` | 여권 발급 상태 조회 / Passport issuance status | JSON |
| `requestPassportHistory(input)` / `getPassportHistory(transactionId)` | 여권 발급 이력 조회 / Passport issuance history | JSON |
| `requestIncomeAmountCert(input)` / `getIncomeAmountCert(transactionId)` | 소득금액증명 발급 / Income amount certificate | PDF·JSON |
| `requestPensionCreditCert(input)` / `getPensionCreditCert(transactionId)` | 연금보험료등 소득세액 공제확인서 발급 / Pension credit certificate | PDF·JSON |
| `requestFactCert(input)` / `getFactCert(transactionId)` | 납부내역증명(납세사실증명) 발급 / Tax payment fact certificate | PDF·JSON |
| `requestTaxClearanceCert(input)` / `getTaxClearanceCert(transactionId)` | 납세증명서 발급 / Tax clearance certificate | PDF·JSON |
| `requestIncomeCertBundle(input)` / `getIncomeCertBundle(transactionId)` | 소득 증빙서류 통합발급 / Income certificate bundle | PDF·JSON |
| `requestBusinessCertBundle(input)` / `getBusinessCertBundle(transactionId)` | 사업자 증빙서류 통합발급 / Business certificate bundle | PDF·JSON |
| `requestBusinessRegistrationCert(input)` / `getBusinessRegistrationCert(transactionId)` | 사업자등록증명 발급 / Business registration certificate | PDF·JSON |
| `requestVatTaxBaseCert(input)` / `getVatTaxBaseCert(transactionId)` | 부가가치세 과세표준증명 발급 / VAT tax base certificate | PDF·JSON |
| `requestFinancialStatementCert(input)` / `getFinancialStatementCert(transactionId)` | 표준재무제표증명 발급 / Financial statements certificate | PDF·JSON |
| `requestClosureCert(input)` / `getClosureCert(transactionId)` | 폐업사실증명 발급 / Business closure certificate | PDF·JSON |

## JSON 결과 / JSON results

JSON API는 실제 응답과 과금 메타데이터를 분리해 반환합니다.
JSON APIs separate the service result from billing metadata.

```js
const result = await apick.searchAddress('가산디지털로', { page: 1 });

console.log(result.data);
console.log(result.meta);
// { cost: number | null, durationMs: number | null }
```

## 파일 입력 / File input

## 이미지 생성·편집 / Image generation and editing

품질(`quality`)별 장당 고정가입니다. `basic`(기본) 40P, `advanced`(고급) 350P, `premium`(최고급) 1,400P이며 크기와 관계없이 같습니다. 같은 요청을 다시 보내도 결과를 재사용하지 않고 매번 새로 생성·과금합니다. 동기는 1~4장, 작업형 API는 최대 50장까지 지원합니다. 요청이 접수되면 전체 금액을 먼저 차감하고, 생성에 실패한 이미지가 있으면 해당 장수만큼 즉시 환급합니다. 접수된 작업은 취소할 수 없으며 결과는 완료 후 24시간 동안 반복 다운로드할 수 있습니다.

Images use a fixed per-image price by `quality`: `basic` (default) 40 points, `advanced` 350 points and `premium` 1,400 points, regardless of size. Repeated requests are never reused; each request is generated and charged again. Synchronous calls support 1–4 images and job calls support up to 50. The full amount is deducted when a request is accepted, and failed images are refunded immediately. Accepted jobs cannot be cancelled. Completed results remain downloadable for 24 hours.

```js
const made = await apick.generateImages("따뜻한 조명의 미니멀 제품 사진", {
  imageCount: 2, size: "1024x1024", outputFormat: "webp", quality: "advanced"
});

const referenced = await apick.generateImages("구도와 제품 형태는 유지하고 여름 해변 분위기로", {
  referenceImage: "./reference.png",
  referenceFilename: "reference.png",
  referenceContentType: "image/png"
});

const edited = await apick.editImages("./source.png", "컵 색상을 파란색으로 변경", {
  outputFormat: "png"
});

const queued = await apick.createImageGenerationJob("여행 포스터 시안", { imageCount: 20 });
const job = await apick.getImageJob(queued.data.job_id);
const image = await apick.downloadImageJobImage(job.data.job_id, 0);
await image.save("./result.png");
```

PNG·JPEG·WebP 출력, 투명 배경 미리보기(PNG/WebP), 5개 표준 크기(`1024x1024`, `1536x1024`, `1024x1536`, `1152x864`, `864x1152`)를 지원합니다. 입력 프롬프트는 최대 28,000자입니다. `idempotencyKey`는 네트워크 재전송 때 중복 생성과 중복 과금을 막는 8~128자의 요청 식별자이며, 같은 작업을 다시 보낼 때 같은 값을 사용합니다. 자동 재시도는 하지 않습니다.

PNG, JPEG, and WebP outputs, transparent-background previews for PNG/WebP, and five standard sizes are supported. Prompts are limited to 28,000 characters. `idempotencyKey` identifies the same request during network retransmission to prevent duplicate generation and billing. Requests are never retried automatically.

OCR은 PNG/JPEG 파일 경로, `Blob`, `ArrayBuffer`, `Uint8Array`를 받습니다. 최대 크기는 50MB입니다.
OCR accepts a PNG/JPEG file path, `Blob`, `ArrayBuffer`, or `Uint8Array`, up to 50MB.

```js
const result = await apick.ocr('./receipt.jpg');
console.log(result.data.result.full_text);
```

브라우저 또는 메모리 데이터:

```js
const result = await apick.ocr(imageBytes, {
  filename: 'receipt.png',
  contentType: 'image/png'
});
```

## 파일 결과 / Binary results

파일을 반환하는 메서드는 `ApickBinaryResult`를 반환합니다.
Methods producing files return an `ApickBinaryResult`.

```js
const pdf = await apick.htmlToPdf('<h1>월간 보고서</h1>', {
  pagination: true
});

console.log(pdf.contentType, pdf.size, pdf.meta.cost);
await pdf.save('./report.pdf');
```

```js
const excel = await apick.jsonToExcel(
  [{ name: 'Kim', score: 95 }, { name: 'Lee', score: 88 }],
  { sheetName: 'Scores' }
);

await excel.save('./scores.xlsx');
```

`ApickBinaryResult` provides `bytes`, `size`, `filename`, `contentType`, `meta`, `toArrayBuffer()`, `toBlob()`, and `save(path)`.

### 공간정보·차량·기업·등기 / Geo, vehicle, company and registry

공간정보 13종(`geo*`)은 JSON 본문으로 보내므로 주소 목록·좌표 배열·GeoJSON 객체를 그대로 넘깁니다. 좌표는 WGS84 경위도이며 `x`가 경도, `y`가 위도입니다. GeoJSON 요청 본문은 1MB 이하여야 합니다.
The 13 geo methods (`geo*`) send a JSON body, so address lists, coordinate arrays and GeoJSON objects are passed as-is. Coordinates are WGS84 longitude (`x`) and latitude (`y`). GeoJSON request bodies must be 1 MB or smaller.

```js
const { data } = await client.geoStandardize('서울특별시 강남구 역삼동 808');
const batch = await client.geoBatchGeocode(['서울특별시 강남구 역삼동 808', '서울특별시 강남구 테헤란로 152']);
const nearby = await client.geoNeighborhood({ address: '서울특별시 강남구 역삼동 808', categories: ['편의점', '약국'], radius: 500 });
```

`vehicleRecall({ carNo })`·`vehicleRecall({ vin })`는 둘 중 하나만 받습니다. 리콜 대상이 아니면(`recall_target: false`), `hipassUnpaid(carNo)`는 미납이 없으면(`unpaid_target: false`) 과금되지 않습니다. `vehicleTaxCalc(cc, { carAgeYears })`는 비영업용 승용차의 연간 자동차세·지방교육세를 계산합니다.
`vehicleRecall` takes exactly one of `carNo` or `vin`. It is free when the vehicle has no recall (`recall_target: false`), and `hipassUnpaid(carNo)` is free when nothing is unpaid (`unpaid_target: false`). `vehicleTaxCalc(cc, { carAgeYears })` calculates the annual tax for a non-commercial passenger car.

등기 열람·발급은 검색 → 접수 → 결과 조회 순서입니다. 검색(`registryRealestateSearch`·`registryCorporateSearch`, 건당 40P — 정상 검색이면 결과가 없어도 차감)으로 대상을 확인합니다. 접수 때 열람 1300P·발급 1700P가 차감됩니다. 접수하면 `job_id`를 받고, 결과 조회 `POST /rest/registry_jobs/:job_id/download`로 PDF를 받습니다. 결과 조회는 처리 중이면 0P, 완료 후 첫 조회 0P, 두 번째 조회부터 30P입니다. `createRegistry*Job`은 접수한 뒤 완료될 때까지 결과 조회를 반복(기본 4초 간격, 최대 10분)해 PDF(`ApickBinaryResult`, `jobId` 포함)를 돌려줍니다.
Registry view and issue runs search → submit → result. Find the target with a search (`registryRealestateSearch`·`registryCorporateSearch`, 40P each; charged even when a completed search finds nothing). Submitting charges 1300P for view or 1700P for issue and returns a `job_id`; the PDF comes from the result endpoint `POST /rest/registry_jobs/:job_id/download` (no charge while processing, the first download after completion is free, then 30P per download). `createRegistry*Job` submits and polls the result endpoint (every 4 seconds, up to 10 minutes by default) until it returns the PDF as `ApickBinaryResult` with `jobId`.

- 법인 번호를 모르거나 설립 전에 같은 상호가 있는지 확인할 때는 `registryCorporateSearch({ corpName: '예시상사', registryOffice: '분당등기소' })`를 씁니다. `registryOffice`를 생략하면 전국에서 찾습니다. `data.same_name_total`은 같은 상호로 등기된 기록 수, `data.same_name_active`는 그중 살아 있는 등기 수입니다. 영문 상호는 등기된 한글 표기로 보내고, 결과는 쪽당 10건입니다. 접수는 `targets[].corp_reg_no`로 합니다. / To look up a company by name, or check whether a name is already registered, pass `corpName` (Korean spelling) with an optional `registryOffice`. `data.same_name_total` and `data.same_name_active` count matching registrations. Submit a job with `targets[].corp_reg_no`.
- 주소(`query`)로 접수하면 입력 주소와 정확히 맞는 등기부 중 맨 위 대상을 발급합니다. 특정 건물·호실은 검색 결과의 `pin`(부동산고유번호)으로 접수하세요. / An address (`query`) submission issues the top matching register for that exact address; submit with the `pin` from the search result for a specific building or unit.
- **환급은 결과 조회 때만 합니다.** 발급이 실패하면 같은 `job_id`로 결과 조회를 호출할 때 접수 때 차감한 금액을 환급하고, 그 결과는 `ApickApiError`의 `jobId`·`refunded`(이번 조회에서 환급한 포인트)로 알려 줍니다. 결과 조회를 하지 않으면 환급되지 않으며, 접수 후 24시간이 지난 조회는 환급되지 않습니다. `createRegistry*Job`·`waitRegistryResult`는 실패를 확인하는 조회를 직접 하므로 별도 호출이 필요 없습니다. / **Refunds happen only on the result call.** When issuance fails, calling the result endpoint with the same `job_id` refunds the submission charge; the thrown `ApickApiError` carries `jobId` and `refunded` (points refunded by that call). Without a result call there is no refund, and calls more than 24 hours after submission are not refunded. `createRegistry*Job` and `waitRegistryResult` make that call for you.
- 대기 시간(`waitTimeoutMs`) 안에 끝나지 않으면 `code: 'APICK_PDF_PREPARING'`·`jobId`를 담은 오류가 납니다. 같은 `jobId`로 `waitRegistryResult(jobId)`를 다시 부르세요. 접수를 다시 보내지 마세요. / If the wait limit (`waitTimeoutMs`) passes, the error has `code: 'APICK_PDF_PREPARING'` and `jobId`; call `waitRegistryResult(jobId)` again instead of resubmitting.
- 접수와 조회를 나누려면 `submitRegistryRealestateJob`·`submitRegistryCorporateJob`(접수만), `getRegistryResult(jobId, { format })`(조회 1회: `status`가 `waiting` 또는 `completed`), `waitRegistryResult(jobId, { intervalMs, timeoutMs, format, signal })`를 씁니다. `format: 'json'`이면 PDF 대신 등기 항목을 구조화한 JSON(`data`)을 받습니다. / To split the steps, use `submitRegistry*Job` (submit only), `getRegistryResult(jobId, { format })` (one call; `status` is `waiting` or `completed`) and `waitRegistryResult(jobId, { intervalMs, timeoutMs, format, signal })`; `format: 'json'` returns structured register data in `data` instead of the PDF.
- 등기 기록이 너무 많으면 `serviceCode: 'REGISTRY_OVERLOADED'`(과다등기)로 실패합니다. 자동으로 줄여 발급하지 않으니 `retryOptions`에 담긴 항목을 빼고 다시 접수하세요. 법인은 `includeCancelled`·`includeBranches`·`includeManagers`, 부동산은 `includeCancelled`·`includeJointCollateral`을 `false`로 보냅니다. 빼도 다시 실패할 수 있고, 환급 여부는 `refundPolicy`로 확인합니다. / Oversized registries fail with `serviceCode: 'REGISTRY_OVERLOADED'` and are not trimmed automatically. Submit again without the items listed in `retryOptions`: set `includeCancelled`, `includeBranches` or `includeManagers` (corporate), or `includeCancelled` or `includeJointCollateral` (real estate) to `false`. It can still fail; check `refundPolicy` for the refund status.

`jobId`는 재다운로드에 필요하므로 PDF와 함께 보관하세요. 발급 완료 후 90일 동안 다시 받을 수 있습니다(건당 30P). 과금·환급 조건은 [개발가이드](https://apick.app/dev_guide/registry_realestate_jobs)를 따릅니다.
Keep `jobId` with the PDF for later downloads (30P each, available for 90 days after issue). See the [developer guide](https://apick.app/dev_guide/registry_realestate_jobs) for charges and refunds.

등기 시스템 점검 중에는 검색·접수가 HTTP 503 `REGISTRY_MAINTENANCE`(차감 없음)로 끝납니다. 점검 시간이 알려져 있으면 `ApickApiError.maintenance`에 `window`(예: `11월 19일(목) 21:00 ~ 11월 20일(금) 06:00`)·`startAt`·`endAt`(ISO 시각)이 담기고, `retryAfter`는 점검 종료까지 남은 초입니다.
During registry maintenance, search and submit end with HTTP 503 `REGISTRY_MAINTENANCE` (no charge). When the maintenance window is known, `ApickApiError.maintenance` carries `window` (e.g. `11월 19일(목) 21:00 ~ 11월 20일(금) 06:00`), `startAt` and `endAt` (ISO times), and `retryAfter` is the number of seconds until it ends.

```js
import { readFile, writeFile } from 'node:fs/promises';

try {
  const pdf = await apick.createRegistryRealestateJob({ pin: '11461996012345', usage: 'view', idempotencyKey: 'order-1001' });
  await pdf.save('registry.pdf');
  await writeFile('registry-job-id.txt', pdf.jobId, 'utf8');
} catch (error) {
  if (error.code === 'APICK_PDF_PREPARING' && error.jobId) {
    await writeFile('registry-job-id.txt', error.jobId, 'utf8'); // 나중에 waitRegistryResult(jobId)
  } else if (error.jobId) {
    console.error('발급 실패', error.serviceCode, '환급', error.refunded, 'P');
  } else {
    throw error;
  }
}

// 나중에 저장한 ID로 결과를 받습니다. 완료 후 첫 조회는 0P, 이미 받은 PDF를 다시 받으면 건당 30P입니다.
const jobId = (await readFile('registry-job-id.txt', 'utf8')).trim();
const result = await apick.waitRegistryResult(jobId);
await result.pdf.save('registry-again.pdf');
```

## 비동기 TTS Jobs / Asynchronous TTS Jobs

기존 동기 TTS는 종료되었습니다. 한국어 내레이션은 작업을 접수하고 `completed`가 될 때까지 2~5초 간격으로 상태를 확인한 뒤 MP3 결과를 한 번만 내려받습니다.

The legacy synchronous TTS API has retired. Create a Korean narration job, poll every 2–5 seconds until it is `completed`, then download the MP3 result once.

Query `listGeminiTtsVoices()` and `listOpenAiTtsVoices()` for current voices; legacy `TTS_VOICE_IDS` are retired.


```js
const created = await apick.createTtsJob('오늘의 이야기를 시작합니다.', {
  voiceId: 'Kore'
});
const jobId = created.data.job_id;

let job;
do {
  await new Promise(resolve => setTimeout(resolve, 3000));
  job = await apick.getTtsJob(jobId);
} while (job.data.status === 'waiting' || job.data.status === 'processing');

if (job.data.status === 'completed') {
  const result = await apick.downloadTtsResult(jobId);
  await result.save(`./${jobId}.mp3`);
  const subtitles = await apick.downloadTtsSubtitles(jobId);
  await subtitles.save(`./${jobId}.ass`);
}
```

접수 시 최대 요금을 예약하고 완료 후 실제 금액을 확정합니다. 연결 종료는 정상 과금하며 명시 취소는 이미 수행한 유료 처리분을 정산합니다. MP3와 ASS 자막은 각각 한 번 완료 다운로드할 수 있고, 전송 중단 시 다시 시도할 수 있습니다.

Submission reserves an upper bound; successful completion settles actual charges. Disconnects do not cancel billing. Explicit cancellation settles work already performed. MP3 and ASS each allow one completed download; interrupted downloads can be retried.

정규화는 기본 켜짐이며 발음을 다듬는 스킬 요금이 추가됩니다. `normalize_text: false`(SDK `normalizeText: false`)로 실행과 요금을 끕니다. 스킬 최종가는 기본요금(판매자 금액·기본 수수료) + 실제 AI 사용료입니다. 정규화 실패는 제작을 중단하며, 서버의 최종 제작 실패는 정규화까지 전액 환불합니다. ASS에는 원문을 표시합니다.

Normalization is on by default and adds a skill charge. Set `normalize_text: false` (SDK `normalizeText: false`) to skip execution and billing. The skill price is its base fee (seller amount and base commission) plus the actual AI usage fee. Normalization failure stops synthesis; final server/provider failures refund normalization as well. ASS preserves the original spelling.

## 신분증 마스킹 / Identity masking

```js
const resident = await apick.maskResidentNumber('./id-card.jpg', { type: 3 });
await resident.save('./masked.png');

const passport = await apick.maskPassport('./passport.jpg');
console.log(passport.data.result.fields);
```

`maskResidenceCard`, `maskPassport`, `maskIdCard`, `maskDriverLicense`는 JSON 결과를 반환합니다. `maskResidentNumber`는 PNG 바이너리를 반환하며 `type`은 `1`, `2`, `3`, `4` 중 하나이며 4는 주민등록번호와 주소를 함께 가립니다.
The four document-specific methods return JSON. `maskResidentNumber` returns PNG bytes and requires `type` 1, 2, 3, or 4 (number and address).

`maskResidenceCard`는 외국인등록증·영주증·외국국적동포 국내거소신고증의 앞면 한 장을 지원합니다. 영주증과 외국국적동포 국내거소신고증 지원은 개인정보 마스킹에만 적용되며 외국인등록증 진위확인 범위는 변경되지 않습니다.
`maskResidenceCard` accepts one front-side image of a residence card, permanent resident card, or overseas Korean resident card. Permanent and overseas Korean card support is limited to PII masking and does not expand the alien registration card authenticity-check scope.

## 간편인증 기반 데이터 조회 / Simple-auth data lookups

본인 간편인증이 필요한 조회 상품(재직·소득·연금·면허·건강검진·현금영수증·국세 신고내역·주민등록표 발급·민원서류 통합 조회·세무 민원증명)은 접수(`request*`)와 결과 조회(`get*`)가 분리되어 있습니다. 접수 응답의 `transactionId`로 결과를 폴링하세요.

Products that require the user's own simple-auth verification (employment, income, pension, driver's license, health checkup, cash receipts, tax returns, resident registration certificates, and the Government24 bundle) split the call into a `request*()` acceptance and a `get*()` poll. Use the `transactionId` from the accepted response to poll for the result.

아래 함수는 7종 모두에 공통으로 사용합니다. 같은 `transactionId`로 순차 조회하며 5→10→20→30초 간격으로 늘린 뒤 30초를 유지합니다. `resultAvailable === true`이면 즉시 결과를 반환합니다. `SUCCESS`는 전체 성공, `PARTIAL_SUCCESS`는 부분 성공이므로 `sources`에서 누락·실패 항목을 확인하세요. `AUTH_REJECTED`·`AUTH_EXPIRED`·`FAILED`는 실패 종료이며, `errorCode: 'RESULT_EXPIRED'`는 결과 보관 기간 만료입니다. 실패·만료 시 자동으로 재접수하지 않습니다.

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

`AUTH_REQUESTED`·`AUTH_WAITING`은 사용자 승인을 기다리고, `AUTH_COMPLETED`·`COLLECTING`·`COLLECTED`는 결과가 준비될 때까지 계속 조회합니다. 과금 여부(`charged`, `success`)는 완료 기준이 아닙니다. 인증 대기에만 `expiresAt`을 적용하고 승인 후에는 전체 대기 한도를 적용합니다. 예제의 10분 한도는 클라이언트 정책이며, 진행 중인 호출의 제한 시간은 SDK의 `timeoutMs`로 별도 설정하세요. `AUTH_WAIT_TIMEOUT`·`CLIENT_POLL_TIMEOUT`·`RESULT_NOT_AVAILABLE`·`INVALID_RESULT`·`UNKNOWN_STATUS`는 예제에서 만드는 로컬 오류로, 응답 모순이나 알 수 없는 상태에서 무한 반복하지 않습니다. 통신 오류도 재시도 없이 호출자에게 전달합니다.

`AUTH_REQUESTED` and `AUTH_WAITING` wait for the user's approval; `AUTH_COMPLETED`, `COLLECTING`, and `COLLECTED` keep polling until a result is available. Billing fields (`charged`, `success`) do not indicate completion. Apply `expiresAt` only while awaiting approval, then use the overall waiting limit. The example's 10-minute limit is a client policy; configure the SDK's `timeoutMs` separately to bound each in-flight call. `AUTH_WAIT_TIMEOUT`, `CLIENT_POLL_TIMEOUT`, `RESULT_NOT_AVAILABLE`, `INVALID_RESULT`, and `UNKNOWN_STATUS` are local example errors that prevent endless polling on inconsistent responses or unknown states. Transport errors propagate without retries.

<!-- simple-auth-usage:start -->
```js
const accepted = await apick.requestEmployment({
  name: '홍길동',
  birthDate: '19900101',
  phone: '01011112222',
  authProvider: 'kakao',
  insuranceYears: 3
});

try {
  const result = await pollDataResult(id => apick.getEmployment(id), accepted);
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

### 민원서류 통합 조회 / Civil-document bundle

```js
const bundle = await apick.requestGov24Bundle({
  name: '홍길동',
  birthDate: '19900101',
  phone: '01011112222',
  authProvider: 'kakao',
  // 고른 상품만 인증·조회합니다. 등본 80P, 초본 80P로 선택한 상품 단가를 합산합니다.
  products: ['resident_registration', 'resident_registration_cho'],
  sido: '서울특별시',
  sigungu: '구로구'
});
const issued = await pollDataResult(id => apick.getGov24Bundle(id), bundle);
const pdfBase64 = issued.data.result.residentRegistration['발급문서'];
```

`GOV24_BUNDLE_PRODUCTS` lists the 17 selectable product keys. Selecting only `driving_license` (or any non-resident product) does not require `sido`/`sigungu`. / `GOV24_BUNDLE_PRODUCTS` lists the 17 selectable keys; the address is required only when a resident registration certificate is selected.

### 국세·연금 통합 조회 / Hometax and NPS bundles

한 번의 간편인증으로 여러 조회를 처리하는 묶음 상품입니다. 고른 상품만 실행하고, 단가는 고른 상품의 합(또는 묶음 단가)으로 정해집니다. / Bundles that run several lookups under one approval. Only the selected products run; billing is the sum of the selected products (or the fixed bundle price).

```js
// 국민연금 3종: 세 조회가 항상 함께 실행됩니다.
const nps = await apick.requestNpsBundle({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', years: 5 });

// 개인 국세: 소득·신고·납부·증명 중 고른 것만 실행합니다.
const personal = await apick.requestHometaxBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['personal_income', 'tax_return_history']
});

// 사업자 국세: 대표자 본인 확인이 필요합니다(bind_id 또는 agreed: true).
const business = await apick.requestHometaxBizBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  products: ['business_sales', 'etax_status'], business_no: '123-45-67890', agreed: true
});

const income = await pollDataResult(id => apick.getHometaxBundle(id), personal);
```

`NPS_BUNDLE_PRODUCTS`(3) · `HOMETAX_BUNDLE_PRODUCTS`(9) · `HOMETAX_BIZ_BUNDLE_PRODUCTS`(15) 가 각 묶음에서 고를 수 있는 키입니다.

경찰청 교통민원 조회(운전면허·벌점·정지·결격·국제면허, 무인단속·과태료·범칙금·사실확인)는 본인 간편인증에 **본인 주민등록번호(`rrn`, 13자리 또는 뒤 7자리)** 가 더 필요합니다. 서버는 암호화해 보관하고 응답에는 싣지 않습니다. 상품당 60P이고 `requestEfineBundle()` 은 `EFINE_BUNDLE_PRODUCTS`(12) 중 `products` 로 고른 상품만 승인 한 번으로 실행합니다.
Police traffic civil-service lookups (licence status, penalty points, suspension, disqualification, international licence, automated enforcement, fines and penalties, violation confirmations) need your own resident registration number (`rrn`, 13 digits or the last 7) in addition to the simple-auth fields; it is stored encrypted and never returned. Each product costs 60P, and `requestEfineBundle()` runs only the products named in `products` from `EFINE_BUNDLE_PRODUCTS` (12) under a single approval.

```js
const traffic = await apick.requestEfineBundle({
  name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao',
  rrn: '9001011234567',
  products: ['efine_penalty_points', 'efine_fine_unpaid', 'efine_muin_list']
});
const result = await pollDataResult(id => apick.getEfineBundle(id), traffic);
``` `/ `NPS_BUNDLE_PRODUCTS`, `HOMETAX_BUNDLE_PRODUCTS` and `HOMETAX_BIZ_BUNDLE_PRODUCTS` list the selectable keys per bundle.

### 공동인증서로 인증 / Certificate authentication

국세청 상품(`requestPersonalIncome`·`requestCashReceiptDeduction`·`requestTaxReturnHistory`·세무 민원증명 `request*Cert`·`requestIncomeCertBundle`·`requestBusinessCertBundle`·`requestHometaxBundle`·`requestHometaxBizBundle`)은 간편인증 대신 공동인증서를 요청에 실어 보낼 수 있습니다. 인증서를 미리 등록하지 않아도 되고, 휴대폰 승인 없이 접수 직후 결과를 조회할 수 있습니다. 이름·생년월일·휴대전화·인증방식은 보내지 않습니다. 인증서와 비밀번호는 이번 인증에만 쓰이고 보관되지 않습니다.

Hometax products accept a joint certificate instead of simple-auth. No prior registration and no phone approval are needed, so the result can be polled right after acceptance. Omit the simple-auth fields. The certificate and password are used for this verification only and are not stored.

```js
import { readFile } from 'node:fs/promises';

const accepted = await apick.requestPersonalIncome({
  certificate: {
    certFile: await readFile('signCert.der'),   // Buffer·Uint8Array·base64 문자열 / or a base64 string
    keyFile: await readFile('signPri.key'),
    password: process.env.CERT_PASSWORD
    // businessType: 'corporate'  // 법인 인증서 / corporate certificate
  },
  incomeYears: 2
});
const income = await pollDataResult(id => apick.getPersonalIncome(id), accepted);
```

- 파일은 각각 64KB, 비밀번호는 64자까지입니다. 국세청 밖 상품에 `certificate`를 넣으면 서버를 부르기 전에 `TypeError`가 납니다. / Each file is up to 64KB and the password up to 64 characters; passing `certificate` to a non-Hometax method throws a `TypeError` before any request.
- 비밀번호가 틀리면 `SIMPLE_AUTH_CERT_PASSWORD_INVALID`, 인증서와 개인키가 맞지 않으면 `SIMPLE_AUTH_CERT_KEY_MISMATCH`, 기간이 지났으면 `SIMPLE_AUTH_CERT_EXPIRED`, 파일을 읽지 못하면 `SIMPLE_AUTH_CERT_FILE_INVALID`가 오며 모두 과금되지 않습니다. / Wrong password, mismatched key, expired or unreadable certificates fail with the codes above and are not billed.
- 전자세금계산서 발급 상품은 이 방식을 받지 않습니다. / Tax-invoice issuance does not accept inline certificates.

근거: [APICK 개발가이드](https://apick.app/dev_guide/data_health_checkup) · [MCP 3.5.0 상태 계약](https://github.com/lead788/apick-mcp/blob/a803abcb81d07377c85f49bb0b670baf0c17ed04/TOOLS.md)

지원 간편인증 방식(`authProvider`) 13종은 `AUTH_PROVIDERS`로 제공됩니다: `kakao`, `naver`, `toss`, `pass`, `samsung`, `kb`, `shinhan`, `hana`, `woori`, `ibk`, `nh`, `kakaobank`, `banksalad`.
The 13 supported `authProvider` values are exported as `AUTH_PROVIDERS`: `kakao`, `naver`, `toss`, `pass`, `samsung`, `kb`, `shinhan`, `hana`, `woori`, `ibk`, `nh`, `kakaobank`, `banksalad`.

요금은 접수할 때 한 번에 모두 결제됩니다. 결과는 1회 무료로 받고, 2회부터 회당 30P가 차감되므로 받은 결과를 저장하세요. 결과는 `resultExpiresAt`까지만 다시 받을 수 있고, 그 이후에는 `errorCode: 'RESULT_EXPIRED'`가 오며 접수부터 다시 시작해야 합니다.
The full price is paid once at submission. The first result delivery is free and each delivery from the second costs 20P, so store the result you receive. The result can be re-fetched until `resultExpiresAt`; after that `errorCode` is `'RESULT_EXPIRED'` and you must request again from the start.

| 상품 / Product | Request / Get | 선택 입력 / Optional input |
| --- | --- | --- |
| 재직·보험료 확인 / Employment & insurance premium | `requestEmployment` / `getEmployment` | `insuranceYears` (1–3) |
| 금융소득 조회 / Financial income | `requestPersonalIncome` / `getPersonalIncome` | `incomeYears` (1–5) |
| 국민연금 가입내역 / NPS join history | `requestNpsJoinHistory` / `getNpsJoinHistory` | `from`, `to` (`YYYY-MM`) |
| 국민연금 소득공제용 납부확인서 / NPS payment certificate | `requestNpsDeductionCert` / `getNpsDeductionCert` | `years` (1–5) |
| 국민연금 경력 이력 / NPS career history | `requestNpsCareerHistory` / `getNpsCareerHistory` | `from`, `to` (`YYYY-MM`) |
| 국민연금 가입자 가입증명 발급 / NPS enrollment certificate | `requestNpsJoinCert` / `getNpsJoinCert` | `lang`, `purpose`, `pdf`, `format` |
| 국민연금 연금산정용 가입내역 확인서 발급 / NPS contribution record for pension calculation | `requestNpsCareerCert` / `getNpsCareerCert` | `lang`, `purpose`, `pdf`, `format` |
| 국민연금 일시금 지급내역 발급 / NPS lump-sum payment record | `requestNpsLumpSumCert` / `getNpsLumpSumCert` | `lang`, `purpose`, `pdf`, `format` |
| 국민연금 개인회생 신청용 확인서 발급 / NPS statement for personal rehabilitation filing | `requestNpsRehabilitationCert` / `getNpsRehabilitationCert` | `purpose`, `pdf`, `format` |
| 국민연금 연금소득 원천징수영수증 발급 / NPS pension income withholding receipt | `requestNpsPensionTaxCert` / `getNpsPensionTaxCert` | `year` (`YYYY`, 생략 시 작년 / default last year), `purpose`, `pdf`, `format` |
| 국민연금 수급증명서 재발급 / NPS pension recipient certificate (reissue) | `requestNpsPensionPaymentCert` / `getNpsPensionPaymentCert` | `lang`, `purpose`, `pdf`, `format` |
| 국민연금 가입자증명서 발급 / NPS subscriber certificate | `requestNpsMemberCert` / `getNpsMemberCert` | `maskRrn` (boolean, 기본 / default `true`), `purpose`, `pdf`, `format` |
| 국민연금보험료 납부확인서 발급 / NPS contribution payment confirmation | `requestNpsPaidCert` / `getNpsPaidCert` | `workplaceNo`, `fromYear`, `toYear` (`YYYY`), `purpose`, `pdf`, `format` |
| 국민연금보험료 미납증명 발급 / NPS unpaid contribution certificate | `requestNpsContributionUnpaidCert` / `getNpsContributionUnpaidCert` | `purpose`, `pdf`, `format` |
| 운전면허 조회 / Driver's license | `requestDrivingLicense` / `getDrivingLicense` | — |
| 운전면허 유효 확인 / Driver's license validity | `requestDrivingLicenseValid` / `getDrivingLicenseValid` | — |
| 국가 건강검진 결과 / Health checkup | `requestHealthCheckup` / `getHealthCheckup` | — |
| 현금영수증 소득공제 내역 / Cash receipt deductions | `requestCashReceiptDeduction` / `getCashReceiptDeduction` | `incomeYears` (1–3) |
| 국세 신고내역 조회 / Tax return history | `requestTaxReturnHistory` / `getTaxReturnHistory` | `years` (1–10) |
| 주민등록표등본 발급 / Resident registration certificate | `requestResidentRegistration` / `getResidentRegistration` | `sido`, `sigungu` (필수 / required), `purposeCd`, `submitTarget`, `includeAddressHistory`, `includeHousehold` |
| 주민등록표초본 발급 / Resident registration certificate (cho) | `requestResidentRegistrationCho` / `getResidentRegistrationCho` | `sido`, `sigungu` (필수 / required), `purposeCd`, `submitTarget`, `includeAddressHistory`, `includeHousehold` |
| 민원서류 통합 조회 / Selectable civil-document bundle | `requestGov24Bundle` / `getGov24Bundle` | `products` (필수 / required), 등본·초본 선택 시 `sido`·`sigungu` (필수 / required when either resident certificate is selected) |
| 국민연금 통합 조회 / National pension bundle | `requestNpsBundle` / `getNpsBundle` | `from`·`to` 또는 `years` (선택 / optional) |
| 개인 국세 통합 조회 / Personal tax bundle | `requestHometaxBundle` / `getHometaxBundle` | `products` (필수 / required) |
| 사업자 국세 통합 조회 / Business tax bundle | `requestHometaxBizBundle` / `getHometaxBizBundle` | `products` (필수), `bind_id` 또는 `agreed: true` (필수 / required) |
| 소득금액증명 발급 / Income amount certificate | `requestIncomeAmountCert` / `getIncomeAmountCert` | `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `format`, `engl_yn`, `quantity`, `email`, `fax_no`, `wallet_address` |
| 연금보험료등 소득세액 공제확인서 발급 / Pension credit certificate | `requestPensionCreditCert` / `getPensionCreditCert` | `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `format`, `address_open_yn`, `resno_open_yn`, `quantity`, `email`, `fax_no`, `wallet_address` |
| 납부내역증명(납세사실증명) 발급 / Tax payment fact certificate | `requestFactCert` / `getFactCert` | `use_purpose`, `submit_to`, `delivery`, `itrf_cd` (필수 / required), `year`, `start_month`, `end_month`, `issuance`, `engl_yn`, `format` |
| 납세증명서 발급 / Tax clearance certificate | `requestTaxClearanceCert` / `getTaxClearanceCert` | `cert_type`(`B0006` 납세증명서·`B0010` 해외이주용), `use_purpose`, `submit_to`, `delivery`, `itrf_cd` (필수 / required), `year`, `start_month`, `end_month`, `issuance`, `format` |
| 소득 증빙서류 통합발급 / Income certificate bundle | `requestIncomeCertBundle` / `getIncomeCertBundle` | `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `format`, `amount_open_yn`, `income_source_open_yn`, `withholding_all_print_yn`, `address_open_yn`, `resno_open_yn`, `quantity`, `email`, `fax_no`, `wallet_address` |
| 사업자 증빙서류 통합발급 / Business certificate bundle | `requestBusinessCertBundle` / `getBusinessCertBundle` | `business_no`, `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `agreed: true` 또는 `bind_id` (둘 중 하나 필수 / one required), `period`, `engl_yn`, `format`, `quantity`, `email`, `fax_no`, `wallet_address` |
| 사업자등록증명 발급 / Business registration certificate | `requestBusinessRegistrationCert` / `getBusinessRegistrationCert` | `business_no`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `engl_yn`, `format`, `quantity`, `email`, `fax_no`, `wallet_address` |
| 부가가치세 과세표준증명 발급 / VAT tax base certificate | `requestVatTaxBaseCert` / `getVatTaxBaseCert` | `business_no`, `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `period`(`1`·`2`·`all`), `engl_yn`, `format` |
| 표준재무제표증명 발급 / Financial statements certificate | `requestFinancialStatementCert` / `getFinancialStatementCert` | `business_no`, `year`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `engl_yn`, `format` |
| 폐업사실증명 발급 / Business closure certificate | `requestClosureCert` / `getClosureCert` | `business_no`, `use_purpose`, `submit_to`, `delivery` (필수 / required), `engl_yn`, `format` |

국민연금 증명서 발급 9종(`requestNps*Cert`)은 공통으로 `purpose`(발급 용도 `01` 개인 확인용·`02` 공공기관 제출용·`03` 금융기관 제출용·`04` 기타, 기본 `01`), `pdf`(boolean), `format`(`json`·`pdf`·`both`, 기본 `json`)을 받습니다. 기본은 조회값만 받고, `pdf: true` 또는 `format: 'pdf' | 'both'` 이면 증명서 PDF를 발급해 결과의 `발급` 절에 발급번호와 함께 `발급문서`(PDF base64, `format` 이 `pdf`·`both` 일 때)로 담습니다. 요금 80P는 접수할 때 한 번에 결제되고(PDF 발급도 같은 금액), 결과는 1회 무료, 2회부터 회당 30P입니다.
The nine National Pension certificate methods (`requestNps*Cert`) share `purpose` (`01` personal use, `02` public agency, `03` financial institution, `04` other; default `01`), `pdf` (boolean) and `format` (`json`, `pdf` or `both`; default `json`). By default only the looked-up values are returned; with `pdf: true` or `format: 'pdf' | 'both'` the certificate PDF is issued and the result's `발급` section carries the issue number and `발급문서` (PDF as base64, when `format` is `pdf` or `both`). The full 80P is paid at submission (the same with a PDF); the first result delivery is free and each delivery from the second costs 20P.

```js
const accepted = await client.requestNpsJoinCert({ name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', format: 'both' });
// 휴대폰 승인 뒤 / after the phone approval
const result = await client.getNpsJoinCert(accepted.data.transactionId);
const issued = result.data.result?.npsJoinCert.발급;
if (issued?.발급문서) fs.writeFileSync('nps_join_cert.pdf', Buffer.from(issued.발급문서, 'base64'));
```

세무 민원증명은 발급 1건 60P 정액이고 `format` 으로 응답을 고릅니다(`pdf`·`json`·`both`, 기본 `both`). `json`·`both` 이면 발급된 PDF를 파싱한 `PDF데이터.필드` 가 함께 오며, 표 구조에 따라 필드가 비어 있을 수 있습니다. 구조화 값의 정본은 결과 본문(`문서확인번호`·`귀속연도` 등)입니다.
Hometax certificates cost a flat 60P per issuance. `format` selects the response (`pdf`, `json`, or `both`; default `both`). With `json`/`both` the parsed PDF fields arrive in `PDF데이터.필드`; some fields may be empty depending on the table layout. The structured values in the result body (`문서확인번호`, `귀속연도`, …) are authoritative.

법원 경매사건 조회는 동기 상품입니다. 사건번호는 법원별로 관리되므로 `courtAuction(caseNo, court)` 처럼 법원(이름 `서울중앙지방법원` 또는 코드 `B000210`)을 함께 넘깁니다. 응답에는 사건 기본정보·매각물건·매각기일·배당요구종기가 담기고, 입찰대행·입찰서 작성은 제공하지 않습니다.
Court auction lookup is synchronous. A case number belongs to one court, so pass the court (name such as `서울중앙지방법원` or code such as `B000210`) together: `courtAuction(caseNo, court)`. The result contains case details, sale items, sale schedule and the dividend claim deadline; bidding assistance and bid form preparation are not provided.

법원 경매 목록 검색 `courtAuctionSearch(options)` 는 사건번호 없이 법원·용도·지역·매각기일·최저매각가격 조건으로 입찰 예정 물건 목록을 찾습니다. 조건은 모두 선택이며 한 번에 최대 100건(`pageSize`)이고 결과는 매각기일 순입니다. 호출 1회 40P이며 조건에 맞는 물건이 없으면(`total` 0) 과금되지 않고, 잘못된 조건도 과금 없이 `data.error` 로 옵니다. 응답의 `caseNo`·`courtCode` 를 `courtAuction(caseNo, court)` 에 그대로 넘기면 사건 상세·문건·매각결과를 받을 수 있습니다. 목록은 매일 갱신하며 `synced_at` 이 마지막 갱신 시각입니다. 다음 쪽이 있으면 `has_more` 가 `true` 이고, 마지막 전국 갱신의 법원별 성공 범위는 `coverage`(`courts`·`total`·`ratio`)로 확인합니다. 전국 순회가 도는 동안에는 `syncing` 이 `true` 입니다.

```js
const result = await client.courtAuctionSearch({ sido: '서울특별시', kind: '아파트', minPriceTo: 300000000, pageSize: 20 });
for (const item of result.data.items) console.log(item.caseNo, item.address, item.minimumPrice, item.saleDate);
```

Court auction item search `courtAuctionSearch(options)` finds upcoming auction items by court, property kind, region, sale date and minimum bid price, without a case number. All conditions are optional; one call returns up to 100 items (`pageSize`) ordered by sale date. It costs 40P per call. An empty result (`total` 0) is not charged, and invalid conditions return `data.error` without charge. Pass an item's `caseNo` and `courtCode` to `courtAuction(caseNo, court)` for case details, documents and sale results. The list is refreshed daily; `synced_at` is the last refresh time. `has_more` is `true` when another page exists, and `coverage` (`courts`, `total`, `ratio`) reports how many courts the last nationwide sweep refreshed. While that sweep is running, `syncing` is `true`.

법원 경매 신규·변경 피드 `courtAuctionChanges(options)` 는 `since`(ISO 시각) 이후 새로 올라오거나 매각기일·최저매각가격·매각결과가 바뀐 물건만 기록 순서로 받습니다(호출 1회 60P, 한 번에 최대 500건). 응답의 `next_cursor` 를 다음 호출의 `nextCursor` 로 보내면 같은 변경을 두 번 받거나 빠뜨리지 않습니다. 변경이 없어도 정상 조회로 과금되며, 매각·유찰 결과는 매각기일 다음날부터 최대 7일 동안만 제공되므로 하루에 한 번 이상 받는 것을 권합니다.

`courtAuctionPhotos(options)` 는 물건 사진을 전 장 원본 그대로 받습니다(호출 1회 30P, 장수와 무관). 응답에 `status: 'ready'` 와 사진 목록이 바로 오며 `courtAuctionJobFile(data.job_id, { seq })` 로 파일을 받습니다. 사진·문서·감정평가서가 아직 준비되지 않은 물건은 HTTP 422 `COURT_AUCTION_NOT_PREPARED` 로 답하고 과금하지 않습니다. 이때 `ApickApiError` 의 `serviceCode` 로 구분하고 `retryAfter`(초)만큼 기다렸다가 같은 요청을 다시 보내세요. `courtAuctionDocs(options)` 는 매각물건명세서(이미지로 만든 PDF·쪽 이미지)와 현황조사서(JSON)를 호출 1회 120P 로 받습니다. 문서는 매각기일이 임박했을 때만 공개되어, 공개 전이면 과금 없이 `COURT_AUCTION_NOT_PUBLISHED` 와 공개 시작일(`publish_from`)이 옵니다. 배당내역·전입세대는 제공하지 않습니다. 감정평가서는 `courtAuctionAppraisal(options)`(호출 1회 120P, 기일 2주 전부터)로 원본 PDF 와 감정가 내역(`data.appraisal`: 토지·건물·제시외 금액, 명세서 감정평가액 대조 `matches`, 비율, 가격시점, 감정평가 요점)을 받으며, `data.appraisal.registry_ai_input` 은 `registryAiAnalysis` 의 `appraisal` 입력에 그대로 넣을 수 있습니다. `courtAuction(caseNo, court, { detail: true, itemNo })` 는 물건 하나의 상세(회차별 최저가·매각결정기일·목적물별 감정가·층별 구조·제시외 건물·감정평가 요점)를 `data.items[].detail` 로 함께 줍니다(요금 같음). 응답의 `data.source` 문구를 이용 화면에 함께 표시해 주세요.

```js
async function getAuctionDocs(input, attempts = 5) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return (await client.courtAuctionDocs(input)).data;
    } catch (error) {
      // 아직 준비되지 않은 문서(과금 없음): 안내된 시간만큼 기다렸다가 같은 요청을 다시 보냅니다.
      if (error.serviceCode !== 'COURT_AUCTION_NOT_PREPARED' || attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, (error.retryAfter || 120) * 1000));
    }
  }
}

const docs = await getAuctionDocs({ court: '서울중앙지방법원', caseNo: '2025타경12345', itemNo: 1 });
const pdf = await client.courtAuctionJobFile(docs.job_id, { kind: 'pdf' }); // ApickBinaryResult
```

Court auction new & changed feed `courtAuctionChanges(options)` returns only items that are new or changed since `since` (an ISO time), in change order (60P per call, up to 500 per call). Send the response's `next_cursor` as `nextCursor` to continue without duplicates or gaps. An empty result is still a billed lookup, and sale results are available only for 7 days after the sale date, so fetch at least once a day.

`courtAuctionPhotos(options)` returns every photo of an item at original resolution (30P per call regardless of the number of photos). The response carries `status: 'ready'` and the photo list right away; download files with `courtAuctionJobFile(data.job_id, { seq })`. When the photos, documents or appraisal of an item are not ready yet, the call fails with HTTP 422 `COURT_AUCTION_NOT_PREPARED` and is not charged. Check `serviceCode` on `ApickApiError`, wait `retryAfter` seconds and send the same request again. `courtAuctionDocs(options)` returns the sale specification (a PDF built from page images, plus the page images) and the site investigation report (JSON) for 120P per call. Documents are published only shortly before the sale date; before that the call fails without a charge with `COURT_AUCTION_NOT_PUBLISHED` and the date it opens (`publish_from`). Distribution schedules and move-in records are not provided. `courtAuctionAppraisal(options)` (120P, published two weeks before the sale) returns the original appraisal PDF and the appraisal breakdown (`data.appraisal`), whose `registry_ai_input` can be passed to `registryAiAnalysis` as `appraisal`. `courtAuction(caseNo, court, { detail: true, itemNo })` adds the item detail (`data.items[].detail`) at the same price. Please display the `data.source` text wherever you show the results.

등기·증명서 발급확인 `registryDocVerify(issueNo, options)` 는 증명서에 인쇄된 발급확인번호 12자리(하이픈·공백 허용)와 문서 종류 `options.kind`(`realestate` 기본, `corporate`, `movable`)를 받습니다. 응답은 `verified`·`status`·`message`·`document`·`issued_date`·`registry_office` 이며 증명서 원문은 포함되지 않습니다. 발급일로부터 3개월 이내 발급분만 확인됩니다.
`registryDocVerify(issueNo, options)` verifies the 12-character verification number printed on an issued registration certificate (hyphens and spaces are accepted); `options.kind` selects `realestate` (default), `corporate` or `movable`. The result carries `verified`, `status`, `message`, `document`, `issued_date` and `registry_office` — never the certificate itself — and only certificates issued within the last three months can be verified.

등기부등본 PDF 분석 `registryPdfParse({ pdf, type })` 는 부동산·법인 등기부등본 PDF의 기재 사항을 항목별 JSON으로 돌려줍니다(호출당 30P). `type` 은 `realestate`(부동산)·`corporate`(법인)이며 생략하면 문서 내용으로 판별합니다. 부동산은 고유번호·소재지·표제부·갑구·을구·요약을, 법인은 등기번호·등록번호·상호·본점·자본금·목적·임원 등을 담습니다. 스캔본은 지원하지 않으며 실패는 과금하지 않습니다.
`registryPdfParse({ pdf, type })` turns a Korean real estate or corporate registry certificate PDF into structured JSON (30P per call). `type` is `realestate` or `corporate`; leave it out to detect it from the document. Scanned PDFs are not supported and failed calls are not charged.

입찰·부동산 4종은 원본 목록이 아니라 **분석 결과**를 돌려줍니다. `bidNotice(options)`·`bidAward(options)` 는 업무구분·기간·공고번호를 받고 `summary`·`distribution`·`insights` 를, 낙찰은 여기에 `competitors`·`low_rate` 를 더합니다. `rtmsTrade(lawdCd, dealYmd, options)` 는 ㎡당 중위가와 면적·가격·층 분포, 단지별 시세, 직거래·해제 비중, 시세 이탈 거래를, `rtmsRent` 는 전세 비중, 보증금·월세 분포, 보증금 대비 연월세 비율, 갱신 비중과 같은 단지 매매 대비 전세가율을 계산합니다. `items`·`totalCount` 같은 원본 목록은 제공하지 않습니다.
The four bid and real-estate methods return **analytics**, not raw lists. `bidNotice(options)` and `bidAward(options)` take a business type, period or notice number and return `summary`, `distribution` and `insights`; awards add `competitors` and `low_rate`. `rtmsTrade(lawdCd, dealYmd, options)` returns median price per square metre, area/price/floor bands, per-complex medians, direct-deal and cancellation shares and price outliers, while `rtmsRent` computes jeonse share, deposit and monthly-rent bands, annual rent to deposit ratio, renewal share and the jeonse ratio against same-complex sale prices. Raw lists such as `items` and `totalCount` are not returned.

기업·공시 3종도 원본 목록 대신 분석 결과를 돌려줍니다. `dartDisclosure(options)` 는 공시 유형 분포·기업별 밀도·위험 공시 타임라인(`summary`·`distribution`·`timeline`·`high_risk`·`insights`), `dartCompany(corpCode)` 는 개황과 최근 90일 공시 이벤트·위험 신호, `dartFinancials(corpCode, bsnsYear, options)` 는 이익률·부채비율·유동비율·ROE·ROA·성장률과 적자·과다부채 신호를 계산합니다.

The three corporate-disclosure methods also return analytics instead of raw lists. `dartDisclosure(options)` returns the disclosure event mix, per-company density and a high-risk timeline; `dartCompany(corpCode)` returns the profile with the last 90 days of disclosure events and risk flags; `dartFinancials(corpCode, bsnsYear, options)` computes margins, debt and current ratios, ROE/ROA, year-over-year growth and distress flags.

증빙서류 묶음 2종은 휴대폰 승인 한 번으로 담긴 증명을 함께 발급합니다. 소득 묶음은 소득금액증명·연금보험료등 소득세액 공제확인서(결과 `result.incomeAmountCert`·`result.pensionCreditCert`), 사업자 묶음은 사업자등록증명·부가가치세 과세표준증명·표준재무제표증명(결과 `result.businessRegistrationCert`·`result.vatTaxBaseCert`·`result.financialStatementCert`)입니다. 요금은 접수할 때 104P(소득)·146P(사업자)를 한 번에 결제하며, 결과 단가가 개별 발급 합계보다 30% 쌉니다. 결과는 1회 무료, 2회부터 회당 30P입니다. 사업자 묶음은 대표자 본인 확인을 받으므로 `agreed: true` 또는 이전 응답의 `bind_id`(같은 계정·같은 사업자등록번호, 90일)를 보내야 하며, 빠지면 SDK가 호출 전에 `TypeError` 를 던집니다. 일부 증명만 발급되면 `status` 가 `PARTIAL_SUCCESS` 이고 묶음 결과 단가는 그대로 적용됩니다.
The two certificate bundles issue every included certificate after a single phone approval. The full 104P (income) or 146P (business) is paid at submission, with the certificate portion 30% below issuing each certificate separately. The first result delivery is free and each delivery from the second costs 20P. The business bundle requires representative consent: send `agreed: true` or a `bind_id` from a previous response (same account and business number, valid for 90 days); the SDK throws a `TypeError` before calling the server when both are missing. If only some certificates are issued, `status` is `PARTIAL_SUCCESS` and the bundle result price still applies.

```js
const bundle = await client.requestBusinessCertBundle({
  name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao',
  business_no: '1234567890', year: '2025', period: 'all',
  use_purpose: '99', submit_to: '99', delivery: '06', format: 'json', agreed: true
});
const issued = await pollDataResult(id => client.getBusinessCertBundle(id), bundle);
const { businessRegistrationCert, vatTaxBaseCert, financialStatementCert } = issued.data.result;
```

## 오류 처리 / Error handling

```js
import { ApickApiError } from 'apick-api';

try {
  await apick.whois('invalid value');
} catch (error) {
  if (error instanceof ApickApiError) {
    console.error(error.code, error.serviceCode, error.status, error.message);
  }
}
```

오류 코드는 `APICK_AUTH_ERROR`, `APICK_TIMEOUT`, `APICK_NETWORK_ERROR`, `APICK_INVALID_RESPONSE`, `APICK_API_ERROR` 중 하나입니다.
Error codes are one of `APICK_AUTH_ERROR`, `APICK_TIMEOUT`, `APICK_NETWORK_ERROR`, `APICK_INVALID_RESPONSE`, and `APICK_API_ERROR`.
신분증 서비스의 상세 오류 코드는 선택적 `serviceCode`에 보존됩니다. Identity-specific service errors are exposed through optional `serviceCode`.

## 보안과 과금 / Security and billing

- 인증키는 비밀번호처럼 취급하고 소스 코드, 공개 저장소, 브라우저 번들에 넣지 마세요.
- 서버 환경변수 `APICK_API_KEY` 사용을 권장합니다.
- SDK는 인증키를 로그나 오류 메시지에 출력하지 않습니다.
- 실제 API 호출은 에이픽 포인트를 사용할 수 있습니다. 현재 요금은 [API 문서](https://apick.app/dev_guide)에서 확인하세요.
- 중복 과금을 방지하기 위해 SDK는 실패한 요청을 자동 재시도하지 않습니다.
- Treat the key like a password. Keep it in a server-side environment variable and never ship it in a browser bundle.
- API calls may consume APICK points. The SDK deliberately performs no automatic retries.

## Requirements

- Node.js 18 or newer
- No runtime dependencies
- ESM and CommonJS support
- TypeScript declarations included

## License

MIT — see [LICENSE](LICENSE). Use of the APICK service is governed by the [APICK terms](https://apick.app/terms).

## Video model versions

Omitting `version` preserves Seedance 2.5, Veo 3.1 and Kling 3.0. Set `version` and `tier` explicitly to select a generation; jobs are never silently switched to another version. Submission and status responses include `version`.

Available generations: Seedance 1.0/1.5/2.0/2.5, including Seedance 2.0 Standard/Fast/Mini; Veo 3.1 (Standard/Fast/Lite); Kling 1.6/2.0/2.1/2.5/2.6/3.0/O1/O3. Veo 3.0 is unavailable. Modes, tiers, resolutions, durations, audio, file limits and prices vary by combination. See the [Seedance](https://apick.app/dev_guide/seedancejobs), [Veo](https://apick.app/dev_guide/veojobs) and [Kling](https://apick.app/dev_guide/klingjobs) version tables. Unsupported combinations are rejected before submission.

Seedance reference mode accepts `referenceImages`, `referenceVideos`, and `referenceAudios` (MP3/WAV) when supported by the selected version.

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

## 서브에이전트 / Subagent

설치형 `apick-agent` 상품은 `apick-subagent` 스킬 패키지와 전용 REST·MCP를 사용합니다. 설치비·도입비·구독료 없이 성공한 작업만 사용량대로 정산(AI 사용 작업 기본 5P), 승인된 동일 결과 캐시 1P, 충전 잔액 외 상품 한도 없음. [연동 가이드](https://apick.app/dev_guide/subagent).

The installed `apick-agent` product uses the `apick-subagent` skill package and dedicated REST/MCP interfaces. No installation, setup or subscription fee. Successful work is billed by actual usage (5-point base fee for AI jobs); approved identical cache reuse costs 1 point, with no product quota beyond prepaid balance. [Integration guide](https://apick.app/dev_guide/subagent).

```sh
npx -y apick-mcp --server subagent
# Local workspace collection / 로컬 파일 수집
npm install -g apick-subagent
apick-subagent install
```

Set `APICK_API_KEY` in the environment. 원격 MCP는 업로드된 자료를 처리합니다. The remote MCP processes uploaded content; the installed bridge collects local files.


TTS: [Gemini·ChatGPT·정규화 / engines and normalization](docs/tts.md). `createOpenAiTtsJob`, `listOpenAiTtsVoices`, `getTtsOptions`를 포함한 최신 계약입니다.

## 차량 자유문 검색 / Vehicle free-text search

차명에 등급·연식·좌석을 함께 넣을 수 있습니다(`파나메라 gts 4인승 19년식`, `PANAMERA GTS 19년`). 입력한 연식·등급을 우선하며 좌석 수는 확인 가능한 차량 사양과 일치해야 합니다. 근접 연식을 선택하면 반환 연식과 안내를 확인하세요. 지정 등급을 찾지 못하거나 확신이 낮으면 제원 없이 무료 후보만 반환하며, 유사 차량이 전혀 없으면 없음 오류로 응답하고 과금하지 않습니다. 별도 연식·등급과 문장 조건이 충돌하면 입력 오류입니다.

Put the model, trim, year and seat count in model (for example, PANAMERA GTS 19년). Matching prioritizes the supplied year and trim, and the seat count must be identifiable and consistent with the available specification. Check the returned year and notice when a nearby year is selected. Unmatched trims and low-confidence matches return suggestions without specifications or charges; no similar vehicle returns a no-result error without charging. Conflicting explicit and free-text constraints are rejected.

```js
await client.vehicleModelInfo({ model: "파나메라 gts 4인승 19년식" });
```

### 차량목록 조회 / Vehicle catalog

제조사만 넣으면 그 제조사의 전체 차량 목록(차명·연식·등급, 타이어 규격이 있으면 전륜·후륜 타이어와 휠 크기)을 받습니다. 모두 비우면 전체 차량 목록입니다. 한 번에 최대 10,000건이며 응답의 `다음오프셋`을 `offset`으로 넘겨 이어 받습니다. 차명이 정확히 일치하지 않으면 그 글자가 들어간 차명으로 찾고 `안내`에 적습니다. 각 행의 `제원관리번호`를 `specId`로 넣으면 그 한 건만 `차량`으로 받습니다(다른 조건은 무시, 없는 번호면 `안내`). 무료이며 포인트가 차감되지 않습니다. 입력 오류(알 수 없는 브랜드 포함)·서버 오류는 `data.error`로 응답합니다.

Pass only `maker` to get that brand's full list (model, year, trim, and front/rear tire and wheel size when known); leave everything empty for every vehicle. Up to 10,000 rows per call; pass the response's `다음오프셋` as `offset` to continue. If no model name matches exactly, models containing the text are returned with a `안내` notice. Pass a row's `제원관리번호` as `specId` to get only that vehicle in `차량` (other filters are ignored; an unknown ID returns a `안내` notice). Free of charge: no points are deducted. Input errors (including unknown brands) and server errors are returned in `data.error`.

```js
const { data } = await client.vehicleCatalog({ maker: "테슬라", limit: 10000 });
console.log(data.총건수, data.차량목록[0]);

const one = await client.vehicleCatalog({ specId: data.차량목록[0].제원관리번호 });
console.log(one.data.차량);
```

### 중고차 시세 / Used car prices

차종 이름에 연식·등급·주행거리·가격·연료·지역 조건을 더해 좁힙니다. 값은 실제 거래가가 아니라 판매 희망가입니다. Values are asking prices, not sale prices.

```js
const price = await client.usedCarPrice({
  keyword: '그랜저',
  year_from: '2020',
  year_to: '2022',
  grade: '캘리그래피'
});
console.log(price.data.summary.median, price.data.basis.citation);
```

대표값은 `data.summary.median`(중앙값, 만원)을 권합니다. `data.basis.citation` 은 조회 시각·조건·매물 수를 한 문장으로 적은 기준 문구입니다. 입력값과 응답은 [개발가이드](https://apick.app/dev_guide/used_car_price)에서 확인합니다.

### 차량정보 안내 / Vehicle information notices

차량정보는 공백·대소문자가 다른 동일 등급을 우선해 찾으며 연식·사양이 다른 차량은 구분합니다. 기존 `안내`에서 연식·사양 대체, 사양 충돌, 국내 출시 여부 확인 보류, 일부 제원의 추가 검증 상태를 확인할 수 있습니다. 국내 미출시가 확인된 차량은 해외 자료 기준이며 100% 정확성을 보장하지 않는다는 안내가 추가됩니다. 반환된 연식·등급과 안내를 확인하세요. 입력·응답 구조와 과금 방식은 유지됩니다.

Vehicle information prioritizes the same trim across spacing and case variations while distinguishing model years and specifications. The existing `안내` notice can describe year/specification substitutions, conflicting specifications, unverified Korean-market availability, or specifications still under review. Confirmed non-Korean-market vehicles receive an additional notice that overseas data does not guarantee 100% accuracy. Check the returned year, trim and notices. Request/response shapes and billing behavior remain unchanged.


## 리퀘오 이전 / Move to REQEO

스킬 판매·실행은 [리퀘오 REQEO](https://reqeo.com/dev_guide/skills)로 이전했습니다. 계정·포인트·인증키는 별개입니다. 이 SDK의 기존 스킬 메서드는 요청을 보내지 않고 `SKILLS_MOVED`(410)를 반환합니다. 에이픽 인증키를 리퀘오에 보내지 마세요. 일반 API·TTS·설치형 에이전트는 계속 지원합니다.

Skill sales and execution have moved to [REQEO](https://reqeo.com/dev_guide/skills). Accounts, points and API keys are separate. Legacy Skill methods reject locally with `SKILLS_MOVED` (410) without making a request. Do not send your APICK key to REQEO. General APIs, TTS and the installed agent remain supported.

## 문서 작성과 DOCX

문서 만들기·목록·열기·수정·삭제·견적은 무료입니다. 공개 API의 에이픽에이전트 작성은 성공한 요청당 20P이며, 웹 무료 체험과 별도입니다. DOCX는 최초 100P, 같은 문서의 구매한 내용은 보관기간 내 재다운로드가 무료입니다. 출력 내용이 달라지면 다음 다운로드에 100P가 차감됩니다. 최초 저장 또는 마지막 실제 수정·성공한 다운로드부터 14일간 보관하며, 조회와 동일 내용 저장은 기한을 연장하지 않습니다.

메서드: `documentCreate`, `documentList`, `documentGet`, `documentUpdate`, `documentDelete`, `documentAiWrite`, `documentQuote`, `documentDownload`. 모든 메서드는 옵션 객체를 받으며 `documentList()`는 인자를 생략할 수 있습니다. [실행 예제](./examples/documents.mjs)를 참고하세요.

만들기·수정·AI·다운로드에는 `request_id`를 전달하고 같은 요청을 재시도할 때 같은 값을 사용합니다. 수정에는 읽은 `version`, 다운로드에는 견적의 `version`과 `content_hash`가 필요합니다. 충돌 응답을 받으면 문서를 다시 읽거나 사본으로 저장하세요. AI 결과는 제안이며 자동 저장되지 않습니다.

`content`는 `{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'본문'}]}]}` 구조입니다. 표·목록·이미지·명시적 페이지 나누기도 지원합니다. 서명·도장·이미지를 글자 사이에 넣으려면 문단 안에 `{type:'inlineImage',attrs:{src:'data:image/png;base64,...',kind:'stamp',layout:'front',width:64}}` 노드를 넣습니다. `kind`는 `signature`·`stamp`·`image`, `layout`은 `inline`(글자처럼 취급)·`front`(글자 위에 표시)이며 PNG·JPEG 2MB 이하, 문서당 12개까지입니다. 자세한 제한과 요청 필드는 [문서 개발가이드](https://apick.app/dev_guide/document_create)를 확인하세요.

## Documents and DOCX

Create, list, get, update, delete and quote are free. Public API AI writing costs 20P per successful request, independently of the website's free trial. DOCX costs 100P for new output; previously purchased content of the same document can be downloaded free during retention. Changed output costs 100P on the next download. Retention is 14 days from creation, the last actual edit or successful download; reads and unchanged saves do not extend it.

Methods: `documentCreate`, `documentList`, `documentGet`, `documentUpdate`, `documentDelete`, `documentAiWrite`, `documentQuote`, `documentDownload`. Each takes an options object; `documentList()` needs no argument. See the [example](./examples/documents.mjs) and [API guide](https://apick.app/dev_guide/document_create).

Supply a `request_id` for create, update, AI and download; reuse it when retrying the same request. Updates require the last read `version`. Downloads require the quote's `version` and `content_hash`. On conflicts, reload or save a separate copy. AI results are proposals and are not automatically saved. Document `content` uses a JSON tree with a `doc` root, e.g. `{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Hello'}]}]}`. To place a signature, stamp or image between characters, put an `{type:'inlineImage',attrs:{src:'data:image/png;base64,...',kind:'stamp',layout:'front',width:64}}` node inside a paragraph. `kind` is `signature`, `stamp` or `image`; `layout` is `inline` (treated like a character) or `front` (drawn over the text). PNG or JPEG up to 2MB, up to 12 per document.


## 핵심 문서 작성·검증

핵심 30종의 목적·필수 항목은 `documentTemplates`로 검색하고 `documentTemplate`로 판본을 선택합니다. `documentWorkflowQuote` → `documentWorkflowStart` → `documentWorkflowGet` → `documentWorkflowAnswer` → `documentWorkflowApply` 순서로 작성합니다. 각 단계 `max_points`와 최초 `total_max_points`를 지정하며 후속 단계는 총 한도를 상속합니다. 추가 답변은 새 요청 ID와 단계별 동의가 필요합니다. `documentWorkflowCancel`은 미완료 작업을 취소합니다. 재시도는 같은 요청 ID와 본문을 재사용하세요.

`documentAssist`의 `history`에 같은 대화의 앞선 말(`{role, text}` 최근 8개)을 넣으면 이미 말한 값을 다시 묻지 않고 채웁니다. `document.form`과 다른 서식을 이름으로 요청하면 값을 채우기 전에 `switch: true` 응답으로 전환 여부를 먼저 묻고, 이 확인은 차감하지 않습니다.

`documentAssist`·`documentReview`는 작성 보조·검토, `documentAttachmentList/Add/Remove`는 첨부 관리입니다. 첨부 대조는 `action: 'attachment_review'`, `document_id`, `version`으로 별도 견적·접수하며 파일당 20P입니다. 이 대조는 작성 흐름과 별도의 예산입니다. 읽지 못한 이미지·개체는 검증 완료로 표시하지 않습니다.

저장 후 `documentVerify`로 근거·계산·공식 요건을 확인하고, 차단 항목이 없을 때 반환된 `verification_hash`와 현재 `version`으로 `documentFinalize`를 호출합니다. 자료와 일치함은 실재나 법적 효력 보증이 아닙니다. 수정하면 다시 검증해야 합니다. `documentDownloadPdf`·`documentDownloadBundle`은 DOCX와 같은 구매 권리를 사용합니다. 기존 8개 메서드는 그대로 유지합니다.

## 은행 계좌 조회 / Korean bank account lookups

본인 동의(간편인증 또는 공동인증서)를 받아 계좌 자료를 조회합니다. 접수 메서드로 `transactionId` 를 받고, 휴대폰 승인 뒤 결과 메서드에 전달합니다. 요금은 [apick.app](https://apick.app) 개발가이드를 확인하세요.

```js
const accepted = await client.requestKbTransactionHistory({ name, birthDate, phone, authProvider: 'kakao', accountNumber });
const result = await client.getKbTransactionHistory(accepted.data.transactionId);
```

| 은행 | 상품 | 접수 | 결과 |
| --- | --- | --- | --- |
| 국민은행 | 계좌목록 | `requestKbAccountList()` | `getKbAccountList()` |
| 국민은행 | 거래내역 | `requestKbTransactionHistory()` | `getKbTransactionHistory()` |
| 국민은행 기업 | 계좌목록 | `requestKbBizAccountList()` | `getKbBizAccountList()` |
| 국민은행 기업 | 거래내역 | `requestKbBizTransactionHistory()` | `getKbBizTransactionHistory()` |
| 기업은행 | 계좌목록 | `requestIbkAccountList()` | `getIbkAccountList()` |
| 기업은행 | 거래내역 | `requestIbkTransactionHistory()` | `getIbkTransactionHistory()` |
| 기업은행 기업 | 계좌목록 | `requestIbkBizAccountList()` | `getIbkBizAccountList()` |
| 기업은행 기업 | 거래내역 | `requestIbkBizTransactionHistory()` | `getIbkBizTransactionHistory()` |
| 하나은행 | 계좌목록 | `requestHanaAccountList()` | `getHanaAccountList()` |
| 하나은행 | 거래내역 | `requestHanaTransactionHistory()` | `getHanaTransactionHistory()` |
| 하나은행 기업 | 계좌목록 | `requestHanaBizAccountList()` | `getHanaBizAccountList()` |
| 하나은행 기업 | 거래내역 | `requestHanaBizTransactionHistory()` | `getHanaBizTransactionHistory()` |
| 농협은행 | 계좌목록 | `requestNhAccountList()` | `getNhAccountList()` |
| 농협은행 | 거래내역 | `requestNhTransactionHistory()` | `getNhTransactionHistory()` |
| 국민은행 | 계좌 상세 | `requestKbAccountDetail()` | `getKbAccountDetail()` |
| 국민은행 기업 | 계좌 상세 | `requestKbBizAccountDetail()` | `getKbBizAccountDetail()` |
| 기업은행 | 계좌 상세 | `requestIbkAccountDetail()` | `getIbkAccountDetail()` |
| 기업은행 기업 | 계좌 상세 | `requestIbkBizAccountDetail()` | `getIbkBizAccountDetail()` |
| 하나은행 | 계좌 상세 | `requestHanaAccountDetail()` | `getHanaAccountDetail()` |
| 하나은행 기업 | 계좌 상세 | `requestHanaBizAccountDetail()` | `getHanaBizAccountDetail()` |
| 농협은행 | 계좌 상세 | `requestNhAccountDetail()` | `getNhAccountDetail()` |
| 국민은행 | 이체한도 | `requestKbTransferLimit()` | `getKbTransferLimit()` |
| 국민은행 기업 | 이체한도 | `requestKbBizTransferLimit()` | `getKbBizTransferLimit()` |
| 기업은행 | 이체한도 | `requestIbkTransferLimit()` | `getIbkTransferLimit()` |
| 기업은행 기업 | 이체한도 | `requestIbkBizTransferLimit()` | `getIbkBizTransferLimit()` |
| 하나은행 | 이체한도 | `requestHanaTransferLimit()` | `getHanaTransferLimit()` |
| 하나은행 기업 | 이체한도 | `requestHanaBizTransferLimit()` | `getHanaBizTransferLimit()` |
| 농협은행 | 이체한도 | `requestNhTransferLimit()` | `getNhTransferLimit()` |
| 국민은행 | 통장사본 | `requestKbPassbookCopy()` | `getKbPassbookCopy()` |
| 국민은행 기업 | 통장사본 | `requestKbBizPassbookCopy()` | `getKbBizPassbookCopy()` |
| 기업은행 | 통장사본 | `requestIbkPassbookCopy()` | `getIbkPassbookCopy()` |
| 기업은행 기업 | 통장사본 | `requestIbkBizPassbookCopy()` | `getIbkBizPassbookCopy()` |
| 하나은행 | 통장사본 | `requestHanaPassbookCopy()` | `getHanaPassbookCopy()` |
| 하나은행 기업 | 통장사본 | `requestHanaBizPassbookCopy()` | `getHanaBizPassbookCopy()` |
| 농협은행 | 통장사본 | `requestNhPassbookCopy()` | `getNhPassbookCopy()` |
| 국민은행 | 계좌 통합조회 | `requestKbBankBundle()` | `getKbBankBundle()` |
| 국민은행 기업 | 계좌 통합조회 | `requestKbBizBankBundle()` | `getKbBizBankBundle()` |
| 기업은행 | 계좌 통합조회 | `requestIbkBankBundle()` | `getIbkBankBundle()` |
| 기업은행 기업 | 계좌 통합조회 | `requestIbkBizBankBundle()` | `getIbkBizBankBundle()` |
| 하나은행 | 계좌 통합조회 | `requestHanaBankBundle()` | `getHanaBankBundle()` |
| 하나은행 기업 | 계좌 통합조회 | `requestHanaBizBankBundle()` | `getHanaBizBankBundle()` |
| 신한은행 기업 | 계좌목록 | `requestShinhanBizAccountList()` | `getShinhanBizAccountList()` |
| 신한은행 기업 | 거래내역 | `requestShinhanBizTransactionHistory()` | `getShinhanBizTransactionHistory()` |
| 신한은행 기업 | 계좌 상세 | `requestShinhanBizAccountDetail()` | `getShinhanBizAccountDetail()` |
| 신한은행 기업 | 통장사본 | `requestShinhanBizPassbookCopy()` | `getShinhanBizPassbookCopy()` |
| 신한은행 기업 | 계좌 통합조회 | `requestShinhanBizBankBundle()` | `getShinhanBizBankBundle()` |
| 농협은행 | 계좌 통합조회 | `requestNhBankBundle()` | `getNhBankBundle()` |
| 신한은행 기업 | 이체한도 | `requestShinhanBizTransferLimit()` | `getShinhanBizTransferLimit()` |
| 우리은행 기업 | 이체한도 | `requestWooriBizTransferLimit()` | `getWooriBizTransferLimit()` |
| 농협은행 기업 | 이체한도 | `requestNhBizTransferLimit()` | `getNhBizTransferLimit()` |
| 우리은행 기업 | 계좌목록 | `requestWooriBizAccountList()` | `getWooriBizAccountList()` |
| 우리은행 기업 | 거래내역 | `requestWooriBizTransactionHistory()` | `getWooriBizTransactionHistory()` |
| 우리은행 기업 | 계좌 상세 | `requestWooriBizAccountDetail()` | `getWooriBizAccountDetail()` |
| 농협은행 기업 | 계좌목록 | `requestNhBizAccountList()` | `getNhBizAccountList()` |
| 농협은행 기업 | 거래내역 | `requestNhBizTransactionHistory()` | `getNhBizTransactionHistory()` |

## 법인카드 조회 / Korean corporate card lookups

본인 동의(간편인증 또는 공동인증서)를 받아 법인카드 자료를 조회합니다. 사용 순서는 은행 계좌 조회와 같습니다. 카드별 조회는 `cardNumber` 를, 기간 조회는 `startDate`·`endDate` 를 함께 보냅니다.

```js
const accepted = await client.requestKbcardBizTransactionHistory({ name, birthDate, phone, authProvider: 'kakao', startDate: '20261201', endDate: '20261226' });
const result = await client.getKbcardBizTransactionHistory(accepted.data.transactionId);
```

| 카드 | 상품 | 접수 | 결과 |
| --- | --- | --- | --- |
| 하나은행 | 한도 | `requestHanaBizCardLimit()` | `getHanaBizCardLimit()` |
| 우리은행 | 한도 | `requestWooriBizCardLimit()` | `getWooriBizCardLimit()` |
| 신한은행 | 한도 | `requestShinhanBizCardLimit()` | `getShinhanBizCardLimit()` |
| KB국민카드 | 카드목록 | `requestKbcardBizCardList()` | `getKbcardBizCardList()` |
| KB국민카드 | 한도 | `requestKbcardBizCardLimit()` | `getKbcardBizCardLimit()` |
| KB국민카드 | 카드 상세 | `requestKbcardBizCardDetail()` | `getKbcardBizCardDetail()` |
| KB국민카드 | 이용내역 | `requestKbcardBizTransactionHistory()` | `getKbcardBizTransactionHistory()` |
| KB국민카드 | 이용내역 상세 | `requestKbcardBizTransactionDetail()` | `getKbcardBizTransactionDetail()` |
| KB국민카드 | 이용대금 명세서 | `requestKbcardBizStatement()` | `getKbcardBizStatement()` |
| KB국민카드 | 결제 예정내역 | `requestKbcardBizNextPayment()` | `getKbcardBizNextPayment()` |
| KB국민카드 | 연체현황 | `requestKbcardBizOverdue()` | `getKbcardBizOverdue()` |
| KB국민카드 | 월별 사용액 | `requestKbcardBizMonthlyUsage()` | `getKbcardBizMonthlyUsage()` |
| KB국민카드 | 매입전표 | `requestKbcardBizSlipHistory()` | `getKbcardBizSlipHistory()` |
| 하나은행 | 카드목록 | `requestHanaBizCardList()` | `getHanaBizCardList()` |
| 하나은행 | 이용내역 | `requestHanaBizCardTransactionHistory()` | `getHanaBizCardTransactionHistory()` |
| 신한은행 | 카드목록 | `requestShinhanBizCardList()` | `getShinhanBizCardList()` |
| 신한은행 | 이용내역 | `requestShinhanBizCardTransactionHistory()` | `getShinhanBizCardTransactionHistory()` |
| 우리은행 | 카드목록 | `requestWooriBizCardList()` | `getWooriBizCardList()` |
| IBK기업은행 | 카드목록 | `requestIbkBizCardList()` | `getIbkBizCardList()` |
| IBK기업은행 | 한도 | `requestIbkBizCardLimit()` | `getIbkBizCardLimit()` |
| IBK기업은행 | 이용내역 | `requestIbkBizCardTransactionHistory()` | `getIbkBizCardTransactionHistory()` |
| IBK기업은행 | 이용내역 상세 | `requestIbkBizCardTransactionDetail()` | `getIbkBizCardTransactionDetail()` |
| IBK기업은행 | 월별 이용금액 | `requestIbkBizMonthlyUsage()` | `getIbkBizMonthlyUsage()` |
| IBK기업은행 | 결제 예정금액 | `requestIbkBizNextPayment()` | `getIbkBizNextPayment()` |
| IBK기업은행 | 이용대금 명세서 | `requestIbkBizStatement()` | `getIbkBizStatement()` |
| IBK기업은행 | 연체내역 | `requestIbkBizOverdue()` | `getIbkBizOverdue()` |
| IBK기업은행 | 전표내역 | `requestIbkBizSlipHistory()` | `getIbkBizSlipHistory()` |
| IBK기업은행 | 교통카드 이용내역 | `requestIbkBizTransitHistory()` | `getIbkBizTransitHistory()` |

## Core document workflows and verification

Search 30 core profiles with `documentTemplates`, and select an edition with `documentTemplate`. Use `documentWorkflowQuote`, `documentWorkflowStart`, `documentWorkflowGet`, `documentWorkflowAnswer` and `documentWorkflowApply` in sequence. Supply a per-step `max_points` and an initial `total_max_points`; child steps inherit the total cap. Each additional step needs a new request ID and consent. Reuse the identical ID and body on retry. Cancel pending work with `documentWorkflowCancel`.

Pass earlier turns to `documentAssist` as `history` (`{role, text}`, last 8) so values already given are filled without asking again. If the request names a template different from `document.form`, it first asks whether to switch (`switch: true`) without filling values; this confirmation is not charged.

`documentAssist` and `documentReview` provide assistance and review. Manage files with `documentAttachmentList`, `documentAttachmentAdd` and `documentAttachmentRemove`. Attachment review uses a separate quote/start with `action: 'attachment_review'`, `document_id` and `version`, at 20P per file, under its own budget. Unread images or objects remain unverified.

Run `documentVerify` after saving. Only finalize when no blocking issues remain, using the current version and returned `verification_hash` with `documentFinalize`. Grounding does not guarantee real-world facts or legal effect. Changes require re-verification. `documentDownloadPdf` and `documentDownloadBundle` share the DOCX purchase entitlement. The original eight document methods remain compatible.
