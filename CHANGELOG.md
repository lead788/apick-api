## 6.58.0 (2027-01-01)

- 금융지표 16종(서민금융·펀드·공시·주식발행·지배구조·시장공시·퇴직연금·변액보험·금융통계·파생상품통계·관세환율·전세자금대출금리·u-보금자리론·지역별 판매실적·기업 재무제표)의 SDK 메서드를 추가했습니다.
- 제공을 중단한 암호화폐 시세(`cryptoMarket`)와 유가(`fuelPrice`) 메서드를 제거했습니다.
- Added 16 financial indicator methods and removed retired `cryptoMarket` and `fuelPrice` methods.

## 6.57.0 (2026-12-31)

- 법인카드·기업 계좌·지방세 납부내역·업무 패키지 7종의 접수/결과 메서드와 `scourtCase()`(법원 사건 조회)를 추가했습니다(메서드 정의 53개).
- 다시 제공하는 법인카드 메서드의 사용 중지 표시를 해제하고, 제공을 중단한 유튜브·인스타그램·X·아마존·링크드인·앱 리뷰 메서드는 사용 중지로 표시했습니다.
- Added request/result methods for corporate cards, corporate accounts, local tax history and business packages, plus `scourtCase()`. Social media, marketplace and app review methods are now deprecated.

## 6.56.0 (2026-12-30)

- 사업자 데이터 조회 6종을 추가했습니다: 거래처 목록 일괄 정제(`bizBulkMatch`), 주소 영업 이력(`bizAddressHistory`), 사업장 인원 지표(`bizWorkforce`), 조달 실적 프로필(`bizBidProfile`), 개업·폐업 업체 조회(`bizChangeFeed`), 사업자 데이터 파일(`bizDataFile`).
- `include_contact` 를 켜면 전화번호·이메일이 담기며 담긴 건은 단가가 높습니다. 결과가 없으면 과금하지 않습니다. 기존 호출은 그대로 동작합니다.
- Added 6 Korean business data methods: `bizBulkMatch`, `bizAddressHistory`, `bizWorkforce`, `bizBidProfile`, `bizChangeFeed`, `bizDataFile`.

## 6.55.3 (2026-12-30)

- `registryCaseStatus` 에 `no_cache: true` 를 보내면 3시간 저장 결과를 쓰지 않고 새로 조회합니다(5초 제한과 이용료는 같습니다).
- 등기 열람·발급의 `publishResidentNo` 는 `false` 만 가능합니다. `true` 는 400 으로 거절되며 차감되지 않습니다. 타입도 `false` 로 좁혔습니다.
- 메서드는 바뀌지 않았습니다.
- `registryCaseStatus` accepts `no_cache: true`. `publishResidentNo: true` is now rejected with HTTP 400 and no charge; its type is narrowed to `false`.

## 6.55.2 (2026-12-27)

- `irosMonitorRegister`·`registryCaseStatus` 의 입력 설명을 갱신했습니다. 부동산은 본인의 등기소 회원 계정(`login_id`·`login_pw`)이 필요하고, `lot_no` 는 등기사항증명서에 적힌 고유번호 14자리입니다. 필지번호는 쓸 수 없습니다. 법인은 그대로입니다.
- `registryCaseStatus`: 같은 등기소 계정은 5초에 한 번만 조회할 수 있고(429), 같은 조회는 3시간 동안 앞선 결과(`is_cached: true`)를 돌려줍니다. 짧은 시간에 지나치게 조회해 등기소가 검색을 차단하면 `search_limited: true` 로 알리며 이때도 차감됩니다.
- 메서드는 바뀌지 않았습니다.
- Updated inputs of `irosMonitorRegister` and `registryCaseStatus`. Real-estate requests now need your own registry office account (`login_id`, `login_pw`), and `lot_no` is the 14-digit number printed on the registry certificate. Corporate requests are unchanged. One lookup per registry account every 5 seconds (429); repeated lookups return the earlier result for 3 hours; lookups blocked by the registry office (`search_limited: true`) are charged. No method changes.

## 6.55.1 (2026-12-27)

- `buildingStdValue` 응답의 금액 항목 설명을 추가했습니다. 줄마다 원래 금액(`original_std_value`)과 계산된 금액(`calculated_std_value`, 계산하지 않은 줄은 `null`)을 나눠 돌려주며, 원래 금액의 종류는 `original_type` 으로 확인합니다. 실제로 쓸 금액은 전과 같이 `std_value` 입니다.
- 고시된 금액에는 층·용도 등의 가감산율이 이미 들어 있으므로 층별 감산율을 다시 적용하지 마세요. 메서드와 입력은 바뀌지 않았습니다.
- Documented the amount fields of `buildingStdValue`: `original_std_value` with `original_type`, and `calculated_std_value` (`null` when not calculated). `std_value` is still the amount to use. Announced amounts already include floor and use adjustments. No API changes.

## 6.55.0 (2026-12-27)

- 카드사 법인카드 조회 20종의 제공을 중단했습니다: BC카드·신한카드 한도, 하나카드·현대카드·롯데카드·NH농협카드·삼성카드·우리카드의 카드목록·이용내역·한도. 설명서에서 빼고 타입에 `@deprecated` 를 표시했습니다. 기존 코드가 깨지지 않도록 메서드는 남겨 둡니다.
- KB국민카드와 은행(IBK기업은행·하나은행·신한은행·우리은행)의 법인카드 조회는 그대로 쓸 수 있습니다.
- 20 corporate card lookups (BC, Shinhan Card, Hana Card, Hyundai, Lotte, NH, Samsung and Woori Card) are no longer available. The methods stay for compatibility and are marked `@deprecated`. KB Kookmin Card and bank-issued corporate card lookups are unchanged.

## 6.54.0 (2026-12-27)

- 부동산 거래사례 조회 `propertyTradeCases` 를 추가했습니다. 주소 또는 PNU와 부동산 유형(`property_type`)을 보내면 기준일자 주변의 매매 거래를 같은 필지(`data.same_parcel`)와 같은 법정동(`data.same_area`)으로 나눠 돌려줍니다. 지식산업센터는 `factory` 입니다.
- 거래가 없으면 `data.found` 가 `false` 이고 과금하지 않습니다. 기존 호출은 그대로 동작합니다.
- Added `propertyTradeCases`: Korean real-estate sale cases by address or PNU and property type, grouped by parcel and by legal district. Lookups with no cases are not charged.

## 6.53.0 (2026-12-27)

- KB국민카드 법인카드 조회 5종을 추가했습니다: 이용대금 명세서(`requestKbcardBizStatement`), 결제 예정내역(`requestKbcardBizNextPayment`), 연체현황(`requestKbcardBizOverdue`), 월별 사용액(`requestKbcardBizMonthlyUsage`), 매입전표(`requestKbcardBizSlipHistory`). 결과는 같은 이름의 `getKbcardBiz*` 로 받습니다.
- 월별 사용액과 매입전표는 `cardNumber` 가 필요합니다. 기존 호출은 그대로 동작합니다.
- Added five KB Kookmin Card corporate card lookups: statement, upcoming payment, overdue status, monthly usage and slip history. Monthly usage and slip history require `cardNumber`. Existing calls keep working.

## 6.52.0 (2026-12-26)

- `registryCorporateSearch` 를 상호로도 부를 수 있습니다: `{ corpName, registryOffice, page }`. `registryOffice`(관할 등기소)를 생략하면 전국에서 찾습니다. 번호로 찾는 기존 호출은 그대로 동작합니다.
- 상호 검색 응답의 `data.same_name_total`(같은 상호 등기 수)·`data.same_name_active`(그중 살아 있는 등기 수)로 법인 설립 전에 같은 상호가 있는지 확인할 수 있습니다. 쪽당 10건이며 쪽마다 40P입니다.
- `registryCorporateSearch` now accepts a company name: `{ corpName, registryOffice, page }`. Check `data.same_name_total` and `data.same_name_active` for existing registrations of the same name. Existing calls keep working.

## 6.51.1 (2026-12-26)

- `buildingStdValue` 에 `page`·`page_size`(최대 5,000) 타입을 추가했습니다. 호가 수천 개인 건물도 끊기지 않도록 기본 대기 시간을 35초에서 65초로 늘렸습니다.
- 동·호를 `A동`·`7층`·`B-87호`·`지하101호` 처럼 건물에 적힌 표기로 보낼 수 있고, 금액의 상태를 `data.value_status` 로 확인할 수 있습니다.
- Added `page`/`page_size` typings to `buildingStdValue`, raised its default timeout from 35s to 65s, and documented `data.value_status`.

## 6.51.0 (2026-12-26)

- `usedCarPrice`·`carMarketTrend` 의 조회 조건 타입을 추가했습니다: 연식(`year_from`·`year_to`), 등급(`grade`), 주행거리, 가격, 연료, 지역, 차량 구분. `usedCarPrice` 는 정렬(`sort`)도 받습니다. 기존 호출은 그대로 동작합니다.
- 응답의 중앙값(`data.summary.median`)과 기준 문구(`data.basis.citation`) 사용 예시를 README 에 추가했습니다.
- Added typed filters for `usedCarPrice` and `carMarketTrend` (year, grade, mileage, price, fuel, region, vehicle type). Existing calls keep working.

## 6.50.0 (2026-12-26)

- 법인카드 조회 43종과 기업 계좌 조회 8종의 접수·결과 메서드를 추가했습니다. 예: `requestKbcardBizTransactionHistory()` → `getKbcardBizTransactionHistory()`.
- 결과를 2회 이상 다시 받을 때의 요금 안내를 현재 요금(회당 30P)으로 바로잡았습니다. 첫 결과 1회는 그대로 무료입니다.
- IP 보안 조회 `threatIpList`·`ipThreat`·`ipThreatBulk`·`ipThreatFeed` 를 추가했습니다.
- Added request/result methods for 43 corporate card and 8 business account lookups (user consent required), plus four IP threat methods.

## 6.49.0 (2026-12-25)

- 은행 계좌 조회 47종의 접수·결과 메서드를 추가했습니다(국민·기업·하나·농협·신한: 계좌목록·거래내역·계좌 상세·이체한도·통장사본·통합조회). 예: `requestKbAccountList()` → `getKbAccountList()`.
- Added request/result methods for 47 Korean bank account lookups (user consent required).

## 6.48.0 (2026-12-24)

- 등기부등본 PDF 분석 `registryPdfParse({ pdf, type })` 를 추가했습니다. 부동산·법인 등기부등본 PDF의 기재 사항을 항목별 JSON으로 돌려줍니다. 스캔본은 지원하지 않으며 실패는 과금하지 않습니다.
- Added `registryPdfParse({ pdf, type })`: turns a Korean real estate or corporate registry certificate PDF into structured JSON. Scanned PDFs are not supported and failed calls are not charged.

## 6.47.1 (2026-12-23)

- 법원 경매 안내를 현재 응답에 맞췄습니다: `courtAuctionPhotos`·`courtAuctionDocs`·`courtAuctionAppraisal` 은 자료를 바로 돌려주고, 아직 준비되지 않은 물건은 과금 없이 `ApickApiError`(`serviceCode` `COURT_AUCTION_NOT_PREPARED`, `retryAfter` 초)로 끝납니다. 예시 코드도 바꿨습니다.
- 목록 검색 결과가 0건이면 과금되지 않는다는 점과 사진 요금(30P) 표기를 바로잡았습니다.
- 메서드와 입력값은 바뀌지 않았습니다. 문서·주석만 바뀝니다.
- Court auction docs now match current responses: files are returned right away, or the call fails with `COURT_AUCTION_NOT_PREPARED` at no charge when they are not ready yet. Corrected the empty-result and photo price notes. Documentation only.

## 6.47.0 (2026-12-23)

- 법인 등기 접수에 `includeCancelled`·`includeBranches`·`includeManagers`·`overloadFallback`, 부동산 등기 접수에 `includeJointCollateral` 을 추가했습니다. 과다등기로 실패하면 항목을 빼고 다시 접수할 수 있습니다.
- 법인 등기 접수에서 `includeCancelled` 를 줘도 전송되지 않던 문제를 고쳤습니다.
- `ApickApiError` 에 `retryOptions`(뺄 수 있는 옵션)와 `refundPolicy`(환급 여부)를 추가했습니다.
- Added options to leave out items from oversized registries, fixed `includeCancelled` being ignored for corporate jobs, and exposed `retryOptions` and `refundPolicy` on `ApickApiError`.

## 6.46.0 (2026-12-23)

- 워터마크 제거 메서드 3개를 추가했습니다: `removeWatermarkImage`, `removeWatermarkPdf`, `removeWatermarkVideo`. 직접 만들었거나 편집 권한이 있는 파일에만 쓰고, 확인한 뒤 `rights_confirmed: '1'` 을 보냅니다.
- 부동산 메서드를 추가했습니다: `buildingStdValue`(건축물 시가표준액), `houseMarketValue`(주택 시가인정액), `requestCadastralMap`·`getCadastralMap`(지적도 등본), `requestForestMap`·`getForestMap`(임야도 등본).
- Added watermark removal, building standard value, recognized house market value, and cadastral/forest map issuance methods.

## 6.45.0 (2026-12-23)

- 파일 변환 메서드를 추가했습니다: `fileConvert`(한글·워드·엑셀·PPT·이메일·전자책·이미지 등), `hwpToPdf`, `fileToMarkdown`, 무료 형식 조회 `fileConvertFormats`.
- `docxToPdf` 가 DOC·XLSX·PPTX·HWP·HWPX 등도 받습니다. 큰 문서를 기다리도록 제한 시간을 125초로 늘렸습니다.
- Added `fileConvert`, `hwpToPdf`, `fileToMarkdown` and the free `fileConvertFormats` lookup. `docxToPdf` now accepts more document formats.

## 6.44.0 (2026-12-22)

- 한 번에 조회하는 패키지 6종의 메서드를 추가했습니다: `vehicleTotalCheck`, `realestateTotalCheck`, `requestPkg*Check`·`getPkg*Check`(헬스케어·부가가치세·가맹점 매출·거래처 검증 서류).
- 위협 이력 조회 메서드를 추가했습니다: `threatIpCheck`, `threatWalletCheck`, `threatPhoneCheck`.
- Added methods for six one-call packages and three threat-history lookups.

## 6.43.2 (2026-12-22)

- 요금 안내를 새 요금으로 갱신했습니다: 접수할 때 전액을 한 번에 결제하고, 결과는 1회 무료, 2회부터 회당 20P입니다.
- 등기·경매 AI 권리분석도 접수할 때 분석료까지 결제하고, 결과는 1회 무료, 2회부터 회당 30P입니다.
- 메서드와 응답 형식은 바뀌지 않았습니다. 문서·주석만 바뀝니다.
- Pricing notes updated: the full price is paid once at submission; the first result delivery is free and each delivery from the second costs 20P. Registry and auction AI analyses are also paid in full at submission; the first result is free, then 30P per delivery. No API changes.

## 6.43.0 (2026-12-22)

- 전용 메서드가 없던 상품 169개에 메서드를 추가했습니다. 접수·결과 상품(전자세금계산서·현금영수증·소득·주택·차량 이력 등), 신분증 진위확인·OCR, 파일 변환·워터마크·영상·음성, LLM, 등기 모니터링, 부동산·계좌·환율 조회가 들어 있습니다.
- `createVideoJob`·`getVideoJob`·`downloadVideoResult` 가 `gemini` 모델을 받습니다.
- Added dedicated methods for 169 products that previously needed `callApi`, plus the `gemini` video model.

## 6.43.1 (2026-12-22)

- 고침: `pdfMerge` 의 `pdf3` 이상, `imageSimilarity` 의 `compare_image2` 이상도 파일로 업로드합니다(경로 문자열이 텍스트로 전송되던 문제).
- 고침: `emailRiskBatch` 의 배열 입력, PASS 인증의 `telco`, `requestPccc` 의 `birthDate`·`authProvider` 입력이 서버에 전달됩니다.
- 고침: 인증 입력 일부만 주면 조용히 버리지 않고 오류를 냅니다. 인증이 없는 상품에 `certificate` 를 주면 거절합니다.
- 고침: 업로드 파일 형식은 지정한 Blob `type` 을 먼저 쓰고, HEIC·AVIF·M4A 를 영상으로 표기하지 않습니다.
- 고침: 파일 입력은 로컬 경로·Buffer·Blob 만 받고 URL·빈 파일·200MB 초과는 요청 전에 거절합니다.
- 고침: 응답 본문이 멈추거나 끊겨도 `ApickApiError` 로 끝납니다. 직렬화 오류 뒤 타이머가 남던 문제를 없앴습니다.
- 고침: 서버 오류 메시지에도 인증키를 가립니다. 파일 상품과 `requestPccc` 의 타입 선언을 바로잡았습니다.

## 6.42.1 (2026-12-22)

- README 의 전체 상품 표를 최신 상품 목록(539개)으로 갱신했습니다.
- Refreshed the full product table in the README.

## 6.42.0 (2026-12-22)

- 신규 상품 메서드 98개를 추가했습니다. 차량 판정(압류·저당, 자동차세 체납, 의무보험, 튜닝 이력, 전손 처리 이력, 말소·검사유효, 영업용, 차대번호, 검사만료)·체납·건물 소유자 확인 13종의 접수·결과 메서드와, 사업자·상권·인구 분석, 사업자등록증·법인 개요·조달 계약 조회, IP 분석, 건축·토지 판정, 문서 추출·번역·임베딩 등 조회 메서드 85개입니다.
- `createVideoJob`·`getVideoJob`·`downloadVideoResult` 가 `wan`·`minimax`·`grok`·`vidu`·`magi`·`happywan`·`happyhorse` 모델을 받습니다.
- Added 98 methods for new products (13 request/result pairs and 85 single-call lookups) and seven async video models.

## 6.41.1 (2026-12-16)

- 경매 물건 권리분석 묶음에 토지(임야)대장·건축물대장 첨부를 더했습니다. 보고서에 '대장 첨부' 장이 붙고(응답 `data.ledgers`), 실제로 붙었을 때만 100P가 더해져 분석료는 190~460P 입니다. `include_ledger: false` 로 빼면 받지 않습니다. 메서드와 응답 형식 변경은 없고 요금 표기와 예시만 고쳤습니다.
- The court auction rights analysis now attaches land and building register contents; +100P only when attached (190–460P in total, `include_ledger: false` to skip). No method or response-shape changes.

## 6.41.0 (2026-12-16)

- 경매 물건 권리분석 묶음 메서드 6개를 추가했습니다. `courtAuctionRightsAiRequest(params)`·`courtAuctionRightsAiResult(jobId)`·`courtAuctionRightsAi(params)` 는 이미 받은 등기부(`registry_job_ids` 또는 `documents`)로, `courtAuctionTotalAiRequest`·`courtAuctionTotalAiResult`·`courtAuctionTotalAi` 는 사건번호만으로 목적물 등기를 열람(1장 1300P, 발급 1700P)해 권리분석합니다. 매각물건명세서·사건 진행 정보·감정가 안분을 자동으로 붙이고 분석료는 실제로 들어간 구성만 받습니다(190·270·360P). 요청은 `job_id` 를 주고, 결과는 준비 중이면 HTTP 202·0P, 같은 작업 재조회는 0P 입니다. 동기 메서드는 서버가 요청·결과를 이어 부르며 최대 9분 기다리고(제한 시간 10분), 넘으면 202 와 `job_id` 를 돌려줍니다.
- 기업 공시 분석 `dartFinancialTrend`·`dartOwnership`·`dartCompanyReport` 를 추가했습니다(`corpCode` 또는 `corpName`).
- `bizSearchPro` 는 서버에서 폐지되어 타입에 `@deprecated` 를 붙였습니다. `bizSearch` 를 쓰세요. 등기부 AI 권리분석 예시의 경매 정보 결합 요금 표기를 190P 로 고쳤습니다.
- Added the court auction rights analysis methods (request, result and synchronous call for both the bring-your-own-registry and the full retrieval variants) and three company disclosure methods; deprecated `bizSearchPro`.

## 6.40.0 (2026-12-16)

- 유료 호출은 apick.app에서 충전한 포인트로만 실행됩니다. 잔여가 부족하면 https://apick.app/charge 에서 충전하세요. 카드 자동결제를 등록하면 잔여가 기준 포인트 아래로 내려갈 때 자동 충전되며, 같은 페이지에서 언제든 해제할 수 있습니다. README 시작 안내에 반영했습니다. 메서드·요금·응답 형식 변경은 없습니다.
- Paid calls run only on points topped up on apick.app; top up at https://apick.app/charge when the balance is low. With a registered card APICK tops up automatically when the balance drops below your threshold; cancel any time on the same page. Documented in the README. Methods, prices and response shapes are unchanged.

## 6.39.0 (2026-12-16)

- `courtAuctionAppraisal(options)`·`courtAuctionAppraisalStatus(jobId)`(법원 경매 감정평가서, 호출 1회 120P)를 추가했습니다. 원본 PDF 와 감정가 내역(`data.appraisal`: 토지·건물·제시외 금액, 명세서 감정평가액 대조 `matches`, 토지·건물 비율, 가격시점, 목적물·제시외 목록, 감정평가 요점)을 받고, `registry_ai_input` 은 `registryAiAnalysis` 의 `appraisal` 입력에 그대로 넣을 수 있습니다. `courtAuctionDocs` 의 `docType` 에도 `'appraisal'` 을 받습니다.
- `courtAuction(caseNo, court, options)` 에 `detail`·`itemNo` 를 추가했습니다. 물건 하나의 상세(회차별 최저가 이력·매각결정기일·명세서 항목·목적물별 감정가·층별 구조·제시외 건물·감정평가 요점)가 `data.items[].detail` 로 오고 `data.detail_status` 로 결과를 알립니다(요금 같음).
- Added `courtAuctionAppraisal`/`courtAuctionAppraisalStatus` and the `detail`/`itemNo` options of `courtAuction`.

## 6.38.2 (2026-12-16)

- `registryAiAnalysis` 사용 예시에 감정가 안분 입력 `appraisal`(`land`·`building`·`extra`·`priced_at`, 원)을 적었습니다. 합계가 매각물건명세서 감정평가액과 같으면 매각대금을 토지·건물 재원으로 나눠 배당하고(`distribution.apportioned`·`pools`·`rows[].by_pool`), 다르면 나누지 않고 점검 항목으로 알립니다.
- 응답의 낙찰가 구간별 배당 `price_thresholds`와 출고 전 자동 점검 결과 `quality`를 예시에 적었습니다. 보고서 판본은 2.3입니다(`report.engine_build` 추가).
- Documented the registry AI `appraisal` input (land/building apportionment), `price_thresholds` and `quality` fields.

## 6.38.1 (2026-12-16)

- `registryAiAnalysis` 응답 예시에 점검 항목 필드를 적었습니다: `insights.checks[].basis`(`confirmed` 서류로 확인 | `conditional` 가정에 기댐, 가정에 기댄 항목은 최고 등급을 받지 않고 `level_note` 에 '확인 전'), 서류 간 불일치의 배당 영향 `effect`(`none`|`possible`). 토지 등기부만 넣으면 `summary_cards.small_tenants` 는 판단할 수 없어 `null` 입니다.
- Documented the registry AI analysis check fields `basis`, `level_note` and `effect`.

## 6.38.0 (2026-12-16)

- 묶음 메서드 `saleRegistryCheck(jobId, ownerName)`(매매 계약 전 등기부 점검: 소유자 일치·근저당·처분제한·신탁·공유)를 추가했습니다. 이미 발급받은 등기부 하나로 5종을 판정합니다.
- `requestDrivingLicenseValid`·`getDrivingLicenseValid`(운전면허 유효 확인)를 추가했습니다. 본인 간편인증 뒤 면허가 취소·정지되지 않았고 갱신기간이 지나지 않았는지 예/아니오로 답합니다. 판정하지 못하면 결과 요금이 차감되지 않습니다.
- Added `saleRegistryCheck` (pre-purchase registry bundle) and `requestDrivingLicenseValid`/`getDrivingLicenseValid` (driver's license validity verdict).

## 6.37.1 (2026-12-16)

- `registryAiAnalysis`·`registryRealestateAi` 사용 예시에 새 입력을 적었습니다: `auction_lookup`(법원 경매 진행 정보 결합, 성공 시 80P)·`case_no`·`court`·`item_no`, 대안 가정 `subrogee_small_tenant`(`deny`|`allow`)·`claim_basis`(`max`|`claim`). 반대 가정의 배당표는 응답 `data.alternatives` 에 담깁니다.
- Documented the new registry AI analysis inputs and the `data.alternatives` response field.

## 6.37.0 (2026-12-15)

- 예/아니오 판정 메서드를 추가했습니다: `registryTrustCheck`·`registrySharedOwnership`(이미 발급받은 등기부 `jobId` 로 신탁 등기·공유 소유), `buildingAgeCheck`(사용승인 후 기준 연수 경과, 기본 30년), `bizActiveCheck`(계속사업자 여부), `bizCeoMatch`(대표자 이름 일치).
- 묶음 메서드 `partnerOnboardingCheck`(정상 영업·대표자 일치·부정당 제재)를 추가했습니다. 일부 항목만 판정되면 판정된 항목만큼만 차감됩니다.
- Added judgment methods for trust registration, co-ownership, building age, business active status and representative match, plus the `partnerOnboardingCheck` bundle.

## 6.36.0 (2026-12-15)

- 모든 공개 상품을 상품 키로 부르는 `callApi(serviceType, params, options)` 를 추가했습니다. 전용 메서드가 없는 상품도 바로 쓸 수 있고, 응답이 파일이면 `ApickBinaryResult` 를 돌려줍니다.
- 12월에 더한 상품 85종의 전용 메서드를 추가했습니다: 법원 경매 분석 14종(`courtAuctionRights`·`courtAuctionReport`·`courtAuctionBidCalc` 등), 사업자 검색·패키지 26종(`bizSearchPro`·`bizSearchCafe`·`bizPackageLead` 등), 간편인증 승인형 27종(`requestFamilyCertBasic`/`getFamilyCertBasic` 등 요청·결과 쌍), 등기부 AI 권리분석(`registryAiAnalysis`·`registryRealestateAi`, JSON 또는 PDF), `registryRisk`·`leaseSafetyCheck`·`counterpartyComplianceReport`·`publicPrice`·`geocode`·`vehicleVin`·`vehicleMaintenanceKit`·`ipIntel`·`naverRank`·`jobPostings`·`hiringSignal`·`usedCarPrice`·`carMarketTrend`·`aptSchool`·`commercialZone`·`auctionInsight`.
- 호출별 옵션 `timeoutMs`·`idempotencyKey` 와 타입 `ApickParams`·`ApickCallOptions`·`ApprovalRequestInput` 을 추가했습니다.
- README 전체 상품 표를 421개 기준으로 갱신했습니다.
- Added `callApi()` for every public product and dedicated methods for 85 products added in December 2026.

## 6.35.0 (2026-12-15)

- 예/아니오 판정 메서드를 추가했습니다: `buildingUseCheck`(건물 용도 주거용 여부), `registryOwnerMatch`·`registrySecuredRights`·`registryRestrictions`(이미 발급받은 등기부 `jobId` 로 소유자 일치·담보권·처분제한), `debarredCheck`(공공조달 부정당제재), `vehicleFloodCheck`·`vehicleRecallCheck`(침수 이력·리콜 대상).
- 묶음 메서드 `jeonseRegistryCheck`(전세 계약 전 등기부 3종)·`usedCarCheck`(중고차 침수·리콜)를 추가했습니다. 일부 항목만 판정되면 판정된 항목만큼만 차감되고, 판정하지 못하면 과금되지 않습니다.
- 결과 타입 `Judgment`·`JudgmentPackage`·`VehicleTarget` 을 추가했습니다.
- Added yes/no judgment methods and two bundles (`jeonseRegistryCheck`, `usedCarCheck`) with `Judgment`/`JudgmentPackage` result types.

## 6.34.0 (2026-12-14)

- `webLlmstxt`(사이트를 llms.txt 로 요약, 읽은 페이지당 과금)와 `webResearch`(질문 하나로 검색·읽기·종합, 근거 번호가 달린 `finalAnalysis`·`sources`)를 추가했습니다.
- 호환 메서드를 추가했습니다: Firecrawl `firecrawlLlmstxt`(`/v2/llmstxt`)·`firecrawlDeepResearch`(`/v2/deep-research`), Jina `jinaReaderPost`(`POST /r`, url 또는 html)·`jinaDeepSearch`(chat.completions 모양).
- `webScrape` 가 `url` 대신 `html` 을 받습니다. 공통 옵션에 `blockAds`·`withIframe`·`removeSelector`·`headers`, `webSearch` 에 `withContent`·`scrapeLimit`(결과 본문 함께 받기)를 더했습니다.
- Added `webLlmstxt` (llms.txt for a site, billed per page read) and `webResearch` (search, read and synthesize with numbered sources). Added Firecrawl `firecrawlLlmstxt`/`firecrawlDeepResearch` and Jina `jinaReaderPost`/`jinaDeepSearch` compatible methods. `webScrape` accepts raw `html`; new options `blockAds`, `withIframe`, `removeSelector`, `headers`, and `webSearch` `withContent`/`scrapeLimit`.

## 6.33.0 (2026-12-14)

- `webSearch`·`webCrawl`·`webBatchScrape` 가 접수형에서 **동기형**으로 바뀌었습니다. 호출 한 번에 결과를 받고, `webCrawl`·`webBatchScrape` 는 성공한 페이지만 과금합니다(실패·빈 결과 0P).
- Firecrawl 호환 메서드를 추가했습니다: `firecrawlScrape`·`firecrawlMap`·`firecrawlCrawl`·`firecrawlSearch`·`firecrawlBatchScrape`·`firecrawlExtract`. Jina 호환 `jinaReader`·`jinaSearch` 도 추가했습니다.
- 공통 옵션에 `actions`(wait·click·write·press·scroll), `mobile`, `removeBase64Images`, `jsonOptions`, `storeInCache`, `waitFor`, 크롤 필터(`includePaths`·`excludePaths`·`ignoreQueryParameters`·`allowExternalLinks`·`delay`)를 추가했습니다.
- `webSearch`, `webCrawl` and `webBatchScrape` are now synchronous. Firecrawl-compatible methods (`firecrawlScrape`/`Map`/`Crawl`/`Search`/`BatchScrape`/`Extract`) and Jina-compatible `jinaReader`/`jinaSearch` were added, along with browser `actions`, `mobile`, `removeBase64Images`, `jsonOptions`, `storeInCache` and crawl filters.

## 6.30.3 (2026-12-13)

- 상품별 사용법 문서(`reference/`) 112종과 README 구역을 추가했습니다: 입력값(한·영 설명), 응답 샘플(개인정보·키 가림), 응답 필드, 오류. 코드 동작 변경은 없습니다.
- Added 112 per-product guides (`reference/`) and a README section: inputs (Korean and English), sample responses (personal data and keys masked), response fields and errors. No code changes.

## 6.31.0 (2026-12-13)

- 웹 데이터 상품 18종을 추가했습니다. 동기 17종(`webScrape`·`webReader`·`webMap`·`webLinks`·`webMetadata`·`webSitemap`·`webParsePdf`·`webDiff`·`webExtract`·`webSiteSearch`·`priceWatch`·`subsidyProgram`·`companyNews`·`realestateNews` 등)은 호출 한 번에 결과를 받고, 접수형 3종(`webSearch`·`webCrawl`·`webBatchScrape`)은 `getWebJob(job_id)` 로 결과를 조회합니다. 입력은 JSON 으로 보내고 `formats`·`onlyMainContent`·`maxAgeMs` 같은 camelCase 옵션을 서버 필드로 바꿉니다.
- Added 18 web data services. Synchronous calls return the result immediately; `webSearch`, `webCrawl` and `webBatchScrape` return a job that `getWebJob(jobId)` resolves. Request bodies are JSON and camelCase options map to the server's snake_case fields.


## 6.30.2 (2026-12-12)

- `vehicleModelInfo` 응답 문서에 `data.이미지`(공식 이미지)와 `data.대표이미지`(공식 이미지가 없는 차종의 모델 대표 이미지, AI 편집)를 적었습니다. `대표이미지` 는 `url`·`구분`·`정확도`·`출처`(원본·원본주소·저작자·라이선스)로 이루어지며, 원본 이미지의 라이선스에 따라 `출처` 를 함께 표시해야 합니다. 메서드와 요청 형식은 그대로입니다.
- Documented `data.이미지` (official images) and `data.대표이미지` (a representative model image, AI-edited, returned when a model has no official image) in the `vehicleModelInfo` response. `대표이미지` carries `url`, `구분`, `정확도` and `출처` (original, source URL, author, license); show the `출처` as the original image license requires. Methods and request shapes are unchanged.

## 6.30.1 (2026-12-10)

- README 의 전체 상품 표를 서버에 열린 상품 353개·기능별 패키지 111종 기준으로 갱신했습니다. SDK 동작 변경은 없습니다.
- README product table refreshed (353 products, 111 per-feature packages). No SDK behavior changes.

## 6.30.0 (2026-12-09)

- 서브에이전트 `kind` 타입(`SubagentKind`)에 `outline`·`answer`·`locate`·`triage`·`scan`·`changes`를 추가하고 `docs/subagent.md`에 종류별 쓰임새와 위임 기준을 적었습니다. 메서드와 요청 형식은 그대로입니다.
- Added `outline`, `answer`, `locate`, `triage`, `scan` and `changes` to the `SubagentKind` type and documented when to use each kind. Methods and request shapes are unchanged.

## 6.29.2 (2026-12-08)

- README 에 에이픽 전체 지원 상품 표와 기능별 패키지·apick-mcp·REST API 이용 안내를 추가했습니다.

## 6.29.1 (2026-12-08)

- 서식 자동작성이 338종으로 늘었습니다(상속·가사·투자·금융·직장 내 괴롭힘·공문 등 신규 36종, 노무·세무·부동산·민원 등 기존 133종 개정, 서식 표 열 너비 개선). 문서의 서식 수를 맞췄고 SDK 동작 변경은 없습니다. 서식 키는 무료 `formList` 로 확인합니다.
- Form generation now covers 338 forms (36 new: inheritance, family, investment, finance, workplace harassment, official letters and more; 133 existing forms revised; better table column widths). Docs updated; no SDK behavior changed. List the keys with the free `formList`.

## 6.29.0 (2026-12-06)

- `CourtAuctionSearch` 타입에 `has_more: boolean` 과 `coverage: CourtAuctionCoverage | null` 을 추가했습니다. `coverage` 는 마지막 전국 갱신에서 성공한 법원 수(`courts`)·전체 법원 수(`total`)·비율(`ratio`)이며, 자료가 없으면 `null` 입니다. `stale` 설명도 일부 법원만 갱신된 경우를 포함하도록 맞췄습니다.
- Added `has_more: boolean` and `coverage: CourtAuctionCoverage | null` to `CourtAuctionSearch`. `coverage` carries the number of courts refreshed (`courts`), the total (`total`) and the ratio (`ratio`) from the last nationwide sweep, or `null` when unavailable. The `stale` comment now also covers a partially refreshed list.

## 6.28.1 (2026-12-06)

- `CourtAuctionSearch` 타입에 `syncing: boolean` 을 추가했습니다. 전국 목록 순회가 진행 중이면 `true` 이고, 이때 `synced_at` 은 이전 완료 회차입니다. 서버 응답 필드는 2026-12-06부터 내려갔으며 SDK 동작 변경은 없습니다.
- Added `syncing: boolean` to `CourtAuctionSearch`. It is `true` while the nationwide list sweep is running; `synced_at` then refers to the previous completed sweep. The server has returned the field since 2026-12-06; no SDK behavior changed.

## 6.28.0 (2026-12-02)

- 자동차등록원부 결과(`vehicleRegisterDoc.제원`)와 `vehicleModelInfo` 의 `제원` 에 타이어 추천 항목이 더해집니다. `추천타이어`(`{전륜, 후륜, 기준}`)는 등급이 확정되면 그 등급의 순정 규격이고, 등급이 없거나 정확하지 않으면 같은 연식·엔진의 선택 규격 중 상위 사양(가장 큰 휠)을 기준으로 한 추정값입니다. `등급별타이어`(`[{등급, 전륜, 후륜}]`)는 규격이 갈릴 때만 오고, `타이어안내` 는 실제 장착 규격과 다를 수 있다는 문구입니다. 등급에 따라 갈리는 차는 `전륜타이어`·`후륜타이어` 를 채우지 않으며 `타이어기준` 이 `등급에 따라 다름` 입니다. 앞·뒤 규격이 다른 차종은 `후륜` 을 따로 줍니다.
- 타입 `VehicleSpecResult`·`TireRecommendation`·`TireGradeSize` 를 추가하고 `VehicleRegisterDocResult.제원` 에 연결했습니다. 기존 키와 메서드는 그대로입니다.
- The `제원` of vehicle register results (`vehicleRegisterDoc.제원`) and of `vehicleModelInfo` now carries tire recommendation fields. `추천타이어` (`{전륜, 후륜, 기준}`) is the factory size of the confirmed trim, or — when the trim is missing or inexact — an estimate based on the top specification (largest wheel) among the sizes available for the same year and engine. `등급별타이어` (`[{등급, 전륜, 후륜}]`) appears only when sizes differ by trim, and `타이어안내` says the fitted size may differ. For cars whose size depends on the trim, `전륜타이어` and `후륜타이어` stay empty and `타이어기준` is `등급에 따라 다름`. Cars with different front and rear sizes report `후륜` separately.
- Added the `VehicleSpecResult`, `TireRecommendation` and `TireGradeSize` types and linked them to `VehicleRegisterDocResult.제원`. Existing keys and methods are unchanged.
## 6.27.0 (2026-12-02)

- 법원 경매 신규·변경 피드 `courtAuctionChanges(options)`(`POST /rest/court_auction_changes`, 호출 1회 60P)를 추가했습니다. `since`·`nextCursor`·`limit`(≤500)·`court`·`kind`·`changeType` 조건이며, `next_cursor` 로 같은 변경을 두 번 받거나 빠뜨리지 않고 이어 받습니다. 변경이 없어도 정상 조회로 과금되고, 잘못된 조건은 과금 없이 `data.error` 로 옵니다.
- 법원 경매 물건 사진 `courtAuctionPhotos(options)`(호출 1회 20P, 전 장 원본)와 문서 `courtAuctionDocs(options)`(호출 1회 120P: 매각물건명세서는 이미지로 만든 PDF·쪽 이미지, 현황조사서는 JSON)를 추가했습니다. 준비 중이면 HTTP 202 와 `job_id` 를 주며, `courtAuctionJob(jobId)`·`courtAuctionDocsStatus(jobId)` 로 상태를 확인하고 `courtAuctionJobFile(jobId, { seq, kind })` 로 파일을 받습니다. 문서는 매각기일이 임박했을 때만 공개되어 공개 전이면 과금 없이 `COURT_AUCTION_NOT_PUBLISHED` 와 `publish_from` 이 옵니다. 감정평가서·배당내역·전입세대는 제공하지 않습니다.
- 타입 `CourtAuctionChangesOptions`·`CourtAuctionChanges`·`CourtAuctionChange`·`CourtAuctionFileOptions`·`CourtAuctionDocsOptions`·`CourtAuctionFileJob`·`CourtAuctionFileEntry` 를 추가했습니다.
- Added `courtAuctionChanges(options)` for `POST /rest/court_auction_changes` (60P per call): items that are new or changed since a time, continued without duplicates or gaps through `next_cursor`. An empty result is still billed; invalid conditions return `data.error` without a charge.
- Added court auction item photos `courtAuctionPhotos(options)` (20P per call, all photos at original resolution) and documents `courtAuctionDocs(options)` (120P per call: the sale specification as a PDF built from page images plus the images, and the site investigation report as JSON). A first request answers HTTP 202 with a `job_id`; check it with `courtAuctionJob(jobId)` or `courtAuctionDocsStatus(jobId)` and download with `courtAuctionJobFile(jobId, { seq, kind })`. Documents are published only shortly before the sale date; before that the call fails without a charge with `COURT_AUCTION_NOT_PUBLISHED` and `publish_from`. Appraisal reports, distribution schedules and move-in records are not provided.
- Added the matching TypeScript types.

## 6.26.0 (2026-12-02)

- 경찰청 교통민원 조회 13종을 추가했습니다. 본인 간편인증에 본인 주민등록번호 `rrn`(13자리 또는 뒤 7자리)이 더 필요하며 서버는 암호화해 보관하고 응답에 싣지 않습니다. `requestEfineLicenseInfo`·`PenaltyPoints`·`LicenseSuspension`·`LicenseIncapacity`·`InternationalLicense`·`MuinList`·`FineUnpaid`·`FinePaid`·`PenaltyUnpaid`·`PenaltyPaid`·`ViolationCheck`·`AccidentConfirm` 와 짝이 되는 `getEfine*` (상품당 60P), 그리고 승인 한 번으로 고른 상품만 실행하는 `requestEfineBundle` / `getEfineBundle` 입니다.
- `EFINE_BUNDLE_PRODUCTS`(12) 와 타입 `RequestEfineInput`·`RequestEfineBundleInput`·`EfineBundleProduct`·`EfineResultPayload` 를 추가했습니다. 기존 메서드는 그대로입니다.
- `vehicleModelInfo` 응답의 `차량.보증`에 부품별 보증(`일반부품`·`파워트레인`·`전동화부품`·`고전압배터리`)과 `기준일` 이 더해집니다. 기존 키(`기간`·`거리`·`정비주기`)는 그대로이며 SDK 코드 변경은 없습니다.
- Added 13 police traffic civil-service products. They need your own resident registration number `rrn` (13 digits or the last 7) in addition to the simple-auth fields; the server stores it encrypted and never returns it. `requestEfineLicenseInfo`, `PenaltyPoints`, `LicenseSuspension`, `LicenseIncapacity`, `InternationalLicense`, `MuinList`, `FineUnpaid`, `FinePaid`, `PenaltyUnpaid`, `PenaltyPaid`, `ViolationCheck` and `AccidentConfirm` each pair with a `getEfine*` method (60P per product), plus `requestEfineBundle` / `getEfineBundle`, which runs only the products you pick under one approval.
- Added `EFINE_BUNDLE_PRODUCTS` (12) and the `RequestEfineInput`, `RequestEfineBundleInput`, `EfineBundleProduct` and `EfineResultPayload` types. Existing methods are unchanged.
- The `차량.보증` block of `vehicleModelInfo` responses now carries per-part warranty (`일반부품`, `파워트레인`, `전동화부품`, `고전압배터리`) and `기준일`. Existing keys (`기간`, `거리`, `정비주기`) are unchanged and no SDK code changed.

## 6.25.0 (2026-12-01)

- 법원 경매 목록 검색 `courtAuctionSearch(options)` 를 추가했습니다(`POST /rest/court_auction_search`, 호출 1회 40P). 법원(`court`)·용도(`kind`)·시도(`sido`)·시군구(`sigungu`)·매각기일(`saleDateFrom`·`saleDateTo`)·최저매각가격(`minPriceFrom`·`minPriceTo`)·`status`·`page`·`pageSize` 조건은 모두 선택이며, 한 번에 최대 100건을 매각기일 순으로 받습니다. 조건에 맞는 물건이 없어도 정상 조회로 과금되고 잘못된 조건은 과금 없이 `data.error` 로 옵니다.
- 응답의 `caseNo`·`courtCode` 를 `courtAuction(caseNo, court)` 에 그대로 보내 사건 상세를 이어 받을 수 있습니다. 타입 `CourtAuctionSearchOptions`·`CourtAuctionSearchItem`·`CourtAuctionSearch` 를 추가했고, `CourtAuctionItem.saleResult`·`CourtAuction.resDocumentList` 타입을 더했습니다.
- Added `courtAuctionSearch(options)` for `POST /rest/court_auction_search` (40P per call). Court, property kind, region, sale date range, minimum bid price range, `status`, `page` and `pageSize` are all optional; one call returns up to 100 items ordered by sale date. An empty result is still a billed lookup, and invalid conditions return `data.error` without charge.
- Pass an item's `caseNo` and `courtCode` to `courtAuction(caseNo, court)` to continue with the case details. Added the `CourtAuctionSearchOptions`, `CourtAuctionSearchItem` and `CourtAuctionSearch` types, plus the `CourtAuctionItem.saleResult` and `CourtAuction.resDocumentList` typings.

## 6.24.1 (2026-11-24)

- 등기 열람·발급(`createRegistryRealestateJob`·`createRegistryCorporateJob`) 요금 안내를 현재 값으로 맞췄습니다: 열람 1300P · 발급 1700P. 2026-11-23 요금 변경 안내 문구는 지웠습니다. 호출 방식과 코드는 그대로입니다.
- Updated the registry view/issue pricing in the README to the current rates: 1300P for view and 1700P for issue. The notice about the 2026-11-23 change was removed. Code and calling conventions are unchanged.

## 6.24.0 (2026-11-23)

- 서식 목록 `formList`·서식 필드 `formFields` 결과에 제공 상태 `status`(`'서비스'`·`'준비중'`)와 `available`(boolean)을 반영했습니다. 실제로 통용되는 양식을 확인하는 중인 서식은 `available: false`입니다.
- 준비중 서식으로 `formDocument`를 부르면 `ApickApiError`(`serviceCode` `FORM_PREPARING`)가 나며 포인트는 차감되지 않습니다. `formBundle`은 그 서식을 ZIP의 `_index.txt`에 실패로 적고 나머지를 만듭니다.
- 타입 `FormStatus`·`FormListItem`·`FormListResult`·`FormFieldDefinition`·`FormFieldsResult`를 추가하고 `formList`·`formFields`의 결과 타입을 지정했습니다. 호출 방식은 그대로입니다.
- `formList` and `formFields` results now carry `status` (`'서비스'` in service, `'준비중'` preparing) and `available` (boolean). Forms whose commonly used layout is still being confirmed have `available: false`.
- Calling `formDocument` with a form in preparation throws `ApickApiError` with `serviceCode` `FORM_PREPARING`; no points are deducted. `formBundle` lists such forms as failures in the ZIP's `_index.txt` and builds the rest.
- Added `FormStatus`, `FormListItem`, `FormListResult`, `FormFieldDefinition` and `FormFieldsResult` types and typed the `formList`/`formFields` results. Calling conventions are unchanged.

## 6.23.1 (2026-11-23)

- 차량목록 조회 `vehicleCatalog(options)` 에 `specId`(제원관리번호, 1 이상 정수)를 추가했습니다. 넣으면 그 한 건만 `data.차량`으로 돌려주며 다른 조건은 무시합니다. 없는 번호는 `data.안내`로 알려줍니다. 무료입니다.
- 목록의 각 행에 `제원관리번호`가 담기는 것을 타입 `VehicleCatalogItem`에 반영했습니다. `specId`를 넣은 호출은 새 타입 `VehicleCatalogSpecData`(`차량`·`안내`)로, 그 밖의 호출은 기존 `VehicleCatalogData` 그대로 추론됩니다.
- Added `specId` (spec ID, integer ≥ 1) to `vehicleCatalog(options)`. When set, only that vehicle is returned in `data.차량` and other filters are ignored; an unknown ID returns `data.안내`. Free of charge.
- `VehicleCatalogItem` now includes `제원관리번호`. Calls with `specId` are typed as the new `VehicleCatalogSpecData` (`차량`, `안내`); other calls keep `VehicleCatalogData` unchanged.

## 6.23.0 (2026-11-23)

- 문서 JSON에 글 속 이미지 노드 `inlineImage`를 추가했습니다. 문단·표 칸 안의 글자 사이에 서명·도장·이미지를 넣으며, `layout`으로 글자처럼 취급(`inline`) 또는 글자 위에 표시(`front`)를 고릅니다. PNG·JPEG 2MB 이하, 문서당 12개까지입니다. 기존 노드와 `image`는 그대로입니다.
- 타입 `DocumentInlineImageAttrs`를 추가하고 `DocumentNode.type`에 `'inlineImage'`를 더했습니다.
- Added the inline image node `inlineImage` to document JSON. It places a signature, stamp or image between characters in a paragraph or table cell; `layout` chooses `inline` (treated like a character) or `front` (drawn over the text). PNG or JPEG up to 2MB, up to 12 per document. Existing nodes, including `image`, are unchanged.
- Added the `DocumentInlineImageAttrs` type and `'inlineImage'` to `DocumentNode.type`.

## 6.22.1 (2026-11-23)

- 차량목록 조회 `vehicleCatalog(options)` 가 무료가 되었습니다. 포인트가 차감되지 않으며 입력 오류·서버 오류는 `data.error`로 응답합니다. 호출 방식과 응답 형식은 그대로입니다.
- 자동차등록원부 결과에 차량 제원(`vehicleRegisterDoc.제원`, 배기량·연료·치수·타이어·휠 등)이 항상 함께 담기며 추가 요금이 없습니다. 해당 차종 제원이 없으면 `제원`만 빠집니다. 타입 `VehicleRegisterDocResult` 에 선택 항목 `제원`을 추가했습니다.
- `vehicleCatalog(options)` is now free of charge; no points are deducted. Calling convention and response shape are unchanged. Input and server errors are returned in `data.error`.
- The vehicle register result now always includes the vehicle specifications (`vehicleRegisterDoc.제원`: displacement, fuel, dimensions, tires, wheels) at no extra charge; only `제원` is omitted when the model is not found. Added the optional `제원` field to `VehicleRegisterDocResult`.

## 6.22.0 (2026-11-23)

- 차량목록 조회 메서드 `vehicleCatalog(options)` 를 추가했습니다(`POST /rest/vehicle_catalog`, 건당 10P). 제조사만 넣으면 그 제조사의 전체 목록을, 모두 비우면 전체 차량 목록을 돌려줍니다. 한 번에 최대 10,000건이며 `다음오프셋`으로 이어 조회합니다. 정상 조회는 0건이어도 과금되고, 입력 오류·서버 오류는 과금되지 않습니다. `limit`(1~10,000)·`tireOnly`(boolean)는 호출 전에 `RangeError`·`TypeError`로 검사합니다.
- 타입 `VehicleCatalogOptions`·`VehicleCatalogItem`·`VehicleCatalogData`를 추가했습니다.
- Added `vehicleCatalog(options)` for `POST /rest/vehicle_catalog` (10 points per call). Pass only `maker` for a brand's full list or nothing for every vehicle; up to 10,000 rows per call, continued with `다음오프셋`. Normal calls are charged even when empty; input and server errors are free. `limit` (1–10,000) and `tireOnly` (boolean) are validated before the call with `RangeError`/`TypeError`.
- Added `VehicleCatalogOptions`, `VehicleCatalogItem` and `VehicleCatalogData` types.

## 6.21.0 (2026-11-21)

- 정부24 간편인증 조회 12종 메서드를 추가했습니다: `requestEmploymentInsuranceBurden`/`getEmploymentInsuranceBurden`(고용·산재보험 사업장별 보험료 부담 조회), `requestGwangjuWaterBill`/`getGwangjuWaterBill`(광주 상수도 요금 조회), `requestTechCertVerify`/`getTechCertVerify`(자격증 진위확인), `requestSocialInsuranceWorkplace`/`getSocialInsuranceWorkplace`(4대보험 사업장 가입 현황 조회), `requestNhisPremiumStatus`/`getNhisPremiumStatus`(건보료 납부 현황 조회), `requestAccidentFree7y`/`getAccidentFree7y`(7년 무사고 운전 경력 확인), `requestFranchiseSalesTotal`/`getFranchiseSalesTotal`(프랜차이즈 총매출 조회), `requestBizPurchaseTotal`/`getBizPurchaseTotal`(기업 총구매액 조회), `requestConsumerUsageTotal`/`getConsumerUsageTotal`(소비자 총사용액 조회), `requestStandardPayHistory`/`getStandardPayHistory`(기준급여 이력 조회), `requestPassportStatus`/`getPassportStatus`(여권 발급 상태 조회), `requestPassportHistory`/`getPassportHistory`(여권 발급 이력 조회). 필수 필드는 호출 전에 `TypeError`로 거절하고 연도는 4자리로 검사합니다.
- 타입 `Request*Input` 12종을 추가했습니다.
- Added twelve Government24 simple-auth lookup methods (`requestEmploymentInsuranceBurden`/`getEmploymentInsuranceBurden`, `requestGwangjuWaterBill`/`getGwangjuWaterBill`, `requestTechCertVerify`/`getTechCertVerify`, `requestSocialInsuranceWorkplace`/`getSocialInsuranceWorkplace`, `requestNhisPremiumStatus`/`getNhisPremiumStatus`, `requestAccidentFree7y`/`getAccidentFree7y`, `requestFranchiseSalesTotal`/`getFranchiseSalesTotal`, `requestBizPurchaseTotal`/`getBizPurchaseTotal`, `requestConsumerUsageTotal`/`getConsumerUsageTotal`, `requestStandardPayHistory`/`getStandardPayHistory`, `requestPassportStatus`/`getPassportStatus`, `requestPassportHistory`/`getPassportHistory`). Required fields are rejected with `TypeError` before the call, and years are validated as 4 digits.
- Added twelve `Request*Input` types.

## 6.20.0 (2026-11-20)

- 국민연금 증명서 발급 9종 메서드를 추가했습니다: `requestNpsJoinCert`/`getNpsJoinCert`(가입자 가입증명 발급), `requestNpsCareerCert`/`getNpsCareerCert`(연금산정용 가입내역 확인서 발급), `requestNpsLumpSumCert`/`getNpsLumpSumCert`(일시금 지급내역 발급), `requestNpsRehabilitationCert`/`getNpsRehabilitationCert`(개인회생 신청용 확인서 발급), `requestNpsPensionTaxCert`/`getNpsPensionTaxCert`(연금소득 원천징수영수증 발급), `requestNpsPensionPaymentCert`/`getNpsPensionPaymentCert`(수급증명서 재발급), `requestNpsMemberCert`/`getNpsMemberCert`(가입자증명서 발급), `requestNpsPaidCert`/`getNpsPaidCert`(납부확인서 발급), `requestNpsContributionUnpaidCert`/`getNpsContributionUnpaidCert`(미납증명 발급). 공통 입력 `purpose`·`pdf`·`format`과 상품별 `lang`·`year`·`maskRrn`·`workplaceNo`·`fromYear`·`toYear`를 받고, 잘못된 값은 호출 전에 `TypeError`·`RangeError`로 거절합니다. PDF를 발급하면 결과의 `발급.발급문서`(base64)로 받습니다. 접수 20P, 최초 결과 60P, 재조회 무료입니다.
- 타입 `NpsCertificateInput`·`NpsLangInput`·`NpsCertificateIssued`·`NpsCertificateInfo`와 상품별 `Request*Input`·`*ResultPayload`를 추가했습니다.
- Added nine National Pension certificate methods (`requestNpsJoinCert`/`getNpsJoinCert`, `requestNpsCareerCert`/`getNpsCareerCert`, `requestNpsLumpSumCert`/`getNpsLumpSumCert`, `requestNpsRehabilitationCert`/`getNpsRehabilitationCert`, `requestNpsPensionTaxCert`/`getNpsPensionTaxCert`, `requestNpsPensionPaymentCert`/`getNpsPensionPaymentCert`, `requestNpsMemberCert`/`getNpsMemberCert`, `requestNpsPaidCert`/`getNpsPaidCert`, `requestNpsContributionUnpaidCert`/`getNpsContributionUnpaidCert`). They take the shared `purpose`, `pdf` and `format` inputs plus product-specific `lang`, `year`, `maskRrn`, `workplaceNo`, `fromYear` and `toYear`, and reject invalid values with `TypeError`/`RangeError` before the call. An issued PDF arrives as base64 in the result's `발급.발급문서`. Acceptance 20 points, first result 60 points, re-reads free.
- Added the `NpsCertificateInput`, `NpsLangInput`, `NpsCertificateIssued` and `NpsCertificateInfo` types plus per-product `Request*Input` and `*ResultPayload` types.

## 6.19.0 (2026-11-19)

- 등기 점검 응답(HTTP 503 `REGISTRY_MAINTENANCE`)에 점검 시간이 실리면 `ApickApiError.maintenance`(`window`·`startAt`·`endAt`)로 돌려주고, `Retry-After`를 `retryAfter`(초)로 담습니다. 검색·접수·결과 조회 모두 같습니다. 점검 시간을 모르는 응답은 이전과 같습니다.
- Registry maintenance responses (HTTP 503 `REGISTRY_MAINTENANCE`) that include the maintenance window now surface it as `ApickApiError.maintenance` (`window`, `startAt`, `endAt`), and `Retry-After` as `retryAfter` (seconds), for search, submit and result calls. Responses without a window behave as before.

## 6.18.0 (2026-11-19)

- 등기 열람·발급을 서버의 '접수 → 결과 조회' 2단계에 맞췄습니다. 이전 버전의 `createRegistryRealestateJob`·`createRegistryCorporateJob`은 접수 뒤 대기 응답을 받으면 `job_id` 없이 `REGISTRY_PDF_PREPARING` 오류로 끝나 PDF를 받을 수 없었습니다. 이제 접수한 뒤 `POST /rest/registry_jobs/:job_id/download`를 반복 조회(기본 4초 간격, 최대 10분)해 PDF(`ApickBinaryResult`, `jobId` 포함)를 돌려줍니다. 호출 형태와 반환 타입은 같고, 기다리는 방식은 `waitTimeoutMs`·`pollIntervalMs`·`signal`로 정합니다.
- 새 메서드: `submitRegistryRealestateJob`·`submitRegistryCorporateJob`(접수만, `jobId` 반환), `getRegistryResult(jobId, { format })`(결과 조회 1회, `status`가 `waiting`·`completed`), `waitRegistryResult(jobId, options)`(완료까지 반복). `format: 'json'`이면 등기 항목을 구조화한 JSON을 받습니다.
- 발급이 실패하면 결과 조회 때 접수 차감분을 환급합니다(접수 후 24시간 이내, 조회하지 않으면 환급 없음). 던지는 `ApickApiError`에 `jobId`·`refunded`(이번 조회에서 환급한 포인트)·`refundWindowHours`를 담습니다. 대기 시간을 넘기면 `code: 'APICK_PDF_PREPARING'`과 `jobId`를 담으므로 `waitRegistryResult(jobId)`로 이어서 받으면 됩니다.
- 문서: 주소(`query`) 접수는 맞는 등기부 중 맨 위 대상을 발급하므로 특정 대상은 검색 결과의 `pin`으로 접수하도록 안내했습니다. 단가(열람 850P·발급 1250P, 2026-11-23 00:00 KST부터 1300P·1700P), 검색 40P, 결과 조회(처리 중 0P·완료 첫 조회 0P·재조회 30P)도 함께 적었습니다.
- Registry view/issue now follows the server's submit → result flow. Previously `createRegistryRealestateJob` and `createRegistryCorporateJob` threw `REGISTRY_PDF_PREPARING` without a `job_id` once the server queued the job, so the PDF could not be retrieved. They now submit and poll `POST /rest/registry_jobs/:job_id/download` (every 4 seconds, up to 10 minutes by default) and return the PDF as `ApickBinaryResult` with `jobId`; the call signature and return type are unchanged, and `waitTimeoutMs`, `pollIntervalMs` and `signal` control the wait.
- New methods: `submitRegistryRealestateJob` / `submitRegistryCorporateJob` (submit only, returns `jobId`), `getRegistryResult(jobId, { format })` (one result call; `status` is `waiting` or `completed`) and `waitRegistryResult(jobId, options)` (poll until done). `format: 'json'` returns structured register data.
- Failed issuance is refunded on the result call (within 24 hours of submission; no result call, no refund). The thrown `ApickApiError` carries `jobId`, `refunded` (points refunded by that call) and `refundWindowHours`. When the wait limit passes, the error has `code: 'APICK_PDF_PREPARING'` and `jobId`; resume with `waitRegistryResult(jobId)`.

## 6.17.1 (2026-11-19)

- 등기 PDF 재다운로드 가능 기간 안내를 72시간에서 90일로 고쳤습니다(서버 보관 기간 연장). 코드·메서드·응답 형식은 바뀌지 않았습니다.
- Updated the registry PDF re-download window from 72 hours to 90 days (longer server-side retention). No code, method or response changes.

## 6.17.0 (2026-11-17)

- `ecommerceRegistration(businessNumber)` 를 추가했습니다. 사업자등록번호로 통신판매업 신고 이력 전부(신고번호·상호·대표자명·운영상태·신고일자·신고기관·소재지 등)를 돌려주며, 정상영업 신고가 앞에 오고 같은 상태 안에서는 신고일자 최신순입니다. `active`·`active_count`·`representative` 로 지금 정상영업 중인지 바로 확인할 수 있습니다. 건당 10P이며 결제 이력이 있는 계정에서 쓸 수 있고, 신고 이력이 없거나(`count` 0) 실패하면 차감되지 않습니다.
- 응답 타입 `EcommerceRegistration`·`EcommerceRegistrationItem` 을 추가했습니다.
- Added `ecommerceRegistration(businessNumber)`: returns every e-commerce (mail-order) business registration filed by a Korean business (registration number, trade name, representative, operating status, filing date, filing office, address), active ones first, plus `active`, `active_count` and `representative`. 10 points (paid account required); no charge when there are no registrations or the lookup fails.
- Added the `EcommerceRegistration` and `EcommerceRegistrationItem` result types.

## 6.16.0 (2026-11-17)

- `faceSimilarity(image, compareImages, { threshold })` 를 추가했습니다. 기준 사진과 비교 사진(1~10장)의 대표 얼굴이 같은 사람인지 0~1 점수·판정(`is_match`)·구간(높음·보통·낮음)으로 돌려줍니다. 비교 사진이 한 장이면 `compare_image`, 여러 장이면 `compare_image1`~`compare_image10` 으로 보냅니다. 기본 10P, 2장째부터 장당 5P, 얼굴을 찾지 못하면 차감되지 않습니다. PNG·JPEG·WEBP·BMP 를 받습니다.
- `readBusinessDocument(image, { docType, checkStatus, includeText })` 를 추가했습니다. 사업자등록증·통신판매업 신고증·법인 등기사항증명서(`corporate_registry`)·인감증명서(`seal_certificate`)를 항목별로 읽고 등록번호 검증 결과와 읽지 못한 필수 항목(`missing`)을 돌려줍니다. `checkStatus` 이면 현재 사업자 상태도 함께 확인합니다(추가 요금 없음). 판독 20P이며 결제 이력이 있는 계정에서 쓸 수 있고, 글자를 읽지 못했거나 사업자 서류가 아니면 차감되지 않습니다.
- 등기부는 상호·본점·자본금·목적·임원(직위·성명), 인감증명서는 개인(가린 주민등록번호·주소)과 법인(법인등록번호·대표자)을 나눠 돌려주며 `seal_kind` 로 구분합니다. 주민등록번호는 결과와 원문 모두 뒤 6자리를 가립니다.
- 응답 타입 `FaceSimilarity`·`BusinessDocument`·`BusinessDocumentOfficer` 와 옵션 타입을 함께 추가했습니다. 파일 이름 `.bmp` 도 이미지 형식으로 인식합니다.
- Added `faceSimilarity(image, compareImages, { threshold })`: compares the main face in a reference photo with 1-10 photos and returns a 0-1 score, a match decision and a level. 10 points, +5 per extra photo, no charge when no face is found. Accepts PNG, JPEG, WEBP and BMP.
- Added `readBusinessDocument(image, { docType, checkStatus, includeText })`: reads Korean business registration, e-commerce registration, corporate registry (`corporate_registry`) and seal (`seal_certificate`) certificates field by field (resident registration numbers are masked), validates the registration number, lists unread required fields, and optionally checks the current business status at no extra cost. 20 points (paid account required); no charge when nothing is read.
- Added the `FaceSimilarity`, `BusinessDocument` and `BusinessDocumentOfficer` result types and option types; `.bmp` filenames are now recognized as images.

## 6.15.0 (2026-11-13)

- 서버가 오류 응답의 계약을 정비해 인증·정비·과금 거절 오류가 `api.success=false`·`cost:0` 과 `result.error_code` 로 돌아옵니다. SDK 는 이 코드를 `ApickApiError.serviceCode` 로 보존합니다(`INVALID_API_KEY`·`SERVICE_MAINTENANCE`·`PAYMENT_REQUIRED` 등).
- Error responses now follow a consistent envelope (`api.success=false`, `cost:0`, `result.error_code`). The SDK preserves these codes on `ApickApiError.serviceCode` (e.g. `INVALID_API_KEY`, `SERVICE_MAINTENANCE`, `PAYMENT_REQUIRED`).

## 6.14.0 (2026-11-12)

- 네이버 브랜드스토어 상품 조회·링크드인 프로필 조회 상품이 종료돼 `naverShoppingProduct`·`linkedinProfile` 은 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 기존 코드가 깨지지 않도록 메서드와 타입은 남겨 두고 `tiktokProfile` 과 함께 다음 메이저 버전에서 제거합니다. 링크드인 회사(`linkedinCompany`)·채용공고(`linkedinJob`)는 그대로 제공합니다.
- `naverShoppingProduct` and `linkedinProfile` are retired: calls return HTTP 410 (`PRODUCT_RETIRED`) without charge. The methods and types stay for compatibility and will be removed together with `tiktokProfile` in the next major version. `linkedinCompany` and `linkedinJob` remain available.

## 6.13.0 (2026-11-12)

- 틱톡 프로필 조회 상품이 종료돼 `tiktokProfile` 은 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 기존 코드가 깨지지 않도록 메서드와 타입은 남겨 두고 다음 메이저 버전에서 제거합니다.
- `coupangProduct`: 품절 상품도 정상 응답이며 과금됩니다(`is_in_stock` 은 `false`, 판매가는 빈 값일 수 있음). 판매가 끝나 상품 페이지가 없으면 404 로 끝나고 과금되지 않습니다.
- `tiktokProfile` is retired: calls return HTTP 410 (`PRODUCT_RETIRED`) without charge. The method and types stay for compatibility and will be removed in the next major version.
- `coupangProduct`: sold-out items are returned and billed (`is_in_stock` is `false`, the price may be empty). Discontinued items with no product page return 404 without charge.

## 6.12.0 (2026-11-11)

- `tiktokProfile`·`naverShoppingProduct`·`linkedinProfile` 이 공개 전 점검으로 일시 중단됐습니다. 응답 시간·성공률이 공개 기준에 못 미쳐 문서 목록에서 뺐고, 타입 선언에 `@deprecated` 를 붙였습니다. 기존 코드가 깨지지 않도록 메서드는 남겨 두며, 호출하면 과금 없이 실패합니다. 기준을 충족하면 다시 공개합니다.
- `coupangProduct` 를 다시 정상 제공합니다. 보통 15~30초, 최대 40초 걸립니다.
- `tiktokProfile`, `naverShoppingProduct` and `linkedinProfile` are temporarily unavailable while under pre-release review. They are removed from the documented list and marked `@deprecated` in the type declarations; the methods stay for compatibility and fail without charge.
- `coupangProduct` is available again (typically 15–30 s, at most 40 s).

## 6.11.0 (2026-11-11)

- `exchangeRate({ month, currency })` 를 추가했습니다. 원화 기준 50여 개 통화의 월평균·연평균 환율을 월 단위로 돌려줍니다. `month`(YYYYMM)를 생략하면 지난달이고, `currency` 는 `'USD,JPY'` 또는 `['USD', 'JPY']` 로 보냅니다. JPY·IDR·VND 는 100단위(`unit`=100) 값입니다. 건당 5P, 실패하면 차감되지 않습니다. 응답 타입 `ExchangeRate`·`ExchangeRateItem` 을 함께 추가했습니다. 잠금 파일 버전도 패키지 버전에 맞췄습니다.
- Added `exchangeRate({ month, currency })` for monthly and yearly (year-to-date for the current year) average KRW exchange rates for about 50 currencies. `month` defaults to last month; `currency` accepts a comma string or an array; JPY, IDR and VND are quoted per 100 units. 5 points per call, no charge on failure. Adds the `ExchangeRate` and `ExchangeRateItem` types and aligns the lockfile version.

## 6.10.2 (2026-11-09)

- AI 문서작성 서식이 200종이 됐습니다(노무·인사, 부동산, 사업·세무·금융·운영, 법무·민원·채용, 생활·교육 40종 추가). `formList` 로 확인합니다.
- Added 40 more forms (200 total) across HR, real estate, business/tax/finance/operations, civil, and life/school categories.

## 6.10.1 (2026-11-08)

- AI 문서작성 서식이 160종이 됐습니다(노무·인사, 부동산, 사업·세무, 민원·채용, 생활·교육 28종 추가). `formList` 로 확인합니다.
- Added 28 more forms (160 total) across HR, real estate, business, civil and life categories.

# 6.10.0

- `documentAssist`에 대화 맥락 `history` 입력과 `DocumentAssistTurn` 타입을 추가했습니다. 열린 서식과 다른 서식을 요청하면 전환 여부를 먼저 묻는 응답(`switch: true`)은 차감하지 않습니다.
- Added the `history` option and `DocumentAssistTurn` type to `documentAssist`; the template-switch confirmation (`switch: true`) is not charged.

## 6.9.0

- 문서 작성 흐름·첨부 대조·검증·PDF·ZIP 메서드 18개와 TypeScript 계약을 추가했습니다.
- Added 18 document workflow, attachment, verification and export methods; existing methods remain compatible.

## 6.8.0 (2026-11-04)

- 자동차등록원부 등본 접수·결과 메서드와 PDF 본문·차대번호 타입을 추가했습니다.
- Added typed vehicle register requests and results with the original PDF, extracted text and optional VIN.

## 6.7.0 (2026-11-04)

- 문서함·AI 제안·견적·DOCX 다운로드 8개 메서드, JSON 타입, 멱등 재시도 예제를 추가했습니다.
- Added eight document methods, JSON types and idempotent retry examples.

## 6.6.0 (2026-11-03)

서식 자동작성을 130종으로 넓히고 AI 채우기를 더했습니다(서비스 목록 116개).
- `formAiFill(form, text, options)` — 상황을 문장으로 적으면(최대 3,000자) 서식 항목에 맞는 값만 골라 돌려줍니다. 경위·사유 같은 서술 항목은 적은 사실만으로 다듬고, 글에 없는 이름·번호·금액·날짜는 만들지 않고 빈칸으로 둡니다. `options.data` 로 준 값은 바꾸지 않습니다. 받은 `values` 를 `formDocument` 의 `data` 로 넘기면 됩니다. 요청당 20P, 처리하지 못하면 차감하지 않습니다.
- `formDocument`·`formBundle` 이 지원하는 서식이 130종이 됐습니다(시말서·경위서·품의서·지출결의서·고소장·탄원서 등 30종 추가). 서식 키는 무료 `formList` 로 확인합니다.
- REST 에는 서식별 경로 `POST /rest/form/{form}` 도 있습니다. 입력·응답·요금은 `/rest/form_document` 와 같습니다.

Adds `formAiFill` (AI form filling from a situation description; unknown facts stay blank; 20P) and expands form generation to 130 forms (116 named services).

## 6.5.0 (2026-11-03)

국세청 상품을 공동인증서로 인증할 수 있습니다.
- 국세청 상품(`requestPersonalIncome`·`requestCashReceiptDeduction`·`requestTaxReturnHistory`·세무 민원증명·증빙서류 묶음·국세 통합 조회)이 `certificate: { certFile, keyFile, password, businessType? }`를 받습니다. 인증서를 미리 등록하지 않아도 되고 휴대폰 승인 없이 접수 직후 결과를 조회합니다. 인증서와 비밀번호는 이번 인증에만 쓰이고 보관되지 않습니다.
- 파일은 Buffer·Uint8Array·ArrayBuffer·base64 문자열로 받고 각 64KB, 비밀번호는 64자까지입니다. 국세청 밖 상품에 `certificate`를 넣으면 요청 전에 `TypeError`가 납니다.
- 타입: `ApickCertificate`·`CertificateAuthInput`·`HometaxAuthInput`을 추가했습니다. 국세청 입력 타입(`RequestPersonalIncomeInput` 등)은 간편인증 입력과 공동인증서 입력 중 하나를 받는 타입 별칭이 되었고, 발급 조건은 `HometaxCertificateOptions`·`FactCertOptions` 등 인증 입력이 빠진 인터페이스로 나눴습니다.

Hometax products accept an inline joint certificate (`certificate: { certFile, keyFile, password, businessType? }`) instead of simple-auth. No registration or phone approval is needed, and the certificate is not stored. Hometax request input types are now unions of the simple-auth and certificate inputs.

## 6.4.0 (2026-11-03)

서식 자동작성을 100종으로 넓히고 서명·도장·묶음 생성을 더했습니다(서비스 목록 115개).
- `formDocument(form, options)` — `signature_image`·`stamp_image` 로 PNG·JPEG data URL(300KB 이하)을 넣으면 서명란·도장란에 그대로 들어갑니다. 지원하는 서식은 100종입니다.
- `formBundle(forms)` — 최대 10건을 한 번에 만들어 ZIP 하나로 받습니다. 항목마다 `formDocument` 와 같은 입력을 쓰고, 성공한 건만 합계 과금하며 실패 사유는 ZIP 안 `_index.txt` 에 남습니다.
- `formList(options)`·`formFields(form)`·`formPreview(form, options)` — 무료로 서식 목록·필드 정의·미리보기를 확인합니다.

Adds signature/stamp images, 100 forms, and a 10-item ZIP bundle (115 named services). Bundle charges only successful items.
## 6.3.0 (2026-11-02)

서식 자동작성 1종을 추가했습니다(서비스 목록 111개).
- `formDocument(form, options)` — 계약서·증명서·신고서 50종을 자유 문장(`text`) 또는 정형 필드(`data`)로 받아 PDF·DOCX·HWPX·RTF·HTML·MD·TXT·JSON·XLSX 로 만듭니다. 없는 항목은 오류 없이 빈칸으로 남고, 문서 포맷은 호출당 100P·값 포맷은 30P 입니다.
- 서식 키와 필드 정의는 무료 REST(`/rest/form_list`·`/rest/form_fields`)에서 확인합니다.

Adds Korean form generation (111 named services). Accepts free-form text and/or structured fields, leaves unspecified fields blank, and returns PDF, DOCX, HWPX, RTF, HTML, Markdown, TXT, JSON, or XLSX.
## 6.2.0 (2026-11-02)

기업·공시 분석 3종을 추가했습니다(서비스 목록 110개).
- `dartDisclosure(options)` — 공시 유형 분포·기업별 밀도·위험 공시 타임라인을 분석합니다. `corpCode` 를 생략하면 기간 전체를 훑고, 넣으면 그 기업으로 좁힙니다. 호출당 50P.
- `dartCompany(corpCode)` — 기업 개황에 최근 90일 공시 이벤트와 위험 신호를 붙여 정리합니다. 호출당 30P.
- `dartFinancials(corpCode, bsnsYear, options)` — 이익률·부채비율·유동비율·ROE·ROA·전년 대비 성장률과 적자·과다부채 신호를 계산합니다. 호출당 50P.
- 세 메서드 모두 원본 목록 대신 분석 결과를 돌려줍니다. 실패·0건 호출은 과금되지 않습니다.

Adds three corporate-disclosure analytics methods (110 named services). All take an 8-digit company code (disclosure optional), return analytics rather than raw lists, and charge 50 / 30 / 50 points per successful call.

## 6.1.0 (2026-10-28)

한 번의 간편인증으로 여러 조회를 처리하는 묶음 상품을 추가했습니다(서비스 목록 107개).
- `requestNpsBundle` / `getNpsBundle` — 국민연금 3종(가입내역·소득공제용 납부확인서·경력이력)을 한 번에 조회합니다. `NPS_BUNDLE_PRODUCTS`.
- `requestHometaxBundle` / `getHometaxBundle` — 개인 국세 9종 중 `products` 로 고른 조회만 실행합니다. `HOMETAX_BUNDLE_PRODUCTS`.
- `requestHometaxBizBundle` / `getHometaxBizBundle` — 사업자 국세 15종을 고른 만큼 실행합니다. 대표자 본인 확인이 필요해 `bind_id` 또는 `agreed: true` 를 함께 보냅니다. `HOMETAX_BIZ_BUNDLE_PRODUCTS`.
- `GOV24_BUNDLE_PRODUCTS` 를 13개에서 17개로 늘렸습니다(`military_service_cert`·`vehicle_register_doc`·`driver_career_cert`·`local_tax_clearance_cert`).
- 고른 상품만 실행하고, 과금은 고른 상품 단가의 합(또는 묶음 단가)으로 정해집니다. 모두 실패하면 과금되지 않습니다.

Bundles that run several lookups under one approval are now available (107 services). `requestNpsBundle`/`getNpsBundle` covers three pension lookups, `requestHometaxBundle`/`getHometaxBundle` runs the selected personal tax products, and `requestHometaxBizBundle`/`getHometaxBizBundle` runs the selected business tax products (requires `bind_id` or `agreed: true`). `GOV24_BUNDLE_PRODUCTS` now lists 17 keys. Billing is the sum of the selected products (or the fixed bundle price); an all-failure run is not charged.

## 6.0.1 (2026-10-26)

- 부동산·법인 등기 PDF 발급 결과에 응답 헤더의 작업 ID를 `ApickBinaryResult.jobId`로 제공합니다. 재다운로드용 ID 저장 예제를 추가했습니다. 다른 바이너리 결과 형식은 그대로입니다.
- Registry PDF issue results now expose the response header's job ID as `ApickBinaryResult.jobId`. The README shows how to save it for a later download. Other binary result shapes are unchanged.

## 6.0.0 (2026-10-25)

스킬 판매·실행은 [리퀘오 REQEO](https://reqeo.com/dev_guide/skills)로 이전했습니다. 계정·포인트·인증키는 별개입니다. 이 SDK의 기존 스킬 메서드는 요청을 보내지 않고 `SKILLS_MOVED`(410)를 반환합니다. 에이픽 인증키를 리퀘오에 보내지 마세요. 일반 API·TTS·설치형 에이전트는 계속 지원합니다.

Skill sales and execution have moved to [REQEO](https://reqeo.com/dev_guide/skills). Accounts, points and API keys are separate. Legacy Skill methods reject locally with `SKILLS_MOVED` (410) without making a request. Do not send your APICK key to REQEO. General APIs, TTS and the installed agent remain supported.

# 5.0.0

- 등기 열람·발급을 서버 계약에 맞췄습니다. `createRegistryRealestateJob`·`createRegistryCorporateJob`은 접수·결제·PDF 확보를 한 요청에서 끝내고 `ApickBinaryResult`(PDF, 건당 850P)를 돌려줍니다. 서버에서 사라진 상태 조회·다운로드 엔드포인트를 쓰던 `getRegistryJob`·`downloadRegistryPdf`와 `RegistryJob` 타입을 제거했습니다(파괴적 변경). PDF가 아직 준비되지 않았으면 `serviceCode` `REGISTRY_PDF_PREPARING`(0P)로 실패하며, 같은 `idempotencyKey`로 다시 보내면 추가 과금 없이 PDF를 받습니다.

- Registry view and issue now follow the server contract: `createRegistryRealestateJob` and `createRegistryCorporateJob` submit, pay and return the PDF (`ApickBinaryResult`, 850P per issue) in one request. `getRegistryJob`, `downloadRegistryPdf` and the `RegistryJob` type were removed because the status and download endpoints no longer exist (breaking change). While the PDF is being prepared the call fails with `serviceCode` `REGISTRY_PDF_PREPARING` (no charge); resend with the same `idempotencyKey` to get the PDF without another charge.

# 4.13.2

- 등기 접수 예시를 서버 동작에 맞췄습니다. 열람이 끝나 `completed`가 된 뒤 PDF가 준비되므로 `pdf_state`가 `ready`일 때 `downloadRegistryPdf()`를 부릅니다. 준비 중에 받으면 HTTP 202(`REGISTRY_PDF_PREPARING`, 0P)입니다. 메서드와 엔드포인트는 바뀌지 않습니다.

- The registry example now waits for `pdf_state: ready` after `completed` before calling `downloadRegistryPdf()`; downloading while the PDF is prepared returns HTTP 202 (`REGISTRY_PDF_PREPARING`, no charge). Methods and endpoints are unchanged.

# 4.13.1

- 요금 안내 문구를 서버와 맞췄습니다. `README.md`·`docs/subagent.md`·`docs/tts.md`에서 시행일(2026-11-06)과 소수점 올림 표기를 뺐습니다. 요금과 메서드·타입은 바뀌지 않았습니다.

- Pricing notes now match the server: the effective date (2026-11-06) and the rounding note were removed from `README.md`, `docs/subagent.md` and `docs/tts.md`. Prices, methods and types are unchanged.

# 4.13.0

- 신규 API 메서드 26개를 추가했습니다(서비스 목록 104개).
  - 공간정보 13종: `geoStandardize`·`geoBatchGeocode`·`geoReverse`·`geoAddressSearch`·`geoPlaceSearch`·`geoAdminCode`·`geoCompareAddress`·`geoMeasure`·`geoGeojsonAnalyze`·`geoAddressQuality`·`geoAddressAutocomplete`·`geoDistrictBoundary`·`geoNeighborhood`. JSON 본문으로 보내 주소 목록·좌표 배열·GeoJSON 객체를 그대로 넘깁니다.
  - 차량: `vehicleEmission(certNo)`, `vehicleRecall({ carNo | vin })`(리콜 대상이 아니면 0P), `hipassUnpaid(carNo)`(미납이 없으면 0P), `vehicleTaxCalc(cc, { carAgeYears, year })`.
  - 기업·부동산: `corpFinance(crno, options)`, `buildingRegister(options)`, `appReviews(appId, options)`.
  - 등기: `registryRealestateSearch(query)`, `registryCorporateSearch({ corpRegNo | bizNo })`, `createRegistryRealestateJob(options)`, `createRegistryCorporateJob(options)`, `getRegistryJob(jobId)`, `downloadRegistryPdf(jobId)`.
- `rtmsRent(lawdCd, dealYmd, { includeTrade: false })`로 같은 단지 매매가 비교(전세가율) 없이 임대 분석만 받을 수 있습니다.
- 서버 변경: 위 API와 입찰·부동산 분석의 입력 오류는 HTTP 400, 공간정보에서 위치·주소·장소를 찾지 못한 경우는 404로 응답합니다. 본문의 `data.error`와 과금(0P)은 그대로입니다.
- 문서의 상품 이름을 서버 공개 명칭에 맞췄습니다(`민원서류 통합 조회`, `세무 민원증명`). 메서드 이름과 엔드포인트는 바뀌지 않습니다.

- Added 26 methods (104 listed services): 13 geo methods sent as JSON bodies, vehicle emission/recall/unpaid-toll/tax methods (recall and unpaid-toll checks are free when nothing is found), `corpFinance`, `buildingRegister`, `appReviews`, and registry search, job, status and PDF download methods.
- `rtmsRent(..., { includeTrade: false })` skips the same-complex sale comparison.
- Server change: input errors for these APIs and the bid/real-estate analytics now return HTTP 400, and geo lookups that find no location, address or place return 404. `data.error` and the 0P charge are unchanged.
- Product names in the docs now match the server (`민원서류 통합 조회`, `세무 민원증명`). Method names and endpoints are unchanged.

# 4.12.1

- 요금 안내 문구를 정리했습니다. 모델별 판매 단가, 실제 사용량 기준, 기본요금·소수점 올림, 견적 API처럼 청구되는 결과만 적습니다. 에이전트 상품 응답 타입에서 더 이상 내려오지 않는 요금 필드 하나를 뺐습니다. 요금과 동작은 바뀌지 않습니다.

- Billing notes now describe only what you are charged: per-model rates, actual usage, base fees, rounding and the quote API. Removed one billing field from the agent product type that the server no longer returns. Prices and behaviour are unchanged.

# 4.12.0

- 입찰·부동산 분석 4종을 SDK에 추가했습니다. `bidNotice(options)`·`bidAward(options)` 는 공공기관 입찰공고의 예산구간·발주기관·업종 분포와 마감 임박도, 낙찰률 분포·업체 집중도를 분석합니다. `rtmsTrade(lawdCd, dealYmd, options)` 는 매매 실거래의 ㎡당 중위가·면적/가격/층 분포·시세 이탈 거래를, `rtmsRent(lawdCd, dealYmd, options)` 는 전세 비중·보증금/월세 분포·매매 대비 전세가율을 계산합니다. 응답은 `summary`·`distribution`·`insights` 중심이며 원본 목록(`items`·`totalCount`)은 제공하지 않습니다.

- Added four bid and real-estate analytics methods. `bidNotice(options)` and `bidAward(options)` analyse public-sector bid notices (budget, agency and industry distributions, closing urgency) and award results (success-rate bands, winner concentration). `rtmsTrade(lawdCd, dealYmd, options)` covers median price per square metre, area/price/floor bands and price outliers, while `rtmsRent(lawdCd, dealYmd, options)` computes jeonse share, deposit and monthly-rent bands and the jeonse ratio against sale prices. Responses centre on `summary`, `distribution` and `insights`; raw lists (`items`, `totalCount`) are not returned.

# 4.11.0

- 증빙서류 통합발급 묶음 2종을 추가했습니다. `requestIncomeCertBundle()`·`getIncomeCertBundle()`은 소득금액증명과 연금보험료등 소득세액 공제확인서를, `requestBusinessCertBundle()`·`getBusinessCertBundle()`은 사업자등록증명·부가가치세 과세표준증명·표준재무제표증명을 휴대폰 승인 한 번으로 함께 발급합니다. 접수 20P, 최초 결과는 84P·126P입니다. 사업자 묶음은 `business_no`와 대표자 본인 확인(`agreed: true` 또는 `bind_id`)이 없으면 서버를 부르기 전에 `TypeError`를 던집니다.
- Added two certificate bundles: `requestIncomeCertBundle()`/`getIncomeCertBundle()` (income amount and pension credit certificates) and `requestBusinessCertBundle()`/`getBusinessCertBundle()` (business registration, VAT tax base and standard financial statement certificates), issued after a single phone approval. 20P on acceptance, 84P/126P on the first result. The business bundle throws a `TypeError` before calling the server when `business_no` or representative consent (`agreed: true` or `bind_id`) is missing.
- Added `registryDocVerify(issueNo, options)` for `POST /rest/registry_doc_verify`. Pass the 12-character verification number printed on an issued Korean registration certificate (hyphens and spaces are accepted) and optionally `kind` (`realestate` default, `corporate`, `movable`). Returns `verified`, `status`, `message`, `document`, `issued_date` and `registry_office` at 60P per lookup. The certificate contents and any PDF are not returned, and verification is limited to certificates issued within the last three months.
- 등기·증명서 발급확인 `registryDocVerify(issueNo, options)` 를 추가했습니다. 증명서에 인쇄된 발급확인번호 12자리(하이픈·공백 허용)와 문서 종류 `kind`(`realestate` 기본·`corporate`·`movable`)를 넘기면 발급 사실 여부(`verified`)·상태(`status`)·증명서 종류·발급일·등기소를 건당 60P로 돌려줍니다. 증명서 원문(PDF)과 기재 내용은 제공하지 않으며, 발급일로부터 3개월 이내 발급분만 확인됩니다.
- Added `courtAuction(caseNo, court)` for `POST /rest/court_auction`. A case number is managed per court, so the court (name such as `서울중앙지방법원` or code such as `B000210`) is required. Returns case details (receipt date, claim amount, judge department, status), sale items (address, appraised price, minimum price, failed count, sale date/time, deposit rate), the sale schedule, the dividend claim deadline and related cases at 60P per lookup. Bidding assistance and bid form preparation are not provided.
- 법원 경매사건 조회 `courtAuction(caseNo, court)` 를 추가했습니다. 사건번호는 법원별로 관리되므로 법원(이름 `서울중앙지방법원` 또는 코드 `B000210`)이 함께 필요합니다. 사건 기본정보(접수일·청구금액·재판부·진행상태), 매각물건(소재지·감정가·최저매각가·유찰 횟수·매각기일·입찰보증금 비율), 매각기일 묶음, 배당요구종기, 관련 사건을 건당 60P로 돌려줍니다. 입찰대행·입찰서 작성은 제공하지 않습니다.
- Added `requestBusinessRegistrationCert(input)` / `getBusinessRegistrationCert(transactionId)`, `requestVatTaxBaseCert()` / `getVatTaxBaseCert()`, `requestFinancialStatementCert()` / `getFinancialStatementCert()` and `requestClosureCert()` / `getClosureCert()` for `POST /rest/req_*` and `POST /rest/get_*`. All four target a registered business, so `business_no` (10 digits) is required in addition to `year`, `use_purpose`, `submit_to` and `delivery` where applicable, and each issuance is a flat 60P. `period` (`1`, `2` or `all`) selects the VAT period for `requestVatTaxBaseCert()`.
- 사업자 단위 증명 4종을 추가했습니다. 사업자등록증명 `requestBusinessRegistrationCert()`·`getBusinessRegistrationCert()`, 부가가치세 과세표준증명 `requestVatTaxBaseCert()`·`getVatTaxBaseCert()`, 표준재무제표증명 `requestFinancialStatementCert()`·`getFinancialStatementCert()`, 폐업사실증명 `requestClosureCert()`·`getClosureCert()` 이며 모두 등록된 사업자를 대상으로 하므로 `business_no`(10자리)가 필수입니다. 발급 1건은 60P 정액이고 과세표준증명의 과세기간은 `period`(`1`·`2`·`all`)로 고릅니다.

# 2026-10-19 서버 동작 안내 / Server behavior notes

- 차량정보는 공백·대소문자가 다른 동일 등급을 우선해 찾으며 연식·사양이 다른 차량은 구분합니다. 기존 `안내`에서 연식·사양 대체, 사양 충돌, 국내 출시 여부 확인 보류, 일부 제원의 추가 검증 상태를 확인할 수 있습니다. 국내 미출시가 확인된 차량은 해외 자료 기준이며 100% 정확성을 보장하지 않는다는 안내가 추가됩니다. 반환된 연식·등급과 안내를 확인하세요. 입력·응답 구조와 과금 방식은 유지됩니다.
- Vehicle information prioritizes the same trim across spacing and case variations while distinguishing model years and specifications. The existing `안내` notice can describe year/specification substitutions, conflicting specifications, unverified Korean-market availability, or specifications still under review. Confirmed non-Korean-market vehicles receive an additional notice that overseas data does not guarantee 100% accuracy. Check the returned year, trim and notices. Request/response shapes and billing behavior remain unchanged.
- 유효한 특장차 전고와 전기차 CO₂ 배출량 0을 보존합니다. 누락값은 0으로 대체하지 않습니다.
- Valid special-body vehicle heights and zero CO₂ emissions for electric vehicles are preserved. Missing values are not replaced with zero.

# 4.8.2

- 차명에 등급·연식·좌석을 함께 넣을 수 있습니다(`파나메라 gts 4인승 19년식`, `PANAMERA GTS 19년`). 입력한 연식·등급을 우선하며 좌석 수는 실제 제원과 일치해야 합니다. 근접 연식을 선택하면 반환 연식과 안내를 확인하세요. 지정 등급을 찾지 못하거나 확신이 낮으면 제원 없이 무료 후보만 반환하며, 유사 차량이 전혀 없으면 없음 오류로 응답하고 과금하지 않습니다. 별도 연식·등급과 문장 조건이 충돌하면 입력 오류입니다.
- Put the model, trim, year and seat count in model (for example, PANAMERA GTS 19년). Matching prioritizes the supplied year and trim, and the seat count must match the specification. Check the returned year and notice when a nearby year is selected. Unmatched trims and low-confidence matches return suggestions without specifications or charges; no similar vehicle returns a no-result error without charging. Conflicting explicit and free-text constraints are rejected.

# 4.9.1

- Added `requestIncomeAmountCert(input)` / `getIncomeAmountCert(transactionId)`, `requestPensionCreditCert()` / `getPensionCreditCert()`, `requestFactCert()` / `getFactCert()` and `requestTaxClearanceCert()` / `getTaxClearanceCert()` for `POST /rest/req_*` and `POST /rest/get_*`. All four issue a Hometax certificate for the authenticated person at a flat 60P per issuance and require `year`, `use_purpose`, `submit_to` and `delivery`. `format` (`pdf`, `json` or `both`; default `both`) selects the response; with `json`/`both` the issued PDF is parsed into `PDF데이터.필드`. The structured values in the result body are authoritative and parsed fields may be empty depending on the table layout. Certificates that need a registered business (business registration, VAT tax base, financial statements) are not part of this release.
- 세무 민원증명 4종을 추가했습니다. 소득금액증명 `requestIncomeAmountCert()`·`getIncomeAmountCert()`, 연금보험료등 소득세액 공제확인서 `requestPensionCreditCert()`·`getPensionCreditCert()`, 납부내역증명 `requestFactCert()`·`getFactCert()`, 납세증명서 `requestTaxClearanceCert()`·`getTaxClearanceCert()` 이며 `POST /rest/req_*`·`POST /rest/get_*` 를 씁니다. 모두 신청인 본인명의 발급이고 발급 1건은 60P 정액이며 `year`·`use_purpose`·`submit_to`·`delivery` 가 필수입니다. `format`(`pdf`·`json`·`both`, 기본 `both`)으로 응답을 고르고 `json`·`both` 이면 발급된 PDF를 파싱한 `PDF데이터.필드` 가 함께 옵니다. 구조화 값은 결과 본문이 정본이고 표 구조에 따라 파싱 필드가 비어 있을 수 있습니다. 사업자 세적이 필요한 사업자등록증명·부가가치세 과세표준증명·표준재무제표증명은 이번 배포에 포함하지 않았습니다.

# 4.9.0

- Added `requestResidentRegistration(input)` / `getResidentRegistration(transactionId)` for `POST /rest/req_resident_registration` and `POST /rest/get_resident_registration`, and `requestResidentRegistrationCho(input)` / `getResidentRegistrationCho(transactionId)` for the 초본 variant. Both require the registered address (`sido`, `sigungu`) and optionally take `purposeCd`, `submitTarget`, `includeAddressHistory` and `includeHousehold` (`Y`/`N`). Each issued copy costs 80P and the result includes the original PDF as base64 (`발급문서`) with its filename, SHA-256 (`문서해시`) and byte size (`문서크기`).
- Added `requestGov24Bundle(input)` / `getGov24Bundle(transactionId)` for `POST /rest/req_gov24_bundle` and `POST /rest/get_gov24_bundle` — one simple-auth approval for the selectable Government24 products. `products` picks any subset of the 13 keys exported as `GOV24_BUNDLE_PRODUCTS`; the bill is the sum of the selected products (resident registration 80P each) and unselected products are never verified or collected. `sido`/`sigungu` are required only when a resident registration certificate is selected. Result sections use camelCase keys (`residentRegistration`, `residentRegistrationCho`, …).
- `requestResidentRegistration()`·`getResidentRegistration()`(`POST /rest/req_resident_registration`·`POST /rest/get_resident_registration`)와 초본용 `requestResidentRegistrationCho()`·`getResidentRegistrationCho()`를 추가했습니다. 주민등록 주소지 `sido`·`sigungu`가 필수이고 `purposeCd`·`submitTarget`·`includeAddressHistory`·`includeHousehold`(`Y`/`N`)를 선택으로 받습니다. 발급 1건은 80P이며 결과에는 PDF 원본 base64(`발급문서`)와 파일명·SHA-256(`문서해시`)·바이트 크기(`문서크기`)가 함께 옵니다.
- 민원서류 통합 조회 `requestGov24Bundle()`·`getGov24Bundle()`(`POST /rest/req_gov24_bundle`·`POST /rest/get_gov24_bundle`)를 추가했습니다. 간편인증 1회로 `products`에 고른 상품만 조회하며, 선택 가능한 13개 키는 `GOV24_BUNDLE_PRODUCTS`로 제공합니다. 과금은 고른 상품 단가의 합(등본·초본 각 80P)이고 고르지 않은 상품은 인증·조회하지 않습니다. `sido`·`sigungu`는 등본·초본을 고를 때만 필요합니다. 결과 섹션 키는 camelCase(`residentRegistration`, `residentRegistrationCho` 등)입니다.

# 4.8.1

- `vehicleModelInfo(options)` also covers motorcycles and scooters alongside passenger cars; the `차체형상` value adds 스쿠터, 언더본, 네이키드, 스포츠바이크, 투어링바이크, 크루저, 어드벤처, 오프로드 and 클래식바이크. Request and response shapes are unchanged.
- `vehicleModelInfo(options)` 가 승용차에 더해 오토바이·스쿠터 같은 이륜차도 조회합니다. `차체형상` 값에 스쿠터·언더본·네이키드·스포츠바이크·투어링바이크·크루저·어드벤처·오프로드·클래식바이크가 추가됩니다. 요청·응답 형식은 바뀌지 않았습니다.

# 4.8.0

- `vehicleModelInfo(options)` now finds the closest model when the brand, model name or trim is written differently (`아반테`/`아반떼`, `K5 하이브리드`/`K5`, `520i`/`5시리즈`). A high-confidence match returns the specification plus `추천` (`자동선택: true`, `대안`); a low-confidence match returns `추천.대안` only and is not billed. When the requested trim has no specification, the response keeps the same model's base specification and adds `제원.등급후보` and `안내` instead of silently returning a different trim.
- 브랜드·차명·등급 표기가 달라도(`아반테`/`아반떼`, `K5 하이브리드`/`K5`, `520i`/`5시리즈`) `vehicleModelInfo(options)` 가 가장 비슷한 차종을 찾습니다. 확신이 높으면 제원과 함께 `추천`(`자동선택: true`, `대안`)을 주고, 낮으면 `추천.대안` 만 주며 과금하지 않습니다. 지정한 등급의 제원이 없으면 다른 등급을 조용히 돌려주지 않고 같은 차명의 기본 제원과 `제원.등급후보`, `안내` 를 함께 줍니다.

- Added `requestNpsDeductionCert(input)` / `getNpsDeductionCert(transactionId)` for `POST /rest/req_nps_deduction_cert` and `POST /rest/get_nps_deduction_cert` — the National Pension payment certificate used for income deduction. Takes an optional `years` (1-5, default 1) and returns per-year paid amounts (`연도별내역`) for workplace subscribers, regional subscribers, retroactive payments, additional payments and unemployment credit, plus the certificate holder name and birth date.
- Added `requestNpsCareerHistory(input)` / `getNpsCareerHistory(transactionId)` for `POST /rest/req_nps_career_history` and `POST /rest/get_nps_career_history` — employment career history derived from the join history. Takes optional `from`/`to` (`YYYY-MM`) and returns workplace careers (`경력`) with the workplace name, period, last standard monthly income, paid and unpaid months and paid amount, a per-workplace summary (`합계`), and periods without a workplace such as regional subscribers (`사업장외가입`). Both share one phone approval with `requestNpsJoinHistory` and are billed the same way (acceptance is billed, the first result is billed, re-reads are free).
- 국민연금 소득공제용 납부확인서 조회 메서드 `requestNpsDeductionCert()` / `getNpsDeductionCert()` 를 추가했습니다(`POST /rest/req_nps_deduction_cert`·`POST /rest/get_nps_deduction_cert`). 선택 입력 `years`(1~5, 기본 1)를 받고 발급연도별 납부금액(`연도별내역`: 사업장가입자 고지·지역가입자 등 납부·소급·추납·실업크레딧·총합계)과 증명서의 이름·생년월일을 돌려줍니다.
- 국민연금 경력 이력 조회 메서드 `requestNpsCareerHistory()` / `getNpsCareerHistory()` 를 추가했습니다(`POST /rest/req_nps_career_history`·`POST /rest/get_nps_career_history`). 가입내역에서 사업장 단위 경력을 파생하며 선택 입력 `from`/`to`(`YYYY-MM`)를 받습니다. 사업장명·기간·기준소득월액·납부개월·미납개월·납부금액(`경력`), 사업장 기준 합계(`합계`), 지역가입 등 사업장이 없는 구간(`사업장외가입`)을 돌려줍니다. 두 상품 모두 `requestNpsJoinHistory` 와 승인 1회를 공유하고 과금 방식도 같습니다(접수 과금, 최초 결과 과금, 재조회 무료).

# 4.7.0

- Added `vehicleModelInfo(options)` for `POST /rest/vehicle_model_info` — look up Korean-market vehicle model specifications (dimensions, engine, efficiency, tires, trim candidates) by brand, model name, model year and trim. Every input field is optional: with no `model` the response is the brand or model list and the call is free, and an unknown model or a model without specifications fails without being charged. Specification values come back in fixed standard notation (`연료` gasoline·diesel·LPG·electric·hydrogen·hybrid, `구동방식` front·rear·2WD·AWD, `변속기` `자동 8단`·`DCT 7단`·`CVT`, `에너지효율등급` `1등급`~`5등급`), with multiple values joined by `+`.
- 차종별 차량정보 조회 메서드 `vehicleModelInfo(options)` 를 추가했습니다(`POST /rest/vehicle_model_info`). 브랜드·차명·연식·등급으로 배기량·연비·치수·타이어·등급 후보 같은 제원을 조회합니다. 입력은 모두 선택이며 `model` 을 비우면 브랜드·차종 목록을 무료로 돌려주고, 없는 차종이나 제원이 아직 없는 차종은 과금 없이 실패합니다. 제원 값은 고정된 표준 표기로만 내려갑니다(연료·구동방식·변속기·차체형상·에너지효율등급, 여러 값은 `+` 연결).

# 4.6.0

- Removed the collection-job methods `createInstagramPostsJob()`, `createInstagramCommentsJob()`, `createTiktokSearchJob()`, `createTiktokVideoJob()`, `createTiktokCommentsJob()`, `createAmazonReviewsJob()`, `createGoogleMapsPlaceJob()`, `getScrapeJob()` and `waitForScrapeJob()` and their types (`ScrapeJobProduct`, `ScrapeJobOptions`, `ScrapeJob<T>`) — every request is now a single synchronous call. The synchronous methods (`amazonProduct()`, `xProfile()`, `xPost()`, `googleMapsSearch()`, `youtubeComments()`, …) are unchanged.
- Results of retired job submissions already accepted are still settled by the server; `apick-mcp` 4.6.0 matches this release.
- 결과 건수 과금 수집 작업 메서드 `createInstagramPostsJob()`·`createInstagramCommentsJob()`·`createTiktokSearchJob()`·`createTiktokVideoJob()`·`createTiktokCommentsJob()`·`createAmazonReviewsJob()`·`createGoogleMapsPlaceJob()`·`getScrapeJob()`·`waitForScrapeJob()` 과 타입(`ScrapeJobProduct`, `ScrapeJobOptions`, `ScrapeJob<T>`)을 제거했습니다. 모든 요청은 단발 동기 호출만 사용합니다. 동기 메서드(`amazonProduct()`, `xProfile()`, `xPost()`, `googleMapsSearch()`, `youtubeComments()` 등)는 그대로입니다.
- 이미 접수된 작업의 정산은 서버가 계속 처리합니다. `apick-mcp` 4.6.0 과 같은 계약입니다.

# 4.5.0

- Added `coupangProduct(urlOrProductId)`, `naverShoppingProduct(url)`, `linkedinProfile(url)`, `linkedinCompany(url)` and `linkedinJob(url)` with the matching result types (`CoupangProduct`, `NaverShoppingProduct`, `LinkedinProfile`, `LinkedinCompany`, `LinkedinJob`). Coupang takes a product number or `/vp/products/{id}` URL, Naver takes a brand store product URL (`brand.naver.com/{store}/products/{id}`), and LinkedIn takes profile (`/in/`), company (`/company/`) or job posting (`/jobs/view/`) URLs. Each call is synchronous; failed calls are not charged.
- 쿠팡 상품·네이버 브랜드스토어 상품·링크드인 프로필/회사/채용공고 조회 메서드 `coupangProduct()`·`naverShoppingProduct()`·`linkedinProfile()`·`linkedinCompany()`·`linkedinJob()` 과 결과 타입(`CoupangProduct`, `NaverShoppingProduct`, `LinkedinProfile`, `LinkedinCompany`, `LinkedinJob`)을 추가했습니다. 쿠팡은 상품 번호나 `/vp/products/{번호}` 주소, 네이버는 브랜드스토어 상품 주소(`brand.naver.com/{스토어}/products/{번호}`), 링크드인은 프로필(`/in/`)·회사(`/company/`)·채용공고(`/jobs/view/`) 주소를 받습니다. 모두 동기 응답이며 실패한 호출은 과금되지 않습니다.

# 4.4.0

- Removed the YouTube download methods `youtubeFormats()`, `downloadYoutubeVideo()` and `downloadYoutubeAudio()` and their result types (`YoutubeFormats`, `YoutubeVideoFormat`, `YoutubeAudioFormat`, `YoutubeDownloadLink`, `YoutubeVideoDownloadOptions`, `YoutubeAudioDownloadOptions`) — the matching endpoints are gone. `youtubeMetadata()`, `youtubeThumbnail()`, `youtubeSubtitleList()`, `youtubeSubtitle()`, `youtubeSearch()`, `youtubeChannel()`, `youtubePlaylist()`, `youtubeHashtag()` and `youtubeComments()` are unchanged.
- 유튜브 다운로드 메서드 `youtubeFormats()`·`downloadYoutubeVideo()`·`downloadYoutubeAudio()` 와 결과 타입(`YoutubeFormats`, `YoutubeVideoFormat`, `YoutubeAudioFormat`, `YoutubeDownloadLink`, `YoutubeVideoDownloadOptions`, `YoutubeAudioDownloadOptions`)을 제거했습니다(해당 엔드포인트 종료). `youtubeMetadata()`·`youtubeThumbnail()`·`youtubeSubtitleList()`·`youtubeSubtitle()`·`youtubeSearch()`·`youtubeChannel()`·`youtubePlaylist()`·`youtubeHashtag()`·`youtubeComments()` 는 그대로입니다.

# 4.3.1

- Pricing notes (Terms art. 9 amended, effective 2026-11-06): TTS synthesis has a 5-point base fee per job and result-billed collection jobs have a 10-point base fee per job with results (Instagram comments 50). Fractional points are rounded up (0.1 → 1) and every billed use is at least 1 point. No method or type changes.
- 요금 안내 갱신(이용약관 제9조 개정, 2026-11-06 시행): TTS 합성 작업당 기본요금 5P, 결과 건수 과금 수집 작업은 결과가 있을 때 작업당 10P(인스타그램 댓글 50P)입니다. 포인트 계산의 소수점은 올림하며(0.1P → 1P) 과금되는 이용 1건은 최소 1P입니다. 메서드·타입 변경은 없습니다.
- 에이픽 에이전트(`apick-agent`) 안내: AI 사용 작업 기본 5P(2026-11-06부터), 캐시 재사용 1P로 표기를 실제 요금에 맞췄습니다. / `apick-agent` notes now match billing: 5-point base fee for AI jobs from 2026-11-06, cache reuse 1 point.

# 4.3.0

- Add `createGoogleMapsPlaceJob(placeIdOrUrl)` with the `GoogleMapsPlace` result type: rating, reviews count, 1-5 star distribution, top reviews (up to 10), opening hours, busy hours, similar places and photos. 20 points per place, refunded if not found; text is returned in English.
- 구글 지도 장소 상세·별점 분포·대표 리뷰(최대 10건) 조회 접수 메서드 `createGoogleMapsPlaceJob` 과 결과 타입 `GoogleMapsPlace` 를 추가했습니다. 건당 20포인트, 장소를 찾지 못하면 환불됩니다.

# 4.2.1

- `youtubeSubtitle()` fails with guidance to use an original-language track when an auto-translated caption (`translated: true`) is refused; such calls are not charged. Examples now pick a manual or original-language track. YouTube requests interrupted by a server restart are retried automatically.
- 자동 번역 자막(`translated: true`)을 받지 못하면 원어 자막을 쓰라는 안내와 함께 실패로 응답합니다(과금 없음). 예제는 수동·원어 자막을 고르도록 바꿨습니다. 서버 재시작으로 끊긴 유튜브 요청은 서버가 자동으로 다시 시도합니다.

# 4.2.0

- Add `amazonProduct`, `xProfile` and `xPost`, and collection jobs `createInstagramPostsJob`, `createInstagramCommentsJob`, `createTiktokSearchJob`, `createTiktokVideoJob`, `createTiktokCommentsJob`, `createAmazonReviewsJob` with `getScrapeJob` and `waitForScrapeJob`, all with typed results.
- Collection jobs reserve `maxResults` × unit price and charge only the results actually returned; failures are fully refunded and results are kept for 72 hours.
- 아마존 상품, X 프로필·게시물 조회와 인스타그램 게시물 목록·댓글, 틱톡 키워드 검색·영상·댓글, 아마존 리뷰 수집 작업 메서드, 작업 조회·대기 메서드와 결과 타입을 추가했습니다.
- 수집 작업은 `maxResults` × 단가를 예약하고 실제 결과 건수만 차감합니다. 실패는 전액 환불, 결과는 72시간 보관합니다.

# 4.1.0

- Add YouTube methods: `youtubeSearch`, `youtubeChannel`, `youtubePlaylist`, `youtubeHashtag`, `youtubeFormats`, `youtubeComments`, `downloadYoutubeVideo` and `downloadYoutubeAudio`. Downloads return a download link valid for 1 hour and are billed as a base fee plus 2 points per 10MB.
- 유튜브 검색·채널·재생목록·해시태그·다운로드 화질·댓글 조회와 영상(MP4)·오디오(MP3·M4A·Opus) 다운로드 메서드를 추가했습니다. 다운로드는 1시간 유효한 링크를 돌려주며 기본요금에 파일 10MB당 2포인트가 더해집니다.
- Add `googleNewsSearch`, `googleShoppingSearch`, `googleMapsSearch`, `googleRankCheck`, `instagramProfile`, `instagramPost` and `tiktokProfile` with typed results. Failed calls are not charged.
- `googleRankCheck` returns `complete`, `checked_pages` and `unchecked_ranks`; when some rank ranges could not be checked, only the checked share is charged.
- `googleSearch` returns up to 10 results per page; `googleImageSearch` pages are 1-5 (20 per page). Search timeouts are 50 seconds.
- 구글 뉴스·쇼핑·지도 장소 검색, 검색 순위 확인(1~100위), 인스타그램 프로필·게시물/릴스, 틱톡 프로필 메서드와 결과 타입을 추가했습니다. 실패한 호출은 과금되지 않습니다.
- `googleSearch` 는 페이지당 최대 10건, `googleImageSearch` 의 page 는 1~5(페이지당 20건)입니다.

# 4.0.1 — 2026-10-06

- 이미지 생성·편집에 `quality` 옵션을 추가했습니다: `basic`(기본) 40P · `advanced` 350P · `premium` 1,400P(장당 고정가, 크기 무관).
- 같은 요청도 매번 새로 생성·과금하므로 이미지 `idempotencyKey` 는 더 이상 보내지 않습니다(호환을 위해 받기만 하며 폐기 예정입니다).
- Add the image `quality` option: `basic` (default) 40 points, `advanced` 350 points, `premium` 1,400 points per image regardless of size.
- Image `idempotencyKey` is deprecated and no longer sent; every image request is generated and charged as a new request.

# 4.0.0

- Breaking migration: `createTtsJob` now defaults to Gemini `Kore`; retired APICK voices and fallback options are rejected. Use engine-specific voice catalogs instead of legacy `TTS_VOICE_IDS`.
- Add ChatGPT TTS submission, voice and option queries, shared expressive options and multi-speaker types. Preserve MP3/ASS and billing responses. Normalized/raw string limits are 2,000/8,000 characters.
- 기본 접수는 Gemini로 전환됐습니다. 기존 APICK 목소리·자동 전환은 종료됐으며, 품질·재개·후보 음원 경로는 409를 반환합니다. ChatGPT와 공통 확장 옵션을 추가했습니다.

# 3.11.0

- TTS voice metadata includes documented preset age evidence; case aliases remain supported without duplicate catalog entries. Reservation reductions are included in `billing.released`.
- 목소리 목록에 공식 설정 연령 근거를 추가하고 대소문자 별칭 호환을 유지합니다. 예약 감액은 `billing.released`에 누적됩니다.

- TTS: Gemini direct synthesis, queue fallback, default-on paid normalization, unified MP3/ASS and billing.
- TTS: Gemini 직접 합성, 대기 상태별 전환, 기본 on 유료 정규화, 공통 MP3·ASS와 정산 내역.
- 이미지 생성·편집: 사용량 미확정 시 202와 작업 ID를 반환하는 정산 보류 응답 타입을 추가했습니다.
- Image generation/editing: added the HTTP 202 settlement-pending response type for unconfirmed usage.

# 3.10.0 — 2026-10-04

서브에이전트 전용 REST 메서드와 타입을 추가했습니다. 설치형 스킬의 사용량 과금 정보를 제공합니다.

Adds the Subagent integration and usage-based installed-agent contract. Existing API contracts remain supported.

# Changelog

## 3.9.0 — 2026-10-04

- `getSkillPerformance()`와 공개 성능표 타입을 추가했습니다. 시험 방식·표본 수·평가일·성공률 구간·미검증 상태를 확인할 수 있습니다.
- Add `getSkillPerformance()` and report types for methods, sample sizes, evaluation dates, success-rate intervals and untested states.

## 3.8.1 — 2026-10-03

- 상품별 조회 안내와 공통 인증 가이드 링크를 보강했습니다. API 계약 변경은 없습니다.
- Document product-specific data guides and shared authentication; API contracts are unchanged.

## 3.8.0 — 2026-10-03

- 스킬 결과 파일 인증 다운로드와 예상 가격·시간·도구 호출 수 타입 추가.
- Add authenticated Skill artifact downloads and execution estimate types.

## 3.7.0 — 2026-10-02

- `searchSkills()` 에 `sort` 를 추가했습니다: `recommended`(추천)·`popular`(인기)·`used`(많이 사용)·`likes`(좋아요순)·`rating`(평점순)·`new`(최신)·`mine`(내 계정이 많이 실행한 Skill)·`liked`(내 계정이 좋아요한 Skill). 생략하면 예전처럼 등록 순서입니다. 지원하지 않는 값은 요청 전에 `RangeError` 가 발생합니다. `SKILL_SORTS` 상수와 `SkillSort` 타입을 공개했습니다.
- Add `sort` to `searchSkills()`: `recommended`, `popular`, `used`, `likes`, `rating`, `new`, `mine` and `liked` (the last two are scoped to the API key's account). Omitting it keeps registration order. Unsupported values throw a `RangeError` before the request is sent. Export `SKILL_SORTS` and the `SkillSort` type.
- 검색·상세 응답 타입(`SkillSummary`·`SkillDetail`)에 `usage_label`(사용 건수 구간: `1,000회 미만`, `1,000+`, `1만+` …)·`like_count`·`review_count`·`rating_average` 를 추가했습니다. 검색어는 Skill 의 이름·요약·설명과 판매자 이름에서 찾습니다.
- Add `usage_label` (a usage tier, not an exact count), `like_count`, `review_count` and `rating_average` to the search and detail response types (`SkillSummary`, `SkillDetail`). The search query now matches a Skill's name, summary, description and seller name.
- 기존 메서드와 요청·응답 형식은 그대로입니다. / Existing methods and request/response formats are unchanged.

## 3.6.2 — 2026-10-02

- `TTS_VOICE_IDS`를 현재 지원하는 14개로 갱신했습니다. 제공이 종료된 `v2_ann_f_30s_01`, `v2_f_teen_01`을 상수·타입·문서에서 제거했으며, 이 값을 `voiceId`로 넘기면 요청 전에 `RangeError`가 발생합니다.
- Update `TTS_VOICE_IDS` to the 14 currently supported voices. The retired `v2_ann_f_30s_01` and `v2_f_teen_01` are removed from the constant, types and docs; passing them as `voiceId` now throws a `RangeError` before the request is sent.
- TTS 요금이 100자당 10포인트에서 "100자까지 30포인트, 이후 100자당 10포인트"로 바뀌었습니다(100자 30P, 101자 40P, 800자 100P). 한국어 읽기 자동 변환이 이 요금에 포함되며, 과금 기준은 계속 보낸 원문의 글자 수입니다.
- TTS pricing changed from 10 points per 100 characters to 30 points for up to 100 characters plus 10 points for each additional 100 characters (100 chars 30P, 101 chars 40P, 800 chars 100P). Automatic Korean reading conversion is included, and billing is still based on the character count of the text you send.
- 모든 TTS 요청에 한국어 읽기 전처리가 자동 적용되어 추가 옵션이나 별도 Skill 호출이 필요하지 않음을 README와 한국어·영어 가이드에 명시했습니다. 원문 기준 요금과 ASS 자막 표기는 유지되며, 정규화에 실패하면 원문으로 합성합니다. 공개 메서드와 요청·응답 형식은 변경하지 않았습니다.
- Clarify in the README and Korean/English guides that every TTS request automatically applies Korean reading normalization, with no extra option or separate Skill call. Billing and ASS subtitle spelling remain based on the original text; failed normalization falls back to synthesis from that text. No public method or request/response format changes.

## 3.6.1 — 2026-10-02

- `createTtsJob()`으로 접수한 문장의 숫자·단위·기호·영문 약어를 문맥에 맞는 한글 읽기로 자동 변환해 합성한다는 안내를 README와 한국어·영어 가이드에 추가했습니다. 과금 글자 수와 요금은 보낸 원문 기준이고 요청·응답 형식은 그대로이며, ASS 자막은 보낸 원문 표기로 제공됩니다. 문서만 바뀌었습니다.
- Document in the README and Korean/English guides that text passed to `createTtsJob()` has its numbers, units, symbols and English abbreviations automatically converted into context-appropriate Korean readings before synthesis. Billing is based on the text you send, request and response formats are unchanged, and ASS subtitles keep the text as you sent it. Documentation only.

## 3.6.0 — 2026-10-02

- Skills 메서드 8종을 추가했습니다: `searchSkills()`, `getSkill()`, `quoteSkill()`, `runSkill()`, `getSkillRun()`, `getSkillRunResult()`, `cancelSkillRun()`, `skillUsage()`. 요청·응답이 JSON 이며 응답은 봉투 없이 `data` 에 담깁니다.
- Add eight Skills methods to search, inspect, quote, run, read, fetch the result of, cancel and list Skill runs. Requests and responses are JSON; responses are returned as-is in `data`.
- `runSkill()` 은 `idempotencyKey` 가 필수이며 `Idempotency-Key` 헤더로 보냅니다. 결과가 약속한 형식으로 반환된 실행만 차감됩니다.
- 생성형 AI 를 쓰는 Skill 은 실행마다 실제 사용량만큼 금액이 달라집니다. `quoteSkill()` 이 예상 금액(`estimated_points`)과 최대 금액(`max_points`)을 돌려주며, `maxCostPoints` 에는 `max_points` 를 넘기세요.
- For Skills that use generative AI the charge varies per run with actual usage. `quoteSkill()` returns `estimated_points` and `max_points`; pass `max_points` as `maxCostPoints`.
- `runSkill()` requires `idempotencyKey`, sent as the `Idempotency-Key` header. Only runs that return a result in the promised format are charged.
- `ApickApiError` 에 선택적 `details` 를 추가했습니다. Skills 오류 코드는 `serviceCode` 로 전달됩니다. `SKILL_CATEGORIES` 상수와 Skills 타입(`SkillSummary`, `SkillDetail`, `SkillQuote`, `SkillRun` 등)을 공개했습니다.
- Add optional `details` to `ApickApiError`; Skills error codes are surfaced through `serviceCode`. Export `SKILL_CATEGORIES` and the Skills types.

## 3.5.0 — 2026-09-30

- 간편인증 조회 상품 2종을 추가했습니다. `requestCashReceiptDeduction()`/`getCashReceiptDeduction()`은 현금영수증 소득공제 내역을 `incomeYears`(1~3)로, `requestTaxReturnHistory()`/`getTaxReturnHistory()`는 국세 신고내역을 `years`(1~10)로 조회합니다.
- Add two simple-auth data products: cash receipt income deductions (`incomeYears` 1-3) and national tax return history (`years` 1-10), each with a `request*()`/`get*()` pair and result payload types.
- 유튜브 공개 영상 API 4종을 추가했습니다: `youtubeMetadata()`, `youtubeThumbnail()`(JPG), `youtubeSubtitleList()`, `youtubeSubtitle()`(VTT·SRT·TXT).
- Add four public YouTube video methods: metadata, thumbnail (JPG), subtitle language list, and subtitle download (VTT/SRT/TXT).

## 3.4.1 — 2026-09-28

- README와 한국어·영어 가이드의 간편인증 5종 예제에 모든 진행 상태와 `resultAvailable` 종료 기준을 적용했습니다. 전체·부분 성공, 인증 거부·만료·실패와 `RESULT_EXPIRED`를 구분합니다.
- Align all five simple-auth polling examples in the README and Korean/English guides with every progress state and the `resultAvailable` completion criterion. Distinguish full/partial success, rejected/expired authentication, failure, and `RESULT_EXPIRED`.
- 순차 폴링 간격을 5→10→20→30초로 늘린 뒤 30초를 유지하며, 인증·전체 대기시간 제한과 자동 재접수 방지를 안내합니다. 문서 코드를 직접 실행하는 회귀 테스트를 추가했습니다.
- Document sequential polling at 5→10→20→30 seconds, capped at 30 seconds, with authentication/overall waiting limits and no automatic resubmission. Add regression tests that execute the documentation examples.

## 3.4.0 — 2026-09-27

- 간편인증 기반 조회 상품 5종(재직·보험료 확인, 금융소득 조회, 국민연금 가입내역, 운전면허 조회, 국가 건강검진 결과)을 추가했습니다. 각 상품은 `request*()`로 본인 간편인증을 접수하고 `get*()`로 상태·결과를 폴링합니다.
- Add five simple-auth-based data lookup products (employment/insurance premium check, financial income, National Pension join history, driver's license, national health checkup). Each product accepts a `request*()` call for identity verification and polls status/result with `get*()`.
- `AUTH_PROVIDERS`(13종 간편인증 수단)와 `AuthProvider`, `DataRequestAcceptedData`, `DataRequestResult<T>` 타입, 상품별 결과 타입(`EmploymentResultPayload` 등)을 공개했습니다.
- Export `AUTH_PROVIDERS` (13 supported simple-auth providers), the `AuthProvider` type, `DataRequestAcceptedData`/`DataRequestResult<T>` envelopes, and per-product result payload types (e.g. `EmploymentResultPayload`).
- 재조회 만료(`RESULT_EXPIRED`)·인증 만료·거절·수집 실패는 `data.errorCode`로 구분됩니다.
- `RESULT_EXPIRED`, `AUTH_EXPIRED`, `AUTH_REJECTED`, and `COLLECT_FAILED` are surfaced through `data.errorCode`.

## 3.3.0 — 2026-09-21

- 모든 REST 요청의 인증 헤더를 `CL_AUTH_KEY` 에서 표준 `Authorization: Bearer <API 키>` 로 전환했습니다. 서버가 전환 기간 동안 두 헤더를 모두 받으므로 기존 호출도 계속 동작합니다.
- Send REST requests with the standard `Authorization: Bearer <API key>` header instead of `CL_AUTH_KEY`. Both headers are accepted during the migration window.
- Mask bearer tokens in error output alongside the legacy header.
- Synchronize all 16 current TTS voice IDs and masking type 4 with the public REST contract.

- Send all REST request bodies as multipart/form-data, including flattened nested arrays and objects. Keep existing method signatures and JSON/file responses.
- REST 요청을 multipart/form-data로 통일하고 중첩 입력·파일·불리언의 호환 테스트를 추가했습니다. 기존 메서드와 응답 타입은 유지합니다.
- Document OpenAPI/Postman downloads and compatibility with older JSON callers.

## 3.2.0 — 2026-09-14

- Seedance 참조 영상 작업에 `referenceAudios`(MP3·WAV) 입력을 추가했습니다.
- Add video generation version selection documentation and compatibility tests.
- 영상 생성 버전 선택, 버전별 옵션·요금 안내와 호환 검증을 추가했습니다.
- Add createVideoJob, getVideoJob, downloadVideoResult and public TypeScript types.
- Document and verify Seedance 2.0 Fast and Mini tier pass-through.

## 3.1.0 - 2026-09-08

- TTS 발화별 검수 이력, 후보 WAV 조회, 멱등 키를 사용하는 같은 작업 재개 메서드를 추가했습니다.
- Added TTS quality history, candidate WAV downloads, and idempotent job recovery methods.

## 3.0.0 - 2026-09-05

- 이미지 프롬프트 허용 길이를 최대 28,000자로 확대했습니다.
- 작업 접수 시 전체 포인트를 먼저 차감하고 실패한 이미지의 포인트를 즉시 환급하는 계약을 반영했습니다.
- 접수된 이미지 작업은 취소할 수 없도록 `cancelImageJob` 메서드와 `cancelled` 상태를 제거했습니다.

## 2.4.0 - 2026-09-05

- 이미지 장수 옵션을 의미가 분명한 `imageCount`로 바꾸고 압축 조정 옵션을 제거했습니다.
- 이미지 크기를 5개 표준 크기 중에서만 선택하도록 타입과 런타임 검증을 강화했습니다.
- 생성 요청에 선택적 `referenceImage`를 더해 참고 이미지와 텍스트를 함께 사용할 수 있습니다.

## 2.3.1 - 2026-09-05

- 이미지 편집 입력에서 마스크 파일을 제거하고 원본 이미지와 프롬프트만 받도록 계약을 단순화했습니다.

## 2.3.0 - 2026-09-05

- 이미지 생성·편집과 최대 50장 비동기 작업 메서드 8종을 추가했습니다.
- 이미지당 25포인트, 성공분 과금, 멱등 키, 24시간 결과 보관 계약을 문서화했습니다.

## 2.2.0 - 2026-09-03

- `maskResidenceCard()`의 개인정보 마스킹 대상을 외국인등록증·영주증·외국국적동포 국내거소신고증으로 확대했습니다.
- 요청·응답 형식과 `document_type: residence_card` 계약은 유지합니다.
- 진위확인 API의 지원 범위는 기존 외국인등록증으로 유지됩니다.

## 2.1.0 - 2026-09-01

- `downloadTtsSubtitles(jobId)`로 발화 타이밍 ASS 자막을 별도 1회 다운로드할 수 있습니다.
- TTS 상태 타입에 `subtitles_available`을 추가했습니다.
- 허용 IP 공란, 단일 IPv4·CIDR 등록, 즉시 반영 규칙을 한영 문서에 추가했습니다.

## 2.0.1 - 2026-08-31

- TTS 작업 취소 범위를 `waiting`과 `processing` 상태로 확장했습니다.
- 실행 중 취소도 접수 시 과금된 금액을 환불하지 않는 계약을 한영 문서에 반영했습니다.
- 17개 TTS `voice_id`의 사용자 표시 이름을 공개 문서에 추가했습니다.

## 2.0.0 - 2026-08-30

- 종료된 동기 `textToSpeech()` 계약을 제거했습니다.
- `createTtsJob()`, `getTtsJob()`, `cancelTtsJob()`, `downloadTtsResult()`로 비동기 한국어 TTS Jobs 계약을 제공합니다.
- 지원 목소리, 최대 800자, 상태 조회, 대기 중 취소, 결과 MP3(`audio/mpeg`) 1회 다운로드를 문서화했습니다.
- 정식 게시 전 지원 목소리를 17개 중립 내레이션 음성으로 확장하고 `TTS_VOICE_IDS`를 추가했습니다.

## 1.1.1 - 2026-08-30

- 공개된 25개 API 계약에 종료 대상 이미지 생성 기능이 포함되지 않았음을 재검증했습니다.
- 기능 및 메서드 호환성 변경 없이 릴리스 메타데이터를 갱신했습니다.

## 1.1.0 - 2026-08-29

- 주민등록번호, 외국인등록증, 여권, 주민등록증, 운전면허증 마스킹 메서드 5종을 추가했습니다.
- 신분증 처리 오류 코드를 `ApickApiError.serviceCode`로 제공합니다.

## 1.0.0

- Initial public release.
- Added 20 focused APICK service methods.
- Added JSON, multipart image upload, and binary file response support.
- Added ESM, CommonJS, and TypeScript declarations.

## 6.31.1 (2026-12-14)

- README 에 안내 이미지 4종(대표·가입 4단계·무료 체험·전체 API 분야)과 무료 가입·충전 안내를 추가했습니다. / Added four guide images and a start-free section to the README.
- 기능 동작은 바뀌지 않았습니다. / No functional changes.

## 6.31.2 (2026-12-14)

- 상품별 사용법 문서에 법원경매 분석·유튜브 계정·커머스 감시·URL 도구 등 신규 상품 문서를 추가하고 목록을 갱신했습니다. / Added per-product guides for the new products and refreshed the index.
- 기능 동작은 바뀌지 않았습니다. / No functional changes.

## 6.32.0 (2026-12-14)

- 등기 검색에 쪽 번호를 추가했습니다. `registryRealestateSearch(query, { page })`, `registryCorporateSearch({ corpRegNo | bizNo, page })` 로 10건씩 나눠 받고(1~50, 쪽마다 40P), 응답의 `has_next` 로 다음 쪽을 확인합니다. `page` 를 생략하면 이전과 같습니다.
- Added `page` to the registry searches: `registryRealestateSearch(query, { page })` and `registryCorporateSearch({ corpRegNo | bizNo, page })` return 10 results per page (1~50, 40P per page); check `has_next` for another page. Without `page` behavior is unchanged.
