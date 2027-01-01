'use strict';

const DEFAULT_BASE_URL = 'https://apick.app';
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_OCR_BYTES = 50 * 1024 * 1024;
const MAX_IMAGE_AI_BYTES = 50 * 1024 * 1024;
const IMAGE_AI_SIZES = Object.freeze(['1024x1024', '1536x1024', '1024x1536', '1152x864', '864x1152']);
const IMAGE_AI_SIZE_SET = new Set(IMAGE_AI_SIZES);
// 품질별 장당 고정가: basic 40P(기본) · advanced 350P · premium 1,400P
const IMAGE_AI_QUALITIES = Object.freeze(['basic', 'advanced', 'premium']);
const TTS_VOICE_IDS = Object.freeze([
	'v2_ann_m_30s_01', 'v2_ann_m_30s_02', 'v2_ann_m_30s_04', 'v2_ann_m_30s_05', 'v2_ann_f_30s_02', 'v2_ann_f_30s_03', 'v2_ann_f_30s_04', 'v2_ann_f_30s_05', 'v2_m_teen_01', 'v2_m_young_01', 'v2_m_mid_01', 'v2_m_senior_01', 'v2_f_young_01', 'v2_f_senior_01'
]);
const TTS_VOICE_ID_SET = new Set(TTS_VOICE_IDS);
const AUTH_PROVIDERS = Object.freeze([
	'kakao', 'naver', 'toss', 'pass', 'samsung', 'kb', 'shinhan', 'hana', 'woori', 'ibk', 'nh', 'kakaobank', 'banksalad'
]);
const AUTH_PROVIDER_SET = new Set(AUTH_PROVIDERS);
// 민원서류 통합 조회에서 고를 수 있는 상품 키. 서버 공개 목록과 같다.
const GOV24_BUNDLE_PRODUCTS = Object.freeze([
	'resident_registration', 'resident_registration_cho', 'driving_license', 'health_checkup',
	'police_penalty', 'parking_fine_target', 'mortgage_loan', 'housing_refund_balance',
	'housing_pension_balance', 'housing_loan_stage', 'mortgage_application', 'confirm_verify', 'power_bill',
	'military_service_cert', 'vehicle_register_doc', 'driver_career_cert', 'local_tax_clearance_cert'
]);
const GOV24_BUNDLE_PRODUCT_SET = new Set(GOV24_BUNDLE_PRODUCTS);
// 국민연금 통합 조회에 담긴 상품 키. 한 번의 인증으로 세 조회를 모두 받는다.
const NPS_BUNDLE_PRODUCTS = Object.freeze(['nps_join_history', 'nps_deduction_cert', 'nps_career_history']);
// 개인 국세 통합 조회에서 고를 수 있는 상품 키. 사업자 조회는 hometaxBizBundle 로 나눈다.
const HOMETAX_BUNDLE_PRODUCTS = Object.freeze([
	'personal_income', 'cash_receipt_deduction', 'income_by_payer', 'income_data_check',
	'tax_return_history', 'tax_payment_history',
	'income_amount_cert', 'pension_credit_cert', 'fact_cert'
]);
const HOMETAX_BUNDLE_PRODUCT_SET = new Set(HOMETAX_BUNDLE_PRODUCTS);
// 사업자 국세 통합 조회에서 고를 수 있는 상품 키. 대표자 바인딩 점검을 받는다.
const HOMETAX_BIZ_BUNDLE_PRODUCTS = Object.freeze([
	'business_sales', 'business_purchase',
	'business_registration_cert', 'vat_tax_base_cert', 'financial_statement_cert',
	'closure_cert', 'tax_clearance_cert',
	'etax_sales_list', 'etax_purchase_list', 'etax_sales_summary', 'etax_purchase_summary',
	'etax_stats', 'etax_client_list', 'etax_item_list', 'etax_status'
]);
const HOMETAX_BIZ_BUNDLE_PRODUCT_SET = new Set(HOMETAX_BIZ_BUNDLE_PRODUCTS);
// 경찰청 교통민원 통합조회에서 고를 수 있는 상품 키. 승인 한 번으로 본인 명의 화면을 고른 만큼 읽는다(상품당 60P).
const EFINE_BUNDLE_PRODUCTS = Object.freeze([
	'efine_license_info', 'efine_penalty_points', 'efine_license_suspension', 'efine_license_incapacity',
	'efine_international_license', 'efine_muin_list', 'efine_fine_unpaid', 'efine_fine_paid',
	'efine_penalty_unpaid', 'efine_penalty_paid', 'efine_violation_check', 'efine_accident_confirm'
]);
const EFINE_BUNDLE_PRODUCT_SET = new Set(EFINE_BUNDLE_PRODUCTS);

const VIDEO_MODELS = Object.freeze(['seedance', 'veo', 'kling', 'gemini', 'wan', 'minimax', 'grok', 'vidu', 'magi', 'happywan', 'happyhorse']);

const SERVICE_DEFINITIONS = Object.freeze({
	businessDetails: { endpoint: '/rest/biz_detail', timeoutMs: 50_000, output: 'json' },
	ventureBusiness: { endpoint: '/rest/venture_biz_info', timeoutMs: 50_000, output: 'json' },
	ecommerceRegistration: { endpoint: '/rest/ecommerce_registration', timeoutMs: 25_000, output: 'json' },
	trackParcel: { endpoint: '/rest/parcel_tracking', timeoutMs: 30_000, output: 'json' },
	trackParcelAuto: { endpoint: '/rest/parcel_tracking_auto', timeoutMs: 30_000, output: 'json' },
	validateEmail: { endpoint: '/rest/check_email_valid', timeoutMs: 20_000, output: 'json' },
	validatePhone: { endpoint: '/rest/check_phone_valid', timeoutMs: 20_000, output: 'json' },
	holidays: { endpoint: '/rest/holiday_info', timeoutMs: 35_000, output: 'json' },
	searchAddress: { endpoint: '/rest/search_juso', timeoutMs: 20_000, output: 'json' },
	vehicleModelInfo: { endpoint: '/rest/vehicle_model_info', timeoutMs: 20_000, output: 'json' },
	vehicleCatalog: { endpoint: '/rest/vehicle_catalog', timeoutMs: 20_000, output: 'json' },
	ocr: { endpoint: '/rest/ocr', timeoutMs: 35_000, output: 'json' },
	readBusinessDocument: { endpoint: '/rest/business_doc_ocr', timeoutMs: 40_000, output: 'json' },
	faceSimilarity: { endpoint: '/rest/face_similarity', timeoutMs: 65_000, output: 'json' },
	maskResidentNumber: { endpoint: '/rest/hide_rrn', timeoutMs: 35_000, output: 'binary', filename: 'masked.png' },
	maskResidenceCard: { endpoint: '/rest/identity_document_residence_card', timeoutMs: 35_000, output: 'json' },
	maskPassport: { endpoint: '/rest/identity_document_passport', timeoutMs: 35_000, output: 'json' },
	maskIdCard: { endpoint: '/rest/identity_document_id_card', timeoutMs: 35_000, output: 'json' },
	maskDriverLicense: { endpoint: '/rest/identity_document_driver_license', timeoutMs: 35_000, output: 'json' },
	dnsLookup: { endpoint: '/rest/nslookup', timeoutMs: 16_000, output: 'json' },
	geolocate: { endpoint: '/rest/location', timeoutMs: 35_000, output: 'json' },
	whois: { endpoint: '/rest/whois', timeoutMs: 35_000, output: 'json' },
	googleSearch: { endpoint: '/rest/google_search', timeoutMs: 50_000, output: 'json' },
	googleImageSearch: { endpoint: '/rest/google_image_search', timeoutMs: 50_000, output: 'json' },
	googleNewsSearch: { endpoint: '/rest/google_news_search', timeoutMs: 50_000, output: 'json' },
	googleShoppingSearch: { endpoint: '/rest/google_shopping_search', timeoutMs: 50_000, output: 'json' },
	googleMapsSearch: { endpoint: '/rest/google_maps_search', timeoutMs: 100_000, output: 'json' },
	googleRankCheck: { endpoint: '/rest/google_rank_check', timeoutMs: 50_000, output: 'json' },
	instagramProfile: { endpoint: '/rest/instagram_profile', timeoutMs: 110_000, output: 'json' },
	instagramPost: { endpoint: '/rest/instagram_post', timeoutMs: 110_000, output: 'json' },
	tiktokProfile: { endpoint: '/rest/tiktok_profile', timeoutMs: 110_000, output: 'json' },
	amazonProduct: { endpoint: '/rest/amazon_product', timeoutMs: 110_000, output: 'json' },
	xProfile: { endpoint: '/rest/x_profile', timeoutMs: 110_000, output: 'json' },
	xPost: { endpoint: '/rest/x_post', timeoutMs: 110_000, output: 'json' },
	coupangProduct: { endpoint: '/rest/coupang_product', timeoutMs: 110_000, output: 'json' },
	naverShoppingProduct: { endpoint: '/rest/naver_shopping_product', timeoutMs: 110_000, output: 'json' },
	linkedinProfile: { endpoint: '/rest/linkedin_profile', timeoutMs: 110_000, output: 'json' },
	linkedinCompany: { endpoint: '/rest/linkedin_company', timeoutMs: 110_000, output: 'json' },
	linkedinJob: { endpoint: '/rest/linkedin_job', timeoutMs: 110_000, output: 'json' },
	courtAuction: { endpoint: '/rest/court_auction', timeoutMs: 45_000, output: 'json' },
	courtAuctionSearch: { endpoint: '/rest/court_auction_search', timeoutMs: 20_000, output: 'json' },
	courtAuctionChanges: { endpoint: '/rest/court_auction_changes', timeoutMs: 20_000, output: 'json' },
	courtAuctionPhotos: { endpoint: '/rest/court_auction_photos', timeoutMs: 30_000, output: 'json' },
	courtAuctionDocs: { endpoint: '/rest/court_auction_docs', timeoutMs: 30_000, output: 'json' },
	courtAuctionDocsStatus: { endpoint: '/rest/court_auction_docs/status', timeoutMs: 20_000, output: 'json' },
	courtAuctionAppraisal: { endpoint: '/rest/court_auction_appraisal', timeoutMs: 30_000, output: 'json' },
	courtAuctionAppraisalStatus: { endpoint: '/rest/court_auction_appraisal/status', timeoutMs: 20_000, output: 'json' },
	courtAuctionJob: { endpoint: '/rest/court_auction_jobs', method: 'GET', timeoutMs: 20_000, output: 'json' },
	courtAuctionJobFile: { endpoint: '/rest/court_auction_jobs', method: 'GET', timeoutMs: 120_000, output: 'binary', filename: 'court_auction_file' },
	bidNotice: { endpoint: '/rest/bid_notice', timeoutMs: 45_000, output: 'json' },
	bidAward: { endpoint: '/rest/bid_award', timeoutMs: 45_000, output: 'json' },
	dartDisclosure: { endpoint: '/rest/dart_disclosure', timeoutMs: 30_000, output: 'json' },
	dartCompany: { endpoint: '/rest/dart_company', timeoutMs: 30_000, output: 'json' },
	dartFinancials: { endpoint: '/rest/dart_financials', timeoutMs: 30_000, output: 'json' },
	rtmsTrade: { endpoint: '/rest/rtms_trade', timeoutMs: 45_000, output: 'json' },
	rtmsRent: { endpoint: '/rest/rtms_rent', timeoutMs: 45_000, output: 'json' },
	registryDocVerify: { endpoint: '/rest/registry_doc_verify', timeoutMs: 30_000, output: 'json' },
	registryPdfParse: { endpoint: '/rest/registry_pdf_parse', timeoutMs: 65_000, output: 'json' },
	corpFinance: { endpoint: '/rest/corp_finance', timeoutMs: 35_000, output: 'json' },
	buildingRegister: { endpoint: '/rest/bldrgst', timeoutMs: 35_000, output: 'json' },
	appReviews: { endpoint: '/rest/app_reviews', timeoutMs: 35_000, output: 'json' },
	vehicleEmission: { endpoint: '/rest/vehicle_emission', timeoutMs: 25_000, output: 'json' },
	exchangeRate: { endpoint: '/rest/exchange_rate', timeoutMs: 25_000, output: 'json' },
	vehicleRecall: { endpoint: '/rest/vehicle_recall', timeoutMs: 45_000, output: 'json' },
	hipassUnpaid: { endpoint: '/rest/hipass_unpaid', timeoutMs: 30_000, output: 'json' },
	// 예/아니오 판정과 묶음. 판정하지 못하면 과금되지 않는다.
	buildingUseCheck: { endpoint: '/rest/building_use_check', timeoutMs: 40_000, output: 'json' },
	registryOwnerMatch: { endpoint: '/rest/registry_owner_match', timeoutMs: 30_000, output: 'json' },
	registrySecuredRights: { endpoint: '/rest/registry_secured_rights', timeoutMs: 30_000, output: 'json' },
	registryRestrictions: { endpoint: '/rest/registry_restrictions', timeoutMs: 30_000, output: 'json' },
	jeonseRegistryCheck: { endpoint: '/rest/pkg_jeonse_registry_check', timeoutMs: 45_000, output: 'json' },
	debarredCheck: { endpoint: '/rest/debarred_check', timeoutMs: 30_000, output: 'json' },
	vehicleFloodCheck: { endpoint: '/rest/vehicle_flood_check', timeoutMs: 45_000, output: 'json' },
	vehicleRecallCheck: { endpoint: '/rest/vehicle_recall_check', timeoutMs: 60_000, output: 'json' },
	usedCarCheck: { endpoint: '/rest/pkg_used_car_check', timeoutMs: 60_000, output: 'json' },
	registryTrustCheck: { endpoint: '/rest/registry_trust_check', timeoutMs: 30_000, output: 'json' },
	registrySharedOwnership: { endpoint: '/rest/registry_shared_ownership', timeoutMs: 30_000, output: 'json' },
	buildingAgeCheck: { endpoint: '/rest/building_age_check', timeoutMs: 40_000, output: 'json' },
	bizActiveCheck: { endpoint: '/rest/biz_active_check', timeoutMs: 40_000, output: 'json' },
	bizCeoMatch: { endpoint: '/rest/biz_ceo_match', timeoutMs: 40_000, output: 'json' },
	partnerOnboardingCheck: { endpoint: '/rest/pkg_partner_onboarding', timeoutMs: 45_000, output: 'json' },
	saleRegistryCheck: { endpoint: '/rest/pkg_sale_registry_check', timeoutMs: 45_000, output: 'json' },
	vehicleTaxCalc: { endpoint: '/rest/vehicle_tax_calc', timeoutMs: 15_000, output: 'json' },
	// 공간정보는 배열·GeoJSON 객체를 그대로 보내도록 JSON 본문을 쓴다.
	geoStandardize: { endpoint: '/rest/geo_standardize', timeoutMs: 30_000, output: 'json', json: true },
	geoBatchGeocode: { endpoint: '/rest/geo_batch_geocode', timeoutMs: 35_000, output: 'json', json: true },
	geoReverse: { endpoint: '/rest/geo_reverse', timeoutMs: 25_000, output: 'json', json: true },
	geoAddressSearch: { endpoint: '/rest/geo_address_search', timeoutMs: 30_000, output: 'json', json: true },
	geoPlaceSearch: { endpoint: '/rest/geo_place_search', timeoutMs: 30_000, output: 'json', json: true },
	geoAdminCode: { endpoint: '/rest/geo_admin_code', timeoutMs: 25_000, output: 'json', json: true },
	geoCompareAddress: { endpoint: '/rest/geo_compare_address', timeoutMs: 35_000, output: 'json', json: true },
	geoMeasure: { endpoint: '/rest/geo_measure', timeoutMs: 25_000, output: 'json', json: true },
	geoGeojsonAnalyze: { endpoint: '/rest/geo_geojson_analyze', timeoutMs: 25_000, output: 'json', json: true },
	geoAddressQuality: { endpoint: '/rest/geo_address_quality', timeoutMs: 35_000, output: 'json', json: true },
	geoAddressAutocomplete: { endpoint: '/rest/geo_address_autocomplete', timeoutMs: 25_000, output: 'json', json: true },
	geoDistrictBoundary: { endpoint: '/rest/geo_district_boundary', timeoutMs: 35_000, output: 'json', json: true },
	geoNeighborhood: { endpoint: '/rest/geo_neighborhood', timeoutMs: 35_000, output: 'json', json: true },
	registryRealestateSearch: { endpoint: '/rest/registry_realestate_search', timeoutMs: 125_000, output: 'json' },
	registryCorporateSearch: { endpoint: '/rest/registry_corporate_search', timeoutMs: 125_000, output: 'json' },
	createRegistryRealestateJob: { endpoint: '/rest/registry_realestate_jobs', timeoutMs: 200_000, output: 'binary', filename: 'registry.pdf' },
	createRegistryCorporateJob: { endpoint: '/rest/registry_corporate_jobs', timeoutMs: 200_000, output: 'binary', filename: 'registry.pdf' },
	screenshot: { endpoint: '/rest/url_screenshot', timeoutMs: 75_000, output: 'binary', filename: 'screenshot.jpeg' },
	youtubeMetadata: { endpoint: '/rest/youtube_metadata', timeoutMs: 60_000, output: 'json' },
	youtubeThumbnail: { endpoint: '/rest/youtube_thumbnail', timeoutMs: 60_000, output: 'binary', filename: 'thumbnail.jpg' },
	youtubeSubtitleList: { endpoint: '/rest/youtube_subtitle_list', timeoutMs: 60_000, output: 'json' },
	youtubeSubtitle: { endpoint: '/rest/youtube_subtitle', timeoutMs: 60_000, output: 'binary', filename: 'subtitle.vtt' },
	youtubeSearch: { endpoint: '/rest/youtube_search', timeoutMs: 60_000, output: 'json' },
	youtubeChannel: { endpoint: '/rest/youtube_channel', timeoutMs: 60_000, output: 'json' },
	youtubePlaylist: { endpoint: '/rest/youtube_playlist', timeoutMs: 60_000, output: 'json' },
	youtubeHashtag: { endpoint: '/rest/youtube_hashtag', timeoutMs: 60_000, output: 'json' },
	youtubeComments: { endpoint: '/rest/youtube_comments', timeoutMs: 120_000, output: 'json' },
	createTtsJob: { endpoint: '/rest/tts/jobs', timeoutMs: 35_000, output: 'json' },
	createVideoJob: { endpoint: '/rest/seedance/jobs', timeoutMs: 60_000, output: 'json' },
	htmlToPdf: { endpoint: '/rest/html_to_pdf', timeoutMs: 25_000, output: 'binary', filename: 'document.pdf' },
	documentCreate: { endpoint: '/rest/document_create', timeoutMs: 30000, output: 'json', json: true },
	documentList: { endpoint: '/rest/document_list', timeoutMs: 30000, output: 'json', json: true },
	documentGet: { endpoint: '/rest/document_get', timeoutMs: 30000, output: 'json', json: true },
	documentUpdate: { endpoint: '/rest/document_update', timeoutMs: 30000, output: 'json', json: true },
	documentDelete: { endpoint: '/rest/document_delete', timeoutMs: 30000, output: 'json', json: true },
	documentAiWrite: { endpoint: '/rest/document_ai_write', timeoutMs: 65000, output: 'json', json: true },
	documentQuote: { endpoint: '/rest/document_quote', timeoutMs: 30000, output: 'json', json: true },
	documentDownload: { endpoint: '/rest/document_download', timeoutMs: 30000, output: 'binary', json: true, filename: 'document.docx' },
	documentQuota: { endpoint: '/rest/document_quota', timeoutMs: 60000, output: 'json', json: true },
	documentTemplate: { endpoint: '/rest/document_template', timeoutMs: 60000, output: 'json', json: true },
	documentTemplates: { endpoint: '/rest/document_templates', timeoutMs: 60000, output: 'json', json: true },
	documentAssist: { endpoint: '/rest/document_assist', timeoutMs: 65000, output: 'json', json: true },
	documentReview: { endpoint: '/rest/document_review', timeoutMs: 65000, output: 'json', json: true },
	documentAttachmentList: { endpoint: '/rest/document_attachment_list', timeoutMs: 60000, output: 'json', json: true },
	documentAttachmentAdd: { endpoint: '/rest/document_attachment_add', timeoutMs: 60000, output: 'json', json: true },
	documentAttachmentRemove: { endpoint: '/rest/document_attachment_remove', timeoutMs: 60000, output: 'json', json: true },
	documentDownloadBundle: { endpoint: '/rest/document_download_bundle', timeoutMs: 60000, output: 'binary', json: true, filename: 'document.zip' },
	documentDownloadPdf: { endpoint: '/rest/document_download_pdf', timeoutMs: 60000, output: 'binary', json: true, filename: 'document.pdf' },
	documentWorkflowQuote: { endpoint: '/rest/document_workflow_quote', timeoutMs: 60000, output: 'json', json: true },
	documentWorkflowStart: { endpoint: '/rest/document_workflow_start', timeoutMs: 60000, output: 'json', json: true },
	documentWorkflowGet: { endpoint: '/rest/document_workflow_get', timeoutMs: 60000, output: 'json', json: true },
	documentWorkflowAnswer: { endpoint: '/rest/document_workflow_answer', timeoutMs: 60000, output: 'json', json: true },
	documentWorkflowApply: { endpoint: '/rest/document_workflow_apply', timeoutMs: 60000, output: 'json', json: true },
	documentWorkflowCancel: { endpoint: '/rest/document_workflow_cancel', timeoutMs: 60000, output: 'json', json: true },
	documentVerify: { endpoint: '/rest/document_verify', timeoutMs: 60000, output: 'json', json: true },
	documentFinalize: { endpoint: '/rest/document_finalize', timeoutMs: 60000, output: 'json', json: true },
	formDocument: { endpoint: '/rest/form_document', timeoutMs: 40_000, output: 'binary', json: true, filename: 'document.pdf' },
	formBundle: { endpoint: '/rest/form_document_batch', timeoutMs: 120_000, output: 'binary', filename: 'forms_bundle.zip' },
	formList: { endpoint: '/rest/form_list', timeoutMs: 20_000, output: 'json' },
	formFields: { endpoint: '/rest/form_fields', timeoutMs: 20_000, output: 'json' },
	formPreview: { endpoint: '/rest/form_preview', timeoutMs: 20_000, output: 'json' },
	formAiFill: { endpoint: '/rest/form_ai_fill', timeoutMs: 45_000, output: 'json', json: true },
	jsonToExcel: { endpoint: '/rest/json_to_excel', timeoutMs: 45_000, output: 'binary', filename: 'data.xlsx' },
	summarize: { endpoint: '/rest/llm/text_summary', timeoutMs: 75_000, output: 'json' },
	polish: { endpoint: '/rest/llm/text_polish', timeoutMs: 105_000, output: 'json' },
	generateImages: { endpoint: '/rest/image-generation/generate', timeoutMs: 190_000, output: 'json' },
	requestEmployment: { endpoint: '/rest/req_employment', timeoutMs: 35_000, output: 'json' },
	requestPersonalIncome: { endpoint: '/rest/req_personal_income', timeoutMs: 35_000, output: 'json' },
	requestNpsJoinHistory: { endpoint: '/rest/req_nps_join_history', timeoutMs: 35_000, output: 'json' },
	requestNpsDeductionCert: { endpoint: '/rest/req_nps_deduction_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsCareerHistory: { endpoint: '/rest/req_nps_career_history', timeoutMs: 35_000, output: 'json' },
	requestNpsJoinCert: { endpoint: '/rest/req_nps_join_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsCareerCert: { endpoint: '/rest/req_nps_career_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsLumpSumCert: { endpoint: '/rest/req_nps_lump_sum_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsRehabilitationCert: { endpoint: '/rest/req_nps_rehabilitation_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsPensionTaxCert: { endpoint: '/rest/req_nps_pension_tax_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsPensionPaymentCert: { endpoint: '/rest/req_nps_pension_payment_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsMemberCert: { endpoint: '/rest/req_nps_member_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsPaidCert: { endpoint: '/rest/req_nps_paid_cert', timeoutMs: 35_000, output: 'json' },
	requestNpsContributionUnpaidCert: { endpoint: '/rest/req_nps_contribution_unpaid_cert', timeoutMs: 35_000, output: 'json' },
	requestDrivingLicense: { endpoint: '/rest/req_driving_license', timeoutMs: 35_000, output: 'json' },
	requestDrivingLicenseValid: { endpoint: '/rest/req_driving_license_valid', timeoutMs: 35_000, output: 'json' },
	requestHealthCheckup: { endpoint: '/rest/req_health_checkup', timeoutMs: 35_000, output: 'json' },
	requestCashReceiptDeduction: { endpoint: '/rest/req_cash_receipt_deduction', timeoutMs: 35_000, output: 'json' },
	requestTaxReturnHistory: { endpoint: '/rest/req_tax_return_history', timeoutMs: 35_000, output: 'json' },
	requestIncomeAmountCert: { endpoint: '/rest/req_income_amount_cert', timeoutMs: 60_000, output: 'json' },
	requestPensionCreditCert: { endpoint: '/rest/req_pension_credit_cert', timeoutMs: 60_000, output: 'json' },
	requestFactCert: { endpoint: '/rest/req_fact_cert', timeoutMs: 60_000, output: 'json' },
	requestTaxClearanceCert: { endpoint: '/rest/req_tax_clearance_cert', timeoutMs: 60_000, output: 'json' },
	requestIncomeCertBundle: { endpoint: '/rest/req_income_cert_bundle', timeoutMs: 60_000, output: 'json' },
	requestBusinessCertBundle: { endpoint: '/rest/req_business_cert_bundle', timeoutMs: 60_000, output: 'json' },
	requestBusinessRegistrationCert: { endpoint: '/rest/req_business_registration_cert', timeoutMs: 60_000, output: 'json' },
	requestVatTaxBaseCert: { endpoint: '/rest/req_vat_tax_base_cert', timeoutMs: 60_000, output: 'json' },
	requestFinancialStatementCert: { endpoint: '/rest/req_financial_statement_cert', timeoutMs: 60_000, output: 'json' },
	requestClosureCert: { endpoint: '/rest/req_closure_cert', timeoutMs: 60_000, output: 'json' },
	requestResidentRegistration: { endpoint: '/rest/req_resident_registration', timeoutMs: 35_000, output: 'json' },
	requestResidentRegistrationCho: { endpoint: '/rest/req_resident_registration_cho', timeoutMs: 35_000, output: 'json' },
	requestGov24Bundle: { endpoint: '/rest/req_gov24_bundle', timeoutMs: 35_000, output: 'json' },
	requestVehicleRegisterDoc: { endpoint: '/rest/req_vehicle_register_doc', timeoutMs: 35_000, output: 'json' },
	requestNpsBundle: { endpoint: '/rest/req_nps_bundle', timeoutMs: 35_000, output: 'json' },
	requestHometaxBundle: { endpoint: '/rest/req_hometax_bundle', timeoutMs: 60_000, output: 'json' },
	requestHometaxBizBundle: { endpoint: '/rest/req_hometax_biz_bundle', timeoutMs: 60_000, output: 'json' },
	requestEfineLicenseInfo: { endpoint: '/rest/req_efine_license_info', timeoutMs: 35_000, output: 'json' },
	requestEfinePenaltyPoints: { endpoint: '/rest/req_efine_penalty_points', timeoutMs: 35_000, output: 'json' },
	requestEfineLicenseSuspension: { endpoint: '/rest/req_efine_license_suspension', timeoutMs: 35_000, output: 'json' },
	requestEfineLicenseIncapacity: { endpoint: '/rest/req_efine_license_incapacity', timeoutMs: 35_000, output: 'json' },
	requestEfineInternationalLicense: { endpoint: '/rest/req_efine_international_license', timeoutMs: 35_000, output: 'json' },
	requestEfineMuinList: { endpoint: '/rest/req_efine_muin_list', timeoutMs: 35_000, output: 'json' },
	requestEfineFineUnpaid: { endpoint: '/rest/req_efine_fine_unpaid', timeoutMs: 35_000, output: 'json' },
	requestEfineFinePaid: { endpoint: '/rest/req_efine_fine_paid', timeoutMs: 35_000, output: 'json' },
	requestEfinePenaltyUnpaid: { endpoint: '/rest/req_efine_penalty_unpaid', timeoutMs: 35_000, output: 'json' },
	requestEfinePenaltyPaid: { endpoint: '/rest/req_efine_penalty_paid', timeoutMs: 35_000, output: 'json' },
	requestEfineViolationCheck: { endpoint: '/rest/req_efine_violation_check', timeoutMs: 35_000, output: 'json' },
	requestEfineAccidentConfirm: { endpoint: '/rest/req_efine_accident_confirm', timeoutMs: 35_000, output: 'json' },
	requestEfineBundle: { endpoint: '/rest/req_efine_bundle', timeoutMs: 60_000, output: 'json' },
	requestEmploymentInsuranceBurden: { endpoint: '/rest/req_employment_insurance_burden', timeoutMs: 35_000, output: 'json' },
	requestGwangjuWaterBill: { endpoint: '/rest/req_gwangju_water_bill', timeoutMs: 35_000, output: 'json' },
	requestTechCertVerify: { endpoint: '/rest/req_tech_cert_verify', timeoutMs: 35_000, output: 'json' },
	requestSocialInsuranceWorkplace: { endpoint: '/rest/req_social_insurance_workplace', timeoutMs: 35_000, output: 'json' },
	requestNhisPremiumStatus: { endpoint: '/rest/req_nhis_premium_status', timeoutMs: 35_000, output: 'json' },
	requestAccidentFree7y: { endpoint: '/rest/req_accident_free_7y', timeoutMs: 35_000, output: 'json' },
	requestFranchiseSalesTotal: { endpoint: '/rest/req_franchise_sales_total', timeoutMs: 35_000, output: 'json' },
	requestBizPurchaseTotal: { endpoint: '/rest/req_biz_purchase_total', timeoutMs: 35_000, output: 'json' },
	requestConsumerUsageTotal: { endpoint: '/rest/req_consumer_usage_total', timeoutMs: 35_000, output: 'json' },
	requestStandardPayHistory: { endpoint: '/rest/req_standard_pay_history', timeoutMs: 35_000, output: 'json' },
	requestPassportStatus: { endpoint: '/rest/req_passport_status', timeoutMs: 35_000, output: 'json' },
	requestPassportHistory: { endpoint: '/rest/req_passport_history', timeoutMs: 35_000, output: 'json' },
	// 웹 데이터 18종(2026-12-13). 모든 요청은 JSON 본문을 쓴다(중첩 schema·배열 전달).
	webScrape: { endpoint: '/rest/web_scrape', timeoutMs: 90_000, output: 'json', json: true },
	webReader: { endpoint: '/rest/web_reader', timeoutMs: 90_000, output: 'json', json: true },
	webMap: { endpoint: '/rest/web_map', timeoutMs: 90_000, output: 'json', json: true },
	webLinks: { endpoint: '/rest/web_links', timeoutMs: 60_000, output: 'json', json: true },
	webMetadata: { endpoint: '/rest/web_metadata', timeoutMs: 60_000, output: 'json', json: true },
	webSitemap: { endpoint: '/rest/web_sitemap', timeoutMs: 90_000, output: 'json', json: true },
	webParsePdf: { endpoint: '/rest/web_parse_pdf', timeoutMs: 90_000, output: 'json', json: true },
	webDiff: { endpoint: '/rest/web_diff', timeoutMs: 90_000, output: 'json', json: true },
	webExtract: { endpoint: '/rest/web_extract', timeoutMs: 120_000, output: 'json', json: true },
	webSiteSearch: { endpoint: '/rest/web_site_search', timeoutMs: 120_000, output: 'json', json: true },
	webSearch: { endpoint: '/rest/web_search', timeoutMs: 180_000, output: 'json', json: true },
	webCrawl: { endpoint: '/rest/web_crawl', timeoutMs: 180_000, output: 'json', json: true },
	webBatchScrape: { endpoint: '/rest/web_batch_scrape', timeoutMs: 180_000, output: 'json', json: true },
	priceWatch: { endpoint: '/rest/price_watch', timeoutMs: 90_000, output: 'json', json: true },
	subsidyProgram: { endpoint: '/rest/subsidy_program', timeoutMs: 90_000, output: 'json', json: true },
	companyNews: { endpoint: '/rest/company_news', timeoutMs: 90_000, output: 'json', json: true },
	realestateNews: { endpoint: '/rest/realestate_news', timeoutMs: 90_000, output: 'json', json: true },
	getWebJob: { endpoint: '/rest/web_jobs/status', method: 'GET', timeoutMs: 30_000, output: 'json' },
	// 2026-12-14: llms.txt 생성(페이지당 과금)·딥 리서치(근거 번호가 달린 종합 답변).
	webLlmstxt: { endpoint: '/rest/web_llmstxt', timeoutMs: 150_000, output: 'json', json: true },
	webResearch: { endpoint: '/rest/web_research', timeoutMs: 200_000, output: 'json', json: true },
	// Firecrawl 호환(동기 기본). 경로만 다르고 본문·응답 필드는 Firecrawl 과 같다.
	firecrawlScrape: { endpoint: '/rest/v1/scrape', timeoutMs: 90_000, output: 'json', json: true },
	firecrawlMap: { endpoint: '/rest/v1/map', timeoutMs: 90_000, output: 'json', json: true },
	firecrawlCrawl: { endpoint: '/rest/v1/crawl', timeoutMs: 180_000, output: 'json', json: true },
	firecrawlSearch: { endpoint: '/rest/v1/search', timeoutMs: 120_000, output: 'json', json: true },
	firecrawlBatchScrape: { endpoint: '/rest/v1/batch/scrape', timeoutMs: 180_000, output: 'json', json: true },
	firecrawlExtract: { endpoint: '/rest/v1/extract', timeoutMs: 180_000, output: 'json', json: true },
	// Jina 호환.
	jinaSearch: { endpoint: '/rest/jina/search', method: 'GET', timeoutMs: 120_000, output: 'json' },
	firecrawlLlmstxt: { endpoint: '/rest/v2/llmstxt', timeoutMs: 150_000, output: 'json', json: true },
	firecrawlDeepResearch: { endpoint: '/rest/v2/deep-research', timeoutMs: 200_000, output: 'json', json: true },
	jinaReaderPost: { endpoint: '/rest/r', timeoutMs: 90_000, output: 'json', json: true },
	jinaDeepSearch: { endpoint: '/rest/deepsearch/v1/chat/completions', timeoutMs: 200_000, output: 'json', json: true },
	// 2026-12-15: 12월에 더한 공개 상품 85종(법원 경매 분석·사업자 검색·가족관계 증명서·등기 AI 등). 요청 본문은 JSON.
	publicPrice: { endpoint: '/rest/public_price', timeoutMs: 63_000, output: 'json', json: true },
	courtAuctionAddress: { endpoint: '/rest/court_auction_address', timeoutMs: 30_000, output: 'json', json: true },
	courtAuctionEstimate: { endpoint: '/rest/court_auction_estimate', timeoutMs: 30_000, output: 'json', json: true },
	courtAuctionStats: { endpoint: '/rest/court_auction_stats', timeoutMs: 30_000, output: 'json', json: true },
	courtAuctionMarket: { endpoint: '/rest/court_auction_market', timeoutMs: 40_000, output: 'json', json: true },
	courtAuctionRights: { endpoint: '/rest/court_auction_rights', timeoutMs: 63_000, output: 'json', json: true },
	courtAuctionReport: { endpoint: '/rest/court_auction_report', timeoutMs: 70_000, output: 'json', json: true },
	courtAuctionAi: { endpoint: '/rest/court_auction_ai', timeoutMs: 78_000, output: 'json', json: true },
	courtAuctionBidCalc: { endpoint: '/rest/court_auction_bid_calc', timeoutMs: 30_000, output: 'json', json: true },
	courtAuctionBatch: { endpoint: '/rest/court_auction_batch', timeoutMs: 130_000, output: 'json', json: true },
	courtAuctionBrief: { endpoint: '/rest/court_auction_brief', timeoutMs: 70_000, output: 'json', json: true },
	courtAuctionRecommend: { endpoint: '/rest/court_auction_recommend', timeoutMs: 78_000, output: 'json', json: true },
	courtAuctionCompare: { endpoint: '/rest/court_auction_compare', timeoutMs: 100_000, output: 'json', json: true },
	courtAuctionInvestment: { endpoint: '/rest/court_auction_investment', timeoutMs: 30_000, output: 'json', json: true },
	courtAuctionMarketReport: { endpoint: '/rest/court_auction_market_report', timeoutMs: 85_000, output: 'json', json: true },
	geocode: { endpoint: '/rest/geocode', timeoutMs: 55_000, output: 'json', json: true },
	bizSearchPro: { endpoint: '/rest/biz_search_pro', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchMarketing: { endpoint: '/rest/biz_search_marketing', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchMobile: { endpoint: '/rest/biz_search_mobile', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchEmail: { endpoint: '/rest/biz_search_email', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchSeller: { endpoint: '/rest/biz_search_seller', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchFresh: { endpoint: '/rest/biz_search_fresh', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchClosed: { endpoint: '/rest/biz_search_closed', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchFood: { endpoint: '/rest/biz_search_food', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchCafe: { endpoint: '/rest/biz_search_cafe', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchMedical: { endpoint: '/rest/biz_search_medical', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchBeauty: { endpoint: '/rest/biz_search_beauty', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchAcademy: { endpoint: '/rest/biz_search_academy', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchFactory: { endpoint: '/rest/biz_search_factory', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchIt: { endpoint: '/rest/biz_search_it', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchConstruction: { endpoint: '/rest/biz_search_construction', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchRealty: { endpoint: '/rest/biz_search_realty', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchRegion: { endpoint: '/rest/biz_search_region', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchNearby: { endpoint: '/rest/biz_search_nearby', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchScale: { endpoint: '/rest/biz_search_scale', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchFinance: { endpoint: '/rest/biz_search_finance', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchVenture: { endpoint: '/rest/biz_search_venture', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchProcurement: { endpoint: '/rest/biz_search_procurement', timeoutMs: 33_000, output: 'json', json: true },
	bizSearchStats: { endpoint: '/rest/biz_search_stats', timeoutMs: 33_000, output: 'json', json: true },
	bizPackageLead: { endpoint: '/rest/biz_package_lead', timeoutMs: 33_000, output: 'json', json: true },
	bizPackageCompany: { endpoint: '/rest/biz_package_company', timeoutMs: 33_000, output: 'json', json: true },
	bizPackageRegion: { endpoint: '/rest/biz_package_region', timeoutMs: 33_000, output: 'json', json: true },
	bizBulkMatch: { endpoint: '/rest/biz_bulk_match', timeoutMs: 35_000, output: 'json', json: true },
	bizAddressHistory: { endpoint: '/rest/biz_address_history', timeoutMs: 35_000, output: 'json', json: true },
	bizWorkforce: { endpoint: '/rest/biz_workforce', timeoutMs: 35_000, output: 'json', json: true },
	bizBidProfile: { endpoint: '/rest/biz_bid_profile', timeoutMs: 35_000, output: 'json', json: true },
	bizChangeFeed: { endpoint: '/rest/biz_change_feed', timeoutMs: 35_000, output: 'json', json: true },
	bizDataFile: { endpoint: '/rest/biz_data_file', timeoutMs: 35_000, output: 'json', json: true },
	vehicleVin: { endpoint: '/rest/vehicle_vin', timeoutMs: 30_000, output: 'json', json: true },
	vehicleMaintenanceKit: { endpoint: '/rest/vehicle_maintenance_kit', timeoutMs: 30_000, output: 'json', json: true },
	ipIntel: { endpoint: '/rest/ip_intel', timeoutMs: 40_000, output: 'json', json: true },
	requestFamilyCertBasic: { endpoint: '/rest/req_family_cert_basic', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertFamily: { endpoint: '/rest/req_family_cert_family', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertMarriage: { endpoint: '/rest/req_family_cert_marriage', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertBasicDetail: { endpoint: '/rest/req_family_cert_basic_detail', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertFamilyDetail: { endpoint: '/rest/req_family_cert_family_detail', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertMarriageDetail: { endpoint: '/rest/req_family_cert_marriage_detail', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertAdoption: { endpoint: '/rest/req_family_cert_adoption', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertAdoptionDetail: { endpoint: '/rest/req_family_cert_adoption_detail', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertFullAdoption: { endpoint: '/rest/req_family_cert_full_adoption', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertFullAdoptionDetail: { endpoint: '/rest/req_family_cert_full_adoption_detail', timeoutMs: 35_000, output: 'json', json: true },
	requestNhisPaymentCertificate: { endpoint: '/rest/req_nhis_payment_certificate', timeoutMs: 35_000, output: 'json', json: true },
	requestWithholdingSubmitHistory: { endpoint: '/rest/req_withholding_submit_history', timeoutMs: 35_000, output: 'json', json: true },
	requestWageIncomeStatement: { endpoint: '/rest/req_wage_income_statement', timeoutMs: 35_000, output: 'json', json: true },
	requestVehicleOwnerVerify: { endpoint: '/rest/req_vehicle_owner_verify', timeoutMs: 35_000, output: 'json', json: true },
	requestImmigrationFactCert: { endpoint: '/rest/req_immigration_fact_cert', timeoutMs: 35_000, output: 'json', json: true },
	requestNhisBundle: { endpoint: '/rest/req_nhis_bundle', timeoutMs: 35_000, output: 'json', json: true },
	requestFamilyCertBundle: { endpoint: '/rest/req_family_cert_bundle', timeoutMs: 35_000, output: 'json', json: true },
	requestNpsCertBundle: { endpoint: '/rest/req_nps_cert_bundle', timeoutMs: 35_000, output: 'json', json: true },
	requestNpsInsolvencyBundle: { endpoint: '/rest/req_nps_insolvency_bundle', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgDriverHiringCheck: { endpoint: '/rest/req_pkg_driver_hiring_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgCareerVerification: { endpoint: '/rest/req_pkg_career_verification', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgYearEndTaxCheck: { endpoint: '/rest/req_pkg_year_end_tax_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgPersonalRehabilitationCheck: { endpoint: '/rest/req_pkg_personal_rehabilitation_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgBusinessLoanCheck: { endpoint: '/rest/req_pkg_business_loan_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgBusinessClosureCheck: { endpoint: '/rest/req_pkg_business_closure_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgRentalEligibilityCheck: { endpoint: '/rest/req_pkg_rental_eligibility_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgTrafficAccidentCheck: { endpoint: '/rest/req_pkg_traffic_accident_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgHealthcareCheck: { endpoint: '/rest/req_pkg_healthcare_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgVatFilingCheck: { endpoint: '/rest/req_pkg_vat_filing_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgFranchiseSalesCheck: { endpoint: '/rest/req_pkg_franchise_sales_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgCounterpartyDocsCheck: { endpoint: '/rest/req_pkg_counterparty_docs_check', timeoutMs: 35_000, output: 'json', json: true },
	vehicleTotalCheck: { endpoint: '/rest/pkg_vehicle_total_check', timeoutMs: 90000, output: 'json', json: true },
	realestateTotalCheck: { endpoint: '/rest/pkg_realestate_total_check', timeoutMs: 90000, output: 'json', json: true },
	threatIpCheck: { endpoint: '/rest/threat_ip_check', timeoutMs: 35000, output: 'json', json: true },
	threatWalletCheck: { endpoint: '/rest/threat_wallet_check', timeoutMs: 35000, output: 'json', json: true },
	threatPhoneCheck: { endpoint: '/rest/threat_phone_check', timeoutMs: 35000, output: 'json', json: true },
	threatIpList: { endpoint: '/rest/threat_ip_list', timeoutMs: 35000, output: 'json', json: true },
	ipThreat: { endpoint: '/rest/ip_threat', timeoutMs: 35000, output: 'json', json: true },
	ipThreatBulk: { endpoint: '/rest/ip_threat/bulk', timeoutMs: 35000, output: 'json', json: true },
	ipThreatFeed: { endpoint: '/rest/ip_threat/feed', timeoutMs: 60000, output: 'json', json: true },
	registryAiAnalysis: { endpoint: '/rest/registry_ai_analysis', timeoutMs: 145_000, output: 'auto', json: true, filename: 'registry_ai_report.pdf' },
	registryRealestateAi: { endpoint: '/rest/registry_realestate_ai', timeoutMs: 240_000, output: 'auto', json: true, filename: 'registry_ai_report.pdf' },
	// 2026-12-16 경매 물건 권리분석 묶음. 요청(접수 202·job_id) → 결과(준비 중 202, 완료 시 과금). 동기 메서드는 서버가 요청·결과를 이어 부르고 최대 9분 기다린다.
	courtAuctionRightsAiRequest: { endpoint: '/rest/court_auction_rights_ai/request', timeoutMs: 60_000, output: 'json', json: true },
	courtAuctionRightsAiResult: { endpoint: '/rest/court_auction_rights_ai/result', timeoutMs: 120_000, output: 'auto', json: true, filename: 'court_auction_rights_ai.pdf' },
	courtAuctionRightsAi: { endpoint: '/rest/court_auction_rights_ai', timeoutMs: 600_000, output: 'auto', json: true, filename: 'court_auction_rights_ai.pdf' },
	courtAuctionTotalAiRequest: { endpoint: '/rest/court_auction_total_ai/request', timeoutMs: 60_000, output: 'json', json: true },
	courtAuctionTotalAiResult: { endpoint: '/rest/court_auction_total_ai/result', timeoutMs: 120_000, output: 'auto', json: true, filename: 'court_auction_total_ai.pdf' },
	courtAuctionTotalAi: { endpoint: '/rest/court_auction_total_ai', timeoutMs: 600_000, output: 'auto', json: true, filename: 'court_auction_total_ai.pdf' },
	// 2026-12-16 기업 공시 분석 3종(재무 추이·주주·임원·자사주·기업 종합 보고서). corpCode 또는 corpName 으로 부른다.
	dartFinancialTrend: { endpoint: '/rest/dart_financial_trend', timeoutMs: 45_000, output: 'json', json: true },
	dartOwnership: { endpoint: '/rest/dart_ownership', timeoutMs: 45_000, output: 'json', json: true },
	dartCompanyReport: { endpoint: '/rest/dart_company_report', timeoutMs: 45_000, output: 'json', json: true },
	registryRisk: { endpoint: '/rest/registry_risk', timeoutMs: 30_000, output: 'json', json: true },
	leaseSafetyCheck: { endpoint: '/rest/lease_safety_check', timeoutMs: 190_000, output: 'json', json: true },
	counterpartyComplianceReport: { endpoint: '/rest/counterparty_compliance_report', timeoutMs: 190_000, output: 'json', json: true },
	naverRank: { endpoint: '/rest/naver_rank', timeoutMs: 100_000, output: 'json', json: true },
	jobPostings: { endpoint: '/rest/job_postings', timeoutMs: 100_000, output: 'json', json: true },
	hiringSignal: { endpoint: '/rest/hiring_signal', timeoutMs: 115_000, output: 'json', json: true },
	usedCarPrice: { endpoint: '/rest/used_car_price', timeoutMs: 115_000, output: 'json', json: true },
	carMarketTrend: { endpoint: '/rest/car_market_trend', timeoutMs: 115_000, output: 'json', json: true },
	aptSchool: { endpoint: '/rest/apt_school', timeoutMs: 100_000, output: 'json', json: true },
	commercialZone: { endpoint: '/rest/commercial_zone', timeoutMs: 130_000, output: 'json', json: true },
	auctionInsight: { endpoint: '/rest/auction_insight', timeoutMs: 130_000, output: 'json', json: true },
	// 모든 공개 상품을 상품 키로 부르는 범용 호출. 응답이 파일이면 ApickBinaryResult, JSON 이면 ApickResult.
	callApi: { endpoint: '/rest/', timeoutMs: 120_000, output: 'auto', json: true, filename: 'apick_result' },
	requestNhisPremiumArrearsCheck: { endpoint: '/rest/req_nhis_premium_arrears_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleStatusCheck: { endpoint: '/rest/req_vehicle_status_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleCommercialCheck: { endpoint: '/rest/req_vehicle_commercial_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleVinMatch: { endpoint: '/rest/req_vehicle_vin_match', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleInspectionDue: { endpoint: '/rest/req_vehicle_inspection_due', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleLienCheck: { endpoint: '/rest/req_vehicle_lien_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleTaxCheck: { endpoint: '/rest/req_vehicle_tax_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleInsuranceCheck: { endpoint: '/rest/req_vehicle_insurance_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleTuningCheck: { endpoint: '/rest/req_vehicle_tuning_check', timeoutMs: 35000, output: 'json', json: true },
	requestVehicleTotalLossCheck: { endpoint: '/rest/req_vehicle_total_loss_check', timeoutMs: 35000, output: 'json', json: true },
	requestLocalTaxArrearsCheck: { endpoint: '/rest/req_local_tax_arrears_check', timeoutMs: 35000, output: 'json', json: true },
	requestLandlordTaxArrearsCheck: { endpoint: '/rest/req_landlord_tax_arrears_check', timeoutMs: 35000, output: 'json', json: true },
	requestBuildingOwnerMatch: { endpoint: '/rest/req_building_owner_match', timeoutMs: 35000, output: 'json', json: true },
	registryCaseStatus: { endpoint: '/rest/registry_case_status', timeoutMs: 125000, output: 'json', json: true },
	sanctionsScreening: { endpoint: '/rest/sanctions_screening', timeoutMs: 35000, output: 'json', json: true },
	geoIntelPopulation: { endpoint: '/rest/geo_intel_population', timeoutMs: 35000, output: 'json', json: true },
	geoIntelHousehold: { endpoint: '/rest/geo_intel_household', timeoutMs: 35000, output: 'json', json: true },
	geoIntelCompany: { endpoint: '/rest/geo_intel_company', timeoutMs: 35000, output: 'json', json: true },
	geoIntelBoundary: { endpoint: '/rest/geo_intel_boundary', timeoutMs: 35000, output: 'json', json: true },
	geoIntelTranscoord: { endpoint: '/rest/geo_intel_transcoord', timeoutMs: 35000, output: 'json', json: true },
	geoIntelReverse: { endpoint: '/rest/geo_intel_reverse', timeoutMs: 35000, output: 'json', json: true },
	geoIntelLivingPop: { endpoint: '/rest/geo_intel_living_pop', timeoutMs: 35000, output: 'json', json: true },
	geoIntelLivingPopDistrict: { endpoint: '/rest/geo_intel_living_pop_district', timeoutMs: 35000, output: 'json', json: true },
	geoIntelEstSales: { endpoint: '/rest/geo_intel_est_sales', timeoutMs: 35000, output: 'json', json: true },
	geoIntelSubwayFlow: { endpoint: '/rest/geo_intel_subway_flow', timeoutMs: 35000, output: 'json', json: true },
	bizDensity: { endpoint: '/rest/biz_density', timeoutMs: 35000, output: 'json', json: true },
	bizIndustryMix: { endpoint: '/rest/biz_industry_mix', timeoutMs: 35000, output: 'json', json: true },
	bizOpenClose: { endpoint: '/rest/biz_open_close', timeoutMs: 35000, output: 'json', json: true },
	bizCompetitors: { endpoint: '/rest/biz_competitors', timeoutMs: 35000, output: 'json', json: true },
	bizVacancyScan: { endpoint: '/rest/biz_vacancy_scan', timeoutMs: 35000, output: 'json', json: true },
	bizStatusLookup: { endpoint: '/rest/biz_status_lookup', timeoutMs: 35000, output: 'json', json: true },
	bizSurvivalStats: { endpoint: '/rest/biz_survival_stats', timeoutMs: 35000, output: 'json', json: true },
	bizCompare: { endpoint: '/rest/biz_compare', timeoutMs: 40000, output: 'json', json: true },
	bizHeatGrid: { endpoint: '/rest/biz_heat_grid', timeoutMs: 35000, output: 'json', json: true },
	bizNewStores: { endpoint: '/rest/biz_new_stores', timeoutMs: 35000, output: 'json', json: true },
	auctionLocationBrief: { endpoint: '/rest/auction_location_brief', timeoutMs: 45000, output: 'json', json: true },
	buildingAreaCheck: { endpoint: '/rest/building_area_check', timeoutMs: 35000, output: 'json', json: true },
	landZoningCheck: { endpoint: '/rest/land_zoning_check', timeoutMs: 35000, output: 'json', json: true },
	buildingSeismicCheck: { endpoint: '/rest/building_seismic_check', timeoutMs: 35000, output: 'json', json: true },
	buildingParkingElevatorCheck: { endpoint: '/rest/building_parking_elevator_check', timeoutMs: 35000, output: 'json', json: true },
	accountHolderMatch: { endpoint: '/rest/account_holder_match', timeoutMs: 35000, output: 'json', json: true },
	buildingProfileAutofill: { endpoint: '/rest/building_profile_autofill', timeoutMs: 35000, output: 'json', json: true },
	bizInvoiceReady: { endpoint: '/rest/biz_invoice_ready', timeoutMs: 35000, output: 'json', json: true },
	bizRegistrySummary: { endpoint: '/rest/biz_registry_summary', timeoutMs: 35000, output: 'json', json: true },
	bizMonthlySalesEstimate: { endpoint: '/rest/biz_monthly_sales_estimate', timeoutMs: 35000, output: 'json', json: true },
	webPageDiffCheck: { endpoint: '/rest/web_page_diff_check', timeoutMs: 35000, output: 'json', json: true },
	jeonseRatioCheck: { endpoint: '/rest/jeonse_ratio_check', timeoutMs: 35000, output: 'json', json: true },
	bizDensityCheck: { endpoint: '/rest/biz_density_check', timeoutMs: 35000, output: 'json', json: true },
	vinDecodeCheck: { endpoint: '/rest/vin_decode_check', timeoutMs: 35000, output: 'json', json: true },
	tireSizeMatch: { endpoint: '/rest/tire_size_match', timeoutMs: 35000, output: 'json', json: true },
	webhookSignatureVerify: { endpoint: '/rest/webhook_signature_verify', timeoutMs: 35000, output: 'json', json: true },
	businessDocValid: { endpoint: '/rest/business_doc_valid', timeoutMs: 35000, output: 'json', json: true },
	docStructReady: { endpoint: '/rest/doc_struct_ready', timeoutMs: 35000, output: 'json', json: true },
	docSchemaExtract: { endpoint: '/rest/doc_schema_extract', timeoutMs: 35000, output: 'json', json: true },
	contractClauseExtract: { endpoint: '/rest/contract_clause_extract', timeoutMs: 35000, output: 'json', json: true },
	textTranslate: { endpoint: '/rest/text_translate', timeoutMs: 35000, output: 'json', json: true },
	textEmbedding: { endpoint: '/rest/text_embedding', timeoutMs: 35000, output: 'json', json: true },
	aptPriceTrend: { endpoint: '/rest/apt_price_trend', timeoutMs: 35000, output: 'json', json: true },
	seoulPoptimeReport: { endpoint: '/rest/seoul_poptime_report', timeoutMs: 35000, output: 'json', json: true },
	seoulPopCompare: { endpoint: '/rest/seoul_pop_compare', timeoutMs: 35000, output: 'json', json: true },
	seoulPopTrend: { endpoint: '/rest/seoul_pop_trend', timeoutMs: 35000, output: 'json', json: true },
	geoAgeStructure: { endpoint: '/rest/geo_age_structure', timeoutMs: 35000, output: 'json', json: true },
	geoExtinctionIndex: { endpoint: '/rest/geo_extinction_index', timeoutMs: 35000, output: 'json', json: true },
	seoulSubwayCrowdCheck: { endpoint: '/rest/seoul_subway_crowd_check', timeoutMs: 35000, output: 'json', json: true },
	seoulPopEveningCheck: { endpoint: '/rest/seoul_pop_evening_check', timeoutMs: 35000, output: 'json', json: true },
	bizOpenCloseCheck: { endpoint: '/rest/biz_open_close_check', timeoutMs: 35000, output: 'json', json: true },
	bizSurvivalCheck: { endpoint: '/rest/biz_survival_check', timeoutMs: 35000, output: 'json', json: true },
	bizVacancyCheck: { endpoint: '/rest/biz_vacancy_check', timeoutMs: 35000, output: 'json', json: true },
	bizStatusCheck: { endpoint: '/rest/biz_status_check', timeoutMs: 35000, output: 'json', json: true },
	bizAreaCompare: { endpoint: '/rest/biz_area_compare', timeoutMs: 35000, output: 'json', json: true },
	bizNewStoresCheck: { endpoint: '/rest/biz_new_stores_check', timeoutMs: 35000, output: 'json', json: true },
	tollFare: { endpoint: '/rest/toll_fare', timeoutMs: 35000, output: 'json', json: true },
	chargingStation: { endpoint: '/rest/charging_station', timeoutMs: 35000, output: 'json', json: true },
	corpOutlineLookup: { endpoint: '/rest/corp_outline_lookup', timeoutMs: 35000, output: 'json', json: true },
	bizLicenseLookup: { endpoint: '/rest/biz_license_lookup', timeoutMs: 35000, output: 'json', json: true },
	bidContractLookup: { endpoint: '/rest/bid_contract_lookup', timeoutMs: 35000, output: 'json', json: true },
	ipGeoBasic: { endpoint: '/rest/ip_geo_basic', timeoutMs: 35000, output: 'json', json: true },
	ipGeoDetail: { endpoint: '/rest/ip_geo_detail', timeoutMs: 35000, output: 'json', json: true },
	ipAsn: { endpoint: '/rest/ip_asn', timeoutMs: 35000, output: 'json', json: true },
	ipIsp: { endpoint: '/rest/ip_isp', timeoutMs: 35000, output: 'json', json: true },
	ipDomain: { endpoint: '/rest/ip_domain', timeoutMs: 35000, output: 'json', json: true },
	ipConnectionType: { endpoint: '/rest/ip_connection_type', timeoutMs: 35000, output: 'json', json: true },
	ipNetwork: { endpoint: '/rest/ip_network', timeoutMs: 35000, output: 'json', json: true },
	ipGeoConfidence: { endpoint: '/rest/ip_geo_confidence', timeoutMs: 35000, output: 'json', json: true },
	ipEuCheck: { endpoint: '/rest/ip_eu_check', timeoutMs: 35000, output: 'json', json: true },
	ipCompany: { endpoint: '/rest/ip_company', timeoutMs: 35000, output: 'json', json: true },
	ipVpnCheck: { endpoint: '/rest/ip_vpn_check', timeoutMs: 35000, output: 'json', json: true },
	ipProxyCheck: { endpoint: '/rest/ip_proxy_check', timeoutMs: 35000, output: 'json', json: true },
	ipHostingCheck: { endpoint: '/rest/ip_hosting_check', timeoutMs: 35000, output: 'json', json: true },
	ipTorCheck: { endpoint: '/rest/ip_tor_check', timeoutMs: 35000, output: 'json', json: true },
	ipAnonymous: { endpoint: '/rest/ip_anonymous', timeoutMs: 35000, output: 'json', json: true },
	ipRiskScore: { endpoint: '/rest/ip_risk_score', timeoutMs: 35000, output: 'json', json: true },
	ipRegionPolicy: { endpoint: '/rest/ip_region_policy', timeoutMs: 35000, output: 'json', json: true },
	ipBotLikelihood: { endpoint: '/rest/ip_bot_likelihood', timeoutMs: 35000, output: 'json', json: true },
	ipGeoBatch: { endpoint: '/rest/ip_geo_batch', timeoutMs: 65000, output: 'json', json: true },
	imageQuote: { endpoint: '/rest/image-generation/quote', timeoutMs: 35000, output: 'json', json: true },
	docStruct: { endpoint: '/rest/doc_struct', timeoutMs: 185000, output: 'json', json: true },
	transfer1won: { endpoint: '/rest/transfer_1won', timeoutMs: 65000, output: 'json' },
	accountRealname: { endpoint: '/rest/account_realname', timeoutMs: 65000, output: 'json' },
	bankCode: { endpoint: '/rest/bank_code', timeoutMs: 35000, output: 'json' },
	seominLoanProducts: { endpoint: '/rest/seomin_loan_products', timeoutMs: 60000, output: 'json', json: true },
	fundProducts: { endpoint: '/rest/fund_products', timeoutMs: 60000, output: 'json', json: true },
	disclosureInfo: { endpoint: '/rest/disclosure_info', timeoutMs: 60000, output: 'json', json: true },
	stockIssuance: { endpoint: '/rest/stock_issuance', timeoutMs: 60000, output: 'json', json: true },
	governanceDisclosure: { endpoint: '/rest/governance_disclosure', timeoutMs: 60000, output: 'json', json: true },
	marketOtherDisclosure: { endpoint: '/rest/market_other_disclosure', timeoutMs: 60000, output: 'json', json: true },
	retirementPensionProducts: { endpoint: '/rest/retirement_pension_products', timeoutMs: 60000, output: 'json', json: true },
	variableInsuranceProducts: { endpoint: '/rest/variable_insurance_products', timeoutMs: 60000, output: 'json', json: true },
	marketStatistics: { endpoint: '/rest/market_statistics', timeoutMs: 60000, output: 'json', json: true },
	derivativeStatistics: { endpoint: '/rest/derivative_statistics', timeoutMs: 60000, output: 'json', json: true },
	tradeFxRate: { endpoint: '/rest/trade_fx_rate', timeoutMs: 60000, output: 'json', json: true },
	rentLoanRate: { endpoint: '/rest/rent_loan_rate', timeoutMs: 60000, output: 'json', json: true },
	rentLoanRateBySegment: { endpoint: '/rest/rent_loan_rate_by_segment', timeoutMs: 60000, output: 'json', json: true },
	uLoanRate: { endpoint: '/rest/u_loan_rate', timeoutMs: 60000, output: 'json', json: true },
	mortgageSalesByRegion: { endpoint: '/rest/mortgage_sales_by_region', timeoutMs: 60000, output: 'json', json: true },
	corpFinancialStatements: { endpoint: '/rest/corp_financial_statements', timeoutMs: 60000, output: 'json', json: true },
	loanInterestRate: { endpoint: '/rest/loan_interest_rate', timeoutMs: 35000, output: 'json' },
	intlInterestRate: { endpoint: '/rest/intl_interest_rate', timeoutMs: 35000, output: 'json' },
	identiCard1: { endpoint: '/rest/identi_card/1', timeoutMs: 55000, output: 'json' },
	identiCard2: { endpoint: '/rest/identi_card/2', timeoutMs: 55000, output: 'json' },
	identiCard3: { endpoint: '/rest/identi_card/3', timeoutMs: 55000, output: 'json' },
	identiCard4: { endpoint: '/rest/identi_card/4', timeoutMs: 55000, output: 'json' },
	identiCard5: { endpoint: '/rest/identi_card/5', timeoutMs: 55000, output: 'json' },
	identiCardImage1: { endpoint: '/rest/identi_card_image/1', timeoutMs: 65000, output: 'json' },
	identiCardImage2: { endpoint: '/rest/identi_card_image/2', timeoutMs: 65000, output: 'json' },
	identiCardImage3: { endpoint: '/rest/identi_card_image/3', timeoutMs: 65000, output: 'json' },
	identiCardImage4: { endpoint: '/rest/identi_card_image/4', timeoutMs: 65000, output: 'json' },
	identiCardImage5: { endpoint: '/rest/identi_card_image/5', timeoutMs: 65000, output: 'json' },
	nameRrnAuth: { endpoint: '/rest/name_rrn_auth', timeoutMs: 50000, output: 'json' },
	paymentCardOcr: { endpoint: '/rest/payment_card_ocr', timeoutMs: 45000, output: 'json' },
	ocrIdenti1: { endpoint: '/rest/ocr_identi1', timeoutMs: 40000, output: 'json' },
	ocrIdenti2: { endpoint: '/rest/ocr_identi2', timeoutMs: 40000, output: 'json' },
	ocrIdenti3: { endpoint: '/rest/ocr_identi3', timeoutMs: 40000, output: 'json' },
	ocrIdenti4: { endpoint: '/rest/ocr_identi4', timeoutMs: 40000, output: 'json' },
	ocrIdenti5: { endpoint: '/rest/ocr_identi5', timeoutMs: 40000, output: 'json' },
	landRtPrice: { endpoint: '/rest/land_rt_price', timeoutMs: 80000, output: 'json' },
	requestPccc: { endpoint: '/rest/req_pccc', timeoutMs: 35000, output: 'json' },
	getCarFlooding: { endpoint: '/rest/get_car_flooding', timeoutMs: 35000, output: 'json' },
	getCarScrap: { endpoint: '/rest/get_car_scrap', timeoutMs: 35000, output: 'json' },
	vehicleParts: { endpoint: '/rest/vehicle_parts', timeoutMs: 35000, output: 'json' },
	vehiclePart: { endpoint: '/rest/vehicle_part', timeoutMs: 35000, output: 'json' },
	vehiclePartFit: { endpoint: '/rest/vehicle_part_fit', timeoutMs: 35000, output: 'json' },
	emailRiskBatch: { endpoint: '/rest/email_risk_batch', timeoutMs: 35000, output: 'json', json: true },
	checkSpamNumber: { endpoint: '/rest/check_spam_number', timeoutMs: 35000, output: 'json' },
	info: { endpoint: '/rest/info', timeoutMs: 55000, output: 'json' },
	debarredCompany: { endpoint: '/rest/debarred_company', timeoutMs: 35000, output: 'json' },
	landInfo: { endpoint: '/rest/land_info', timeoutMs: 35000, output: 'json' },
	taxCertVerify: { endpoint: '/rest/tax_cert_verify', timeoutMs: 35000, output: 'json' },
	taxInvoiceThirdPartyCheck: { endpoint: '/rest/tax_invoice_third_party_check', timeoutMs: 35000, output: 'json' },
	stdPriceCommercial: { endpoint: '/rest/std_price_commercial', timeoutMs: 35000, output: 'json' },
	buildingStdValue: { endpoint: '/rest/building_std_value', timeoutMs: 65000, output: 'json' },
	houseMarketValue: { endpoint: '/rest/house_market_value', timeoutMs: 35000, output: 'json' },
	propertyTradeCases: { endpoint: '/rest/property_trade_cases', timeoutMs: 35000, output: 'json' },
	geoSiteScore: { endpoint: '/rest/geo_site_score', timeoutMs: 35000, output: 'json' },
	geoAddressCleanup: { endpoint: '/rest/geo_address_cleanup', timeoutMs: 35000, output: 'json' },
	requestBuildingRegister: { endpoint: '/rest/req_building_register', timeoutMs: 35000, output: 'json' },
	requestCashReceiptIssue: { endpoint: '/rest/req_cash_receipt_issue', timeoutMs: 35000, output: 'json' },
	requestCashReceiptCancel: { endpoint: '/rest/req_cash_receipt_cancel', timeoutMs: 35000, output: 'json' },
	requestCashReceiptAmend: { endpoint: '/rest/req_cash_receipt_amend', timeoutMs: 35000, output: 'json' },
	requestCashReceiptList: { endpoint: '/rest/req_cash_receipt_list', timeoutMs: 35000, output: 'json' },
	requestIncomeByPayer: { endpoint: '/rest/req_income_by_payer', timeoutMs: 35000, output: 'json' },
	requestIncomeDataCheck: { endpoint: '/rest/req_income_data_check', timeoutMs: 35000, output: 'json' },
	requestTaxPaymentHistory: { endpoint: '/rest/req_tax_payment_history', timeoutMs: 35000, output: 'json' },
	requestKbAccountList: { endpoint: '/rest/req_kb_account_list', timeoutMs: 35000, output: 'json' },
	requestKbTransactionHistory: { endpoint: '/rest/req_kb_transaction_history', timeoutMs: 35000, output: 'json' },
	requestKbBizAccountList: { endpoint: '/rest/req_kb_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestKbBizTransactionHistory: { endpoint: '/rest/req_kb_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestIbkAccountList: { endpoint: '/rest/req_ibk_account_list', timeoutMs: 35000, output: 'json' },
	requestIbkTransactionHistory: { endpoint: '/rest/req_ibk_transaction_history', timeoutMs: 35000, output: 'json' },
	requestIbkBizAccountList: { endpoint: '/rest/req_ibk_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestIbkBizTransactionHistory: { endpoint: '/rest/req_ibk_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestHanaAccountList: { endpoint: '/rest/req_hana_account_list', timeoutMs: 35000, output: 'json' },
	requestHanaTransactionHistory: { endpoint: '/rest/req_hana_transaction_history', timeoutMs: 35000, output: 'json' },
	requestHanaBizAccountList: { endpoint: '/rest/req_hana_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestHanaBizTransactionHistory: { endpoint: '/rest/req_hana_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestNhAccountList: { endpoint: '/rest/req_nh_account_list', timeoutMs: 35000, output: 'json' },
	requestNhTransactionHistory: { endpoint: '/rest/req_nh_transaction_history', timeoutMs: 35000, output: 'json' },
	requestKbAccountDetail: { endpoint: '/rest/req_kb_account_detail', timeoutMs: 35000, output: 'json' },
	requestKbBizAccountDetail: { endpoint: '/rest/req_kb_biz_account_detail', timeoutMs: 35000, output: 'json' },
	requestIbkAccountDetail: { endpoint: '/rest/req_ibk_account_detail', timeoutMs: 35000, output: 'json' },
	requestIbkBizAccountDetail: { endpoint: '/rest/req_ibk_biz_account_detail', timeoutMs: 35000, output: 'json' },
	requestHanaAccountDetail: { endpoint: '/rest/req_hana_account_detail', timeoutMs: 35000, output: 'json' },
	requestHanaBizAccountDetail: { endpoint: '/rest/req_hana_biz_account_detail', timeoutMs: 35000, output: 'json' },
	requestNhAccountDetail: { endpoint: '/rest/req_nh_account_detail', timeoutMs: 35000, output: 'json' },
	requestKbTransferLimit: { endpoint: '/rest/req_kb_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestKbBizTransferLimit: { endpoint: '/rest/req_kb_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestIbkTransferLimit: { endpoint: '/rest/req_ibk_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestIbkBizTransferLimit: { endpoint: '/rest/req_ibk_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestHanaTransferLimit: { endpoint: '/rest/req_hana_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestHanaBizTransferLimit: { endpoint: '/rest/req_hana_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestNhTransferLimit: { endpoint: '/rest/req_nh_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestKbPassbookCopy: { endpoint: '/rest/req_kb_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestKbBizPassbookCopy: { endpoint: '/rest/req_kb_biz_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestIbkPassbookCopy: { endpoint: '/rest/req_ibk_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestIbkBizPassbookCopy: { endpoint: '/rest/req_ibk_biz_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestHanaPassbookCopy: { endpoint: '/rest/req_hana_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestHanaBizPassbookCopy: { endpoint: '/rest/req_hana_biz_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestNhPassbookCopy: { endpoint: '/rest/req_nh_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestKbBankBundle: { endpoint: '/rest/req_kb_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestKbBizBankBundle: { endpoint: '/rest/req_kb_biz_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestIbkBankBundle: { endpoint: '/rest/req_ibk_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestIbkBizBankBundle: { endpoint: '/rest/req_ibk_biz_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestHanaBankBundle: { endpoint: '/rest/req_hana_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestHanaBizBankBundle: { endpoint: '/rest/req_hana_biz_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestShinhanBizAccountList: { endpoint: '/rest/req_shinhan_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestShinhanBizTransactionHistory: { endpoint: '/rest/req_shinhan_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestShinhanBizAccountDetail: { endpoint: '/rest/req_shinhan_biz_account_detail', timeoutMs: 35000, output: 'json' },
	requestShinhanBizPassbookCopy: { endpoint: '/rest/req_shinhan_biz_passbook_copy', timeoutMs: 35000, output: 'json' },
	requestShinhanBizBankBundle: { endpoint: '/rest/req_shinhan_biz_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestNhBankBundle: { endpoint: '/rest/req_nh_bank_bundle', timeoutMs: 35000, output: 'json' },
	requestShinhanBizTransferLimit: { endpoint: '/rest/req_shinhan_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestWooriBizTransferLimit: { endpoint: '/rest/req_woori_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestNhBizTransferLimit: { endpoint: '/rest/req_nh_biz_transfer_limit', timeoutMs: 35000, output: 'json' },
	requestBccardBizCardLimit: { endpoint: '/rest/req_bccard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestShinhancardBizCardLimit: { endpoint: '/rest/req_shinhancard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestHanacardBizCardLimit: { endpoint: '/rest/req_hanacard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestHanaBizCardLimit: { endpoint: '/rest/req_hana_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestWooriBizCardLimit: { endpoint: '/rest/req_woori_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestShinhanBizCardLimit: { endpoint: '/rest/req_shinhan_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestLottecardBizCardList: { endpoint: '/rest/req_lottecard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestLottecardBizTransactionHistory: { endpoint: '/rest/req_lottecard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestLottecardBizCardLimit: { endpoint: '/rest/req_lottecard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestSamsungcardBizCardList: { endpoint: '/rest/req_samsungcard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestSamsungcardBizTransactionHistory: { endpoint: '/rest/req_samsungcard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestSamsungcardBizCardLimit: { endpoint: '/rest/req_samsungcard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestWooricardBizCardList: { endpoint: '/rest/req_wooricard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestWooricardBizTransactionHistory: { endpoint: '/rest/req_wooricard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestWooricardBizCardLimit: { endpoint: '/rest/req_wooricard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestNhcardBizCardList: { endpoint: '/rest/req_nhcard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestNhcardBizTransactionHistory: { endpoint: '/rest/req_nhcard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestNhcardBizCardLimit: { endpoint: '/rest/req_nhcard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestHyundaicardBizCardList: { endpoint: '/rest/req_hyundaicard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestHyundaicardBizTransactionHistory: { endpoint: '/rest/req_hyundaicard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestHyundaicardBizCardLimit: { endpoint: '/rest/req_hyundaicard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestWooriBizAccountList: { endpoint: '/rest/req_woori_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestWooriBizTransactionHistory: { endpoint: '/rest/req_woori_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestWooriBizAccountDetail: { endpoint: '/rest/req_woori_biz_account_detail', timeoutMs: 35000, output: 'json' },
	requestNhBizAccountList: { endpoint: '/rest/req_nh_biz_account_list', timeoutMs: 35000, output: 'json' },
	requestNhBizTransactionHistory: { endpoint: '/rest/req_nh_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestKbcardBizCardList: { endpoint: '/rest/req_kbcard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestKbcardBizCardLimit: { endpoint: '/rest/req_kbcard_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestKbcardBizCardDetail: { endpoint: '/rest/req_kbcard_biz_card_detail', timeoutMs: 35000, output: 'json' },
	requestKbcardBizTransactionHistory: { endpoint: '/rest/req_kbcard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestKbcardBizTransactionDetail: { endpoint: '/rest/req_kbcard_biz_transaction_detail', timeoutMs: 35000, output: 'json' },
	requestKbcardBizStatement: { endpoint: '/rest/req_kbcard_biz_statement', timeoutMs: 35000, output: 'json' },
	requestKbcardBizNextPayment: { endpoint: '/rest/req_kbcard_biz_next_payment', timeoutMs: 35000, output: 'json' },
	requestKbcardBizOverdue: { endpoint: '/rest/req_kbcard_biz_overdue', timeoutMs: 35000, output: 'json' },
	requestKbcardBizMonthlyUsage: { endpoint: '/rest/req_kbcard_biz_monthly_usage', timeoutMs: 35000, output: 'json' },
	requestKbcardBizSlipHistory: { endpoint: '/rest/req_kbcard_biz_slip_history', timeoutMs: 35000, output: 'json' },
	requestHanacardBizStatement: { endpoint: '/rest/req_hanacard_biz_statement', timeoutMs: 35_000, output: 'json' },
	requestHanacardBizNextPayment: { endpoint: '/rest/req_hanacard_biz_next_payment', timeoutMs: 35_000, output: 'json' },
	requestHanacardBizOverdue: { endpoint: '/rest/req_hanacard_biz_overdue', timeoutMs: 35_000, output: 'json' },
	requestHanacardBizMonthlyUsage: { endpoint: '/rest/req_hanacard_biz_monthly_usage', timeoutMs: 35_000, output: 'json' },
	requestHanacardBizSlipHistory: { endpoint: '/rest/req_hanacard_biz_slip_history', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizStatement: { endpoint: '/rest/req_shinhancard_biz_statement', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizNextPayment: { endpoint: '/rest/req_shinhancard_biz_next_payment', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizOverdue: { endpoint: '/rest/req_shinhancard_biz_overdue', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizMonthlyUsage: { endpoint: '/rest/req_shinhancard_biz_monthly_usage', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizSlipHistory: { endpoint: '/rest/req_shinhancard_biz_slip_history', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizStatement: { endpoint: '/rest/req_lottecard_biz_statement', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizNextPayment: { endpoint: '/rest/req_lottecard_biz_next_payment', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizOverdue: { endpoint: '/rest/req_lottecard_biz_overdue', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizMonthlyUsage: { endpoint: '/rest/req_lottecard_biz_monthly_usage', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizSlipHistory: { endpoint: '/rest/req_lottecard_biz_slip_history', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizStatement: { endpoint: '/rest/req_wooricard_biz_statement', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizNextPayment: { endpoint: '/rest/req_wooricard_biz_next_payment', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizOverdue: { endpoint: '/rest/req_wooricard_biz_overdue', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizMonthlyUsage: { endpoint: '/rest/req_wooricard_biz_monthly_usage', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizSlipHistory: { endpoint: '/rest/req_wooricard_biz_slip_history', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizStatement: { endpoint: '/rest/req_nhcard_biz_statement', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizNextPayment: { endpoint: '/rest/req_nhcard_biz_next_payment', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizOverdue: { endpoint: '/rest/req_nhcard_biz_overdue', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizMonthlyUsage: { endpoint: '/rest/req_nhcard_biz_monthly_usage', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizSlipHistory: { endpoint: '/rest/req_nhcard_biz_slip_history', timeoutMs: 35_000, output: 'json' },
	requestHanacardBizTransactionDetail: { endpoint: '/rest/req_hanacard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizTransactionDetail: { endpoint: '/rest/req_shinhancard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestLottecardBizTransactionDetail: { endpoint: '/rest/req_lottecard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestWooricardBizTransactionDetail: { endpoint: '/rest/req_wooricard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestNhcardBizTransactionDetail: { endpoint: '/rest/req_nhcard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestBccardBizTransactionDetail: { endpoint: '/rest/req_bccard_biz_transaction_detail', timeoutMs: 35_000, output: 'json' },
	requestWetaxHistory: { endpoint: '/rest/req_wetax_history', timeoutMs: 35_000, output: 'json' },
	requestNhBizAccountDetail: { endpoint: '/rest/req_nh_biz_account_detail', timeoutMs: 35_000, output: 'json' },
	requestNhBizPassbookCopy: { endpoint: '/rest/req_nh_biz_passbook_copy', timeoutMs: 35_000, output: 'json' },
	requestWooriBizPassbookCopy: { endpoint: '/rest/req_woori_biz_passbook_copy', timeoutMs: 35_000, output: 'json' },
	requestNhBizForeignAccountList: { endpoint: '/rest/req_nh_biz_foreign_account_list', timeoutMs: 35_000, output: 'json' },
	requestNhBizLoanAccountList: { endpoint: '/rest/req_nh_biz_loan_account_list', timeoutMs: 35_000, output: 'json' },
	requestWooriBizForeignAccountList: { endpoint: '/rest/req_woori_biz_foreign_account_list', timeoutMs: 35_000, output: 'json' },
	requestWooriBizLoanAccountList: { endpoint: '/rest/req_woori_biz_loan_account_list', timeoutMs: 35_000, output: 'json' },
	requestNhBizBankBundle: { endpoint: '/rest/req_nh_biz_bank_bundle', timeoutMs: 35_000, output: 'json' },
	requestWooriBizBankBundle: { endpoint: '/rest/req_woori_biz_bank_bundle', timeoutMs: 35_000, output: 'json' },
	requestBccardBizCardList: { endpoint: '/rest/req_bccard_biz_card_list', timeoutMs: 35_000, output: 'json' },
	requestBccardBizTransactionHistory: { endpoint: '/rest/req_bccard_biz_transaction_history', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizCardList: { endpoint: '/rest/req_shinhancard_biz_card_list', timeoutMs: 35_000, output: 'json' },
	requestShinhancardBizTransactionHistory: { endpoint: '/rest/req_shinhancard_biz_transaction_history', timeoutMs: 35_000, output: 'json' },
	requestPkgCorporateLoanCheck: { endpoint: '/rest/req_pkg_corporate_loan_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgPhoneSaleCheck: { endpoint: '/rest/req_pkg_phone_sale_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgPhoneRecycleCheck: { endpoint: '/rest/req_pkg_phone_recycle_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgRentalCustomerCheck: { endpoint: '/rest/req_pkg_rental_customer_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgRentalInstallCheck: { endpoint: '/rest/req_pkg_rental_install_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgSellerOnboardingCheck: { endpoint: '/rest/req_pkg_seller_onboarding_check', timeoutMs: 35_000, output: 'json', json: true },
	requestPkgRentalBizCheck: { endpoint: '/rest/req_pkg_rental_biz_check', timeoutMs: 35_000, output: 'json', json: true },
	scourtCase: { endpoint: '/rest/scourt_case', timeoutMs: 65_000, output: 'json' },
	requestHanaBizCardList: { endpoint: '/rest/req_hana_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestHanaBizCardTransactionHistory: { endpoint: '/rest/req_hana_biz_card_transaction_history', timeoutMs: 35000, output: 'json' },
	requestHanacardBizCardList: { endpoint: '/rest/req_hanacard_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestHanacardBizTransactionHistory: { endpoint: '/rest/req_hanacard_biz_transaction_history', timeoutMs: 35000, output: 'json' },
	requestShinhanBizCardList: { endpoint: '/rest/req_shinhan_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestShinhanBizCardTransactionHistory: { endpoint: '/rest/req_shinhan_biz_card_transaction_history', timeoutMs: 35000, output: 'json' },
	requestWooriBizCardList: { endpoint: '/rest/req_woori_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestIbkBizCardList: { endpoint: '/rest/req_ibk_biz_card_list', timeoutMs: 35000, output: 'json' },
	requestIbkBizCardLimit: { endpoint: '/rest/req_ibk_biz_card_limit', timeoutMs: 35000, output: 'json' },
	requestIbkBizCardTransactionHistory: { endpoint: '/rest/req_ibk_biz_card_transaction_history', timeoutMs: 35000, output: 'json' },
	requestIbkBizCardTransactionDetail: { endpoint: '/rest/req_ibk_biz_card_transaction_detail', timeoutMs: 35000, output: 'json' },
	requestIbkBizMonthlyUsage: { endpoint: '/rest/req_ibk_biz_monthly_usage', timeoutMs: 35000, output: 'json' },
	requestIbkBizNextPayment: { endpoint: '/rest/req_ibk_biz_next_payment', timeoutMs: 35000, output: 'json' },
	requestIbkBizStatement: { endpoint: '/rest/req_ibk_biz_statement', timeoutMs: 35000, output: 'json' },
	requestIbkBizOverdue: { endpoint: '/rest/req_ibk_biz_overdue', timeoutMs: 35000, output: 'json' },
	requestIbkBizSlipHistory: { endpoint: '/rest/req_ibk_biz_slip_history', timeoutMs: 35000, output: 'json' },
	requestIbkBizTransitHistory: { endpoint: '/rest/req_ibk_biz_transit_history', timeoutMs: 35000, output: 'json' },
	requestLocalTaxPayment: { endpoint: '/rest/req_local_tax_payment', timeoutMs: 35000, output: 'json' },
	requestPolicePenalty: { endpoint: '/rest/req_police_penalty', timeoutMs: 35000, output: 'json' },
	requestMortgageLoan: { endpoint: '/rest/req_mortgage_loan', timeoutMs: 35000, output: 'json' },
	requestHousingRefundBalance: { endpoint: '/rest/req_housing_refund_balance', timeoutMs: 35000, output: 'json' },
	requestHousingPensionBalance: { endpoint: '/rest/req_housing_pension_balance', timeoutMs: 35000, output: 'json' },
	requestHousingLoanStage: { endpoint: '/rest/req_housing_loan_stage', timeoutMs: 35000, output: 'json' },
	requestMortgageApplication: { endpoint: '/rest/req_mortgage_application', timeoutMs: 35000, output: 'json' },
	requestParkingFineTarget: { endpoint: '/rest/req_parking_fine_target', timeoutMs: 35000, output: 'json' },
	requestConfirmVerify: { endpoint: '/rest/req_confirm_verify', timeoutMs: 35000, output: 'json' },
	requestPowerBill: { endpoint: '/rest/req_power_bill', timeoutMs: 35000, output: 'json' },
	requestMilitaryServiceCert: { endpoint: '/rest/req_military_service_cert', timeoutMs: 35000, output: 'json' },
	requestDriverCareerCert: { endpoint: '/rest/req_driver_career_cert', timeoutMs: 35000, output: 'json' },
	requestLocalTaxClearanceCert: { endpoint: '/rest/req_local_tax_clearance_cert', timeoutMs: 35000, output: 'json' },
	requestBuildingRegisterCho: { endpoint: '/rest/req_building_register_cho', timeoutMs: 35000, output: 'json' },
	requestLandRegister: { endpoint: '/rest/req_land_register', timeoutMs: 35000, output: 'json' },
	requestCadastralMap: { endpoint: '/rest/req_cadastral_map', timeoutMs: 35000, output: 'json' },
	requestForestMap: { endpoint: '/rest/req_forest_map', timeoutMs: 35000, output: 'json' },
	requestTaxReturnPdf: { endpoint: '/rest/req_tax_return_pdf', timeoutMs: 35000, output: 'json' },
	requestBusinessSales: { endpoint: '/rest/req_business_sales', timeoutMs: 35000, output: 'json' },
	requestBusinessPurchase: { endpoint: '/rest/req_business_purchase', timeoutMs: 35000, output: 'json' },
	requestEtaxSalesList: { endpoint: '/rest/req_etax_sales_list', timeoutMs: 35000, output: 'json' },
	requestEtaxPurchaseList: { endpoint: '/rest/req_etax_purchase_list', timeoutMs: 35000, output: 'json' },
	requestEtaxSalesSummary: { endpoint: '/rest/req_etax_sales_summary', timeoutMs: 35000, output: 'json' },
	requestEtaxPurchaseSummary: { endpoint: '/rest/req_etax_purchase_summary', timeoutMs: 35000, output: 'json' },
	requestEtaxStats: { endpoint: '/rest/req_etax_stats', timeoutMs: 35000, output: 'json' },
	requestEtaxClientList: { endpoint: '/rest/req_etax_client_list', timeoutMs: 35000, output: 'json' },
	requestEtaxItemList: { endpoint: '/rest/req_etax_item_list', timeoutMs: 35000, output: 'json' },
	requestEtaxIssue: { endpoint: '/rest/req_etax_issue', timeoutMs: 35000, output: 'json' },
	requestEtaxAmend: { endpoint: '/rest/req_etax_amend', timeoutMs: 35000, output: 'json' },
	requestEtaxStatus: { endpoint: '/rest/req_etax_status', timeoutMs: 35000, output: 'json' },
	requestVehicleHistory: { endpoint: '/rest/req_vehicle_history', timeoutMs: 35000, output: 'json' },
	requestIncomeBundle: { endpoint: '/rest/req_income_bundle', timeoutMs: 35000, output: 'json' },
	requestTaxBundle: { endpoint: '/rest/req_tax_bundle', timeoutMs: 35000, output: 'json' },
	requestHousingBundle: { endpoint: '/rest/req_housing_bundle', timeoutMs: 35000, output: 'json' },
	requestLicenseBundle: { endpoint: '/rest/req_license_bundle', timeoutMs: 35000, output: 'json' },
	krasReportJobsCreate: { endpoint: '/rest/kras_report_jobs', timeoutMs: 35000, output: 'json' },
	krasReportJobsStatus: { endpoint: '/rest/kras_report_jobs/status', timeoutMs: 35000, output: 'json' },
	krasReportJobsPdf: { endpoint: '/rest/kras_report_jobs/pdf', timeoutMs: 35000, output: 'auto', filename: 'kras_report_jobs_pdf' },
	irosMonitorRegister: { endpoint: '/rest/iros_monitor', timeoutMs: 65000, output: 'json' },
	irosMonitorStatus: { endpoint: '/rest/iros_monitor/status', timeoutMs: 35000, output: 'json' },
	irosMonitorChanged: { endpoint: '/rest/iros_monitor/changed', timeoutMs: 35000, output: 'json' },
	irosMonitorList: { endpoint: '/rest/iros_monitor/list', timeoutMs: 35000, output: 'json' },
	bizSearch: { endpoint: '/rest/biz_search', timeoutMs: 35000, output: 'json' },
	reverseIp: { endpoint: '/rest/reverse_ip', timeoutMs: 40000, output: 'json' },
	ipHistory: { endpoint: '/rest/ip_history', timeoutMs: 40000, output: 'json' },
	urlHtml: { endpoint: '/rest/url_html', timeoutMs: 80000, output: 'json' },
	urlSimilarity: { endpoint: '/rest/url_similarity', timeoutMs: 80000, output: 'json' },
	googleLensSearch: { endpoint: '/rest/google_lens_search', timeoutMs: 40000, output: 'json' },
	crawlYoutube: { endpoint: '/rest/crawl_youtube', timeoutMs: 50000, output: 'json' },
	urlToMarkdown: { endpoint: '/rest/url_to_markdown', timeoutMs: 90000, output: 'json' },
	webCaptureExtract: { endpoint: '/rest/web_capture_extract', timeoutMs: 90000, output: 'json' },
	stt: { endpoint: '/rest/stt', timeoutMs: 605000, output: 'json' },
	voiceChange: { endpoint: '/rest/voice_change', timeoutMs: 35000, output: 'auto', filename: 'voice_change' },
	faceBlur: { endpoint: '/rest/face_blur', timeoutMs: 40000, output: 'auto', filename: 'face_blur' },
	pdfToDocx: { endpoint: '/rest/pdf_to_docx', timeoutMs: 65000, output: 'auto', filename: 'pdf_to_docx' },
	pdfToImage: { endpoint: '/rest/pdf_to_image', timeoutMs: 65000, output: 'auto', filename: 'pdf_to_image' },
	pdfMerge: { endpoint: '/rest/pdf_merge', timeoutMs: 65000, output: 'auto', filename: 'pdf_merge' },
	docxToPdf: { endpoint: '/rest/docx_to_pdf', timeoutMs: 125000, output: 'auto', filename: 'docx_to_pdf' },
	fileConvert: { endpoint: '/rest/file_convert', timeoutMs: 125000, output: 'auto', filename: 'file_convert' },
	hwpToPdf: { endpoint: '/rest/hwp_to_pdf', timeoutMs: 125000, output: 'auto', filename: 'hwp_to_pdf' },
	fileToMarkdown: { endpoint: '/rest/file_to_markdown', timeoutMs: 125000, output: 'json' },
	fileConvertFormats: { endpoint: '/rest/file_convert/formats', timeoutMs: 35000, output: 'json', method: 'GET' },
	base64ToImage: { endpoint: '/rest/base64_to_image', timeoutMs: 35000, output: 'auto', filename: 'base64_to_image' },
	setWatermark: { endpoint: '/rest/set_watermark', timeoutMs: 35000, output: 'auto', filename: 'set_watermark' },
	getWatermark: { endpoint: '/rest/get_watermark', timeoutMs: 35000, output: 'json' },
	drawWatermarkPdf: { endpoint: '/rest/draw_watermark_pdf', timeoutMs: 35000, output: 'auto', filename: 'draw_watermark_pdf' },
	drawWatermarkImage: { endpoint: '/rest/draw_watermark_image', timeoutMs: 35000, output: 'auto', filename: 'draw_watermark_image' },
	removeWatermarkImage: { endpoint: '/rest/remove_watermark_image', timeoutMs: 75000, output: 'auto', filename: 'remove_watermark_image' },
	removeWatermarkPdf: { endpoint: '/rest/remove_watermark_pdf', timeoutMs: 135000, output: 'auto', filename: 'remove_watermark_pdf' },
	removeWatermarkVideo: { endpoint: '/rest/remove_watermark_video', timeoutMs: 315000, output: 'auto', filename: 'remove_watermark_video' },
	nsfwDetection: { endpoint: '/rest/nsfw_detection', timeoutMs: 40000, output: 'json' },
	imageSimilarity: { endpoint: '/rest/image_similarity', timeoutMs: 40000, output: 'json' },
	videoToMp3: { endpoint: '/rest/video_to_mp3', timeoutMs: 65000, output: 'auto', filename: 'video_to_mp3' },
	extractVideoThumbnail: { endpoint: '/rest/extract_video_thumbnail', timeoutMs: 65000, output: 'auto', filename: 'extract_video_thumbnail' },
	wordCloud: { endpoint: '/rest/word_cloud', timeoutMs: 80000, output: 'auto', filename: 'word_cloud' },
	faceDetection: { endpoint: '/rest/face_detection', timeoutMs: 40000, output: 'json' },
	kycVerify: { endpoint: '/rest/kyc_verify', timeoutMs: 95000, output: 'json' },
	llmModels: { endpoint: '/rest/llm/models', timeoutMs: 35000, output: 'json' },
	llmChat: { endpoint: '/rest/llm/chat', timeoutMs: 620000, output: 'json' },
	imageBatchStatus: { endpoint: '/rest/image-generation/jobs/:job_id', timeoutMs: 35000, output: 'json', method: 'GET' },
	imageBatchResult: { endpoint: '/rest/image-generation/jobs/:job_id/images/:index', timeoutMs: 35000, output: 'auto', filename: 'image_batch_result', method: 'GET' },
	llmSessions: { endpoint: '/rest/llm/sessions/create', timeoutMs: 35000, output: 'json' },
	textPronunciation: { endpoint: '/rest/llm/text_pronunciation', timeoutMs: 140000, output: 'json' },
});

const SERVICES = Object.freeze(Object.fromEntries(
	Object.entries(SERVICE_DEFINITIONS).map(([name, definition]) => [
		name,
		Object.freeze({ endpoint: definition.endpoint, output: definition.output })
	])
));

function normalizeSubagentId(value,prefix){if(typeof value!=='string'||!new RegExp('^'+prefix+'_[a-f0-9]{32}$').test(value))throw new TypeError('Invalid subagent identifier.');return value;}
function redact(value, apiKey) {
	let text = String(value || '');
	if (apiKey) text = text.split(apiKey).join('***');
	return text.replace(/(Authorization\s*:\s*Bearer\s*)\S+/gi, '$1***').replace(/(CL_AUTH_KEY\s*[:=]\s*)\S+/gi, '$1***');
}

// SNS 프로필 입력: 주소면 url, 아니면 username 으로 보낸다.
function profileInput(value) {
	const text = requiredString('usernameOrUrl', value, 2048);
	return /^https?:\/\//i.test(text) ? { url: text } : { username: text.replace(/^@/, '') };
}

// 아마존 상품 입력: 주소면 url, 10자리 ASIN 이면 asin 으로 보낸다.
function amazonInput(value) {
	const text = requiredString('urlOrAsin', value, 2048);
	return /^https?:\/\//i.test(text) ? { url: text } : { asin: text.toUpperCase() };
}

// 쿠팡 상품 입력: 주소면 url, 상품 번호면 product_id 로 보낸다.
function coupangInput(value) {
	const text = requiredString('urlOrProductId', value, 2048);
	return /^https?:\/\//i.test(text) ? { url: text } : { product_id: text };
}

// 네이버 브랜드스토어 상품 입력: 상품 주소만 받는다.
function naverInput(value) {
	return { url: requiredString('url', value, 2048) };
}

function webUrl(name, value) {
	const text = requiredString(name, value, 2000);
	if (!/^https?:\/\//i.test(text)) throw new TypeError(`${name} must be an http(s) URL.`);
	return text;
}

function webKeyword(name, value) {
	return requiredString(name, value, 100);
}

function webList(name, value, max) {
	return nonEmptyList(name, value, max).map(function (item, index) {
		return webUrl(`${name}[${index}]`, item);
	});
}

// 웹 데이터 선택 입력: camelCase 옵션을 서버 필드(snake_case)로 바꾼다.
function webOptions(options) {
	const config = options || {};
	const out = {};
	const map = {
		formats: 'formats', onlyMainContent: 'only_main_content', maxChars: 'max_chars',
		maxAgeMs: 'max_age_ms', includeTags: 'include_tags', excludeTags: 'exclude_tags',
		javascript: 'javascript', waitMs: 'wait_ms', limit: 'limit', search: 'search',
		format: 'format', maxLinks: 'max_links', sameOrigin: 'same_origin',
		timeoutMs: 'timeout_ms', previousText: 'previous_text', previousUrl: 'previous_url',
		currentText: 'current_text', previousPrice: 'previous_price', selector: 'selector',
		prompt: 'prompt', sources: 'sources', maxDepth: 'max_depth',
		actions: 'actions', mobile: 'mobile', waitFor: 'wait_for', removeBase64Images: 'remove_base64_images',
		jsonOptions: 'json_options', storeInCache: 'store_in_cache', includePaths: 'include_paths',
		excludePaths: 'exclude_paths', ignoreQueryParameters: 'ignore_query_parameters',
		allowExternalLinks: 'allow_external_links', delay: 'delay', enableWebSearch: 'enable_web_search',
		// 2026-12-14: 광고 제거·iframe 펼치기·선택자 제거·전달 헤더, 검색 본문 함께 받기, llms.txt·딥 리서치 옵션.
		blockAds: 'block_ads', withIframe: 'with_iframe', removeSelector: 'remove_selector', headers: 'headers',
		withContent: 'with_content', scrapeLimit: 'scrape_limit', maxUrls: 'max_urls', showFullText: 'show_full_text',
		analysisPrompt: 'analysis_prompt'
	};
	for (const [key, field] of Object.entries(map)) {
		if (config[key] !== undefined) out[field] = config[key];
	}
	return out;
}

// LinkedIn 입력: 프로필(/in/), 회사(/company/), 채용공고(/jobs/view/) 주소.
function linkedinInput(value) {
	return { url: requiredString('url', value, 2048) };
}

function requiredString(name, value, maxLength) {
	if (typeof value !== 'string' || !value.trim()) {
		throw new TypeError(`${name} must be a non-empty string.`);
	}
	const normalized = value.trim();
	if (maxLength && normalized.length > maxLength) {
		throw new RangeError(`${name} must not exceed ${maxLength} characters.`);
	}
	return normalized;
}

// 서명·도장은 data URL 만 받는다(서버가 PNG·JPEG 300KB 이하만 문서에 넣는다).
function formImage(name, value, prefix) {
	if (value === undefined) return undefined;
	const label = prefix + name;
	const text = requiredString(label, value, 420000);
	if (!/^data:image\/(?:png|jpeg);base64,/.test(text)) {
		throw new TypeError(`${label} must be a PNG or JPEG data URL.`);
	}
	return text;
}

function buildFormPayload(form, options, prefix) {
	const config = options || {};
	const head = prefix || '';
	const payload = { form: requiredString(head + 'form', form) };
	if (config.text !== undefined) payload.text = requiredString(head + 'text', config.text, 5000);
	if (config.data !== undefined) {
		if (!config.data || typeof config.data !== 'object' || Array.isArray(config.data)) {
			throw new TypeError('data must be a plain object.');
		}
		payload.data = config.data;
	}
	if (config.format !== undefined) payload.format = requiredString(head + 'format', config.format);
	const signature = formImage('signature_image', config.signature_image, head);
	if (signature) payload.signature_image = signature;
	const stamp = formImage('stamp_image', config.stamp_image, head);
	if (stamp) payload.stamp_image = stamp;
	return payload;
}

function positiveInteger(name, value, defaultValue) {	if (value === undefined || value === null || value === '') return defaultValue;
	const number = Number(value);
	if (!Number.isInteger(number) || number < 1) {
		throw new RangeError(`${name} must be a positive integer.`);
	}
	return number;
}

function normalizeBusinessNumber(value) {
	const normalized = requiredString('businessNumber', value).replace(/-/g, '');
	if (!/^\d{10}$/.test(normalized)) {
		throw new TypeError('businessNumber must contain exactly 10 digits.');
	}
	return normalized;
}

const BID_BIZ_TYPES = ['물품', '공사', '용역', '외자'];
const RTMS_PROPERTY_TYPES = ['apt', 'rh', 'sh', 'offi'];

// 입찰공고·낙찰 조회 입력. bizType·기간·공고번호·업종코드·페이지를 정규화한다.
function bidQueryInput(options) {
	const config = options || {};
	const input = {};
	if (config.bizType !== undefined) {
		if (!BID_BIZ_TYPES.includes(config.bizType)) {
			throw new TypeError('bizType must be one of 물품, 공사, 용역, 외자.');
		}
		input.bizType = config.bizType;
	}
	for (const key of ['startDate', 'endDate']) {
		if (config[key] === undefined) continue;
		const digits = requiredString(key, config[key], 12).replace(/[^0-9]/g, '');
		if (digits.length !== 8 && digits.length !== 12) {
			throw new TypeError(`${key} must be YYYYMMDD or YYYYMMDDHHMM.`);
		}
		input[key] = digits;
	}
	if (config.bidNtceNo !== undefined) {
		input.bidNtceNo = requiredString('bidNtceNo', config.bidNtceNo, 20).replace(/[^0-9]/g, '');
	}
	if (config.indstrytyCd !== undefined) {
		input.indstrytyCd = requiredString('indstrytyCd', config.indstrytyCd, 10).replace(/[^0-9]/g, '');
	}
	if (config.pageNo !== undefined) input.pageNo = positiveInteger('pageNo', config.pageNo);
	if (config.numOfRows !== undefined) input.numOfRows = positiveInteger('numOfRows', config.numOfRows);
	return input;
}

// 실거래 분석 입력. 지역코드 5자리와 계약년월 6자리를 요구한다.
function rtmsQueryInput(lawdCd, dealYmd, options) {
	const code = requiredString('lawdCd', lawdCd, 5).replace(/[^0-9]/g, '');
	if (!/^\d{5}$/.test(code)) throw new TypeError('lawdCd must contain exactly 5 digits.');
	const month = requiredString('dealYmd', dealYmd, 6).replace(/[^0-9]/g, '');
	if (!/^\d{6}$/.test(month)) throw new TypeError('dealYmd must be YYYYMM.');
	const config = options || {};
	const input = { lawdCd: code, dealYmd: month };
	if (config.propertyType !== undefined) {
		if (!RTMS_PROPERTY_TYPES.includes(config.propertyType)) {
			throw new TypeError('propertyType must be one of apt, rh, sh, offi.');
		}
		input.propertyType = config.propertyType;
	}
	if (config.pageNo !== undefined) input.pageNo = positiveInteger('pageNo', config.pageNo);
	if (config.numOfRows !== undefined) input.numOfRows = positiveInteger('numOfRows', config.numOfRows);
	return input;
}

function normalizeUrl(value) {
	const input = requiredString('url', value);
	let parsed;
	try {
		parsed = new URL(input);
	} catch {
		throw new TypeError('url must be a valid HTTP or HTTPS URL.');
	}
	if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
		throw new TypeError('url must use HTTP or HTTPS.');
	}
	return parsed.toString();
}

function normalizeTtsJobId(value) {
	const jobId = requiredString('jobId', value);
	if (!/^[a-f0-9]{32}$/.test(jobId)) throw new TypeError('jobId must be a 32-character lowercase hexadecimal string.');
	return jobId;
}

function normalizeTtsVoice(value) {
	const voiceId = requiredString('voiceId', value, 160);
	if (TTS_VOICE_ID_SET.has(voiceId)) throw new RangeError('This voiceId has retired. Select a current Gemini voice with listGeminiTtsVoices().');
	return voiceId;
}

function normalizeAuthProvider(value) {
	const provider = requiredString('authProvider', value).toLowerCase();
	if (!AUTH_PROVIDER_SET.has(provider)) throw new RangeError('authProvider must be one of the supported simple-auth providers.');
	return provider;
}

function normalizeBirthDate(value) {
	const birthDate = requiredString('birthDate', value);
	if (!/^(18|19|20)\d{6}$/.test(birthDate)) throw new TypeError('birthDate must be 8 digits (YYYYMMDD).');
	return birthDate;
}

function normalizeKoreanMobile(value) {
	const phone = requiredString('phone', value).replace(/[^0-9]/g, '');
	if (!/^01[0-9]{8,9}$/.test(phone)) throw new TypeError('phone must be a Korean mobile number (digits only).');
	return phone;
}

function normalizeTransactionId(value) {
	const transactionId = requiredString('transactionId', value);
	if (!/^[a-f0-9]{32}$/.test(transactionId)) throw new TypeError('transactionId must be a 32-character lowercase hexadecimal string.');
	return transactionId;
}

// 2026-12-15 범용·신규 상품 공용 입력 정리. 객체만 받고 함수·심볼은 버린다.
const CALL_OPTION_KEYS = Object.freeze(['timeoutMs', 'idempotencyKey']);
function plainParams(params) {
	if (params === undefined || params === null) return {};
	if (typeof params !== 'object' || Array.isArray(params)) throw new TypeError('params must be an object.');
	const out = {};
	for (const key of Object.keys(params)) {
		const value = params[key];
		if (value === undefined || typeof value === 'function' || typeof value === 'symbol') continue;
		out[key] = value;
	}
	return out;
}
function callOptions(options) {
	if (options === undefined || options === null) return undefined;
	if (typeof options !== 'object' || Array.isArray(options)) throw new TypeError('options must be an object.');
	const out = {};
	for (const key of CALL_OPTION_KEYS) if (options[key] !== undefined) out[key] = options[key];
	if (out.timeoutMs !== undefined) out.timeoutMs = positiveInteger('timeoutMs', out.timeoutMs);
	return out;
}
// 승인형 상품: 간편인증(name·birthDate·phone·authProvider) 또는 공동인증서(certificate) 입력에 상품별 추가 입력을 더한다.
const APPROVAL_AUTH_KEYS = new Set(['name', 'birthDate', 'phone', 'authProvider', 'certificate']);
function approvalInput(input, allowCertificate, needsAuth) {
	const config = plainParams(input);
	const hasAuth = Object.keys(config).some((key) => APPROVAL_AUTH_KEYS.has(key) && config[key] !== undefined);
	const payload = needsAuth || hasAuth ? dataRequestInput(config, allowCertificate) : {};
	for (const key of Object.keys(config)) if (!APPROVAL_AUTH_KEYS.has(key)) payload[key] = config[key];
	return payload;
}
const SERVICE_TYPE_PATTERN = /^[a-z][a-z0-9_]{1,80}(?:\/[0-9]{1,2})?$/;


function normalizeYearMonth(name, value) {
	if (value === undefined || value === null || value === '') return undefined;
	const text = requiredString(name, value);
	if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) throw new TypeError(`${name} must be in YYYY-MM format.`);
	return text;
}

// 국민연금 증명서 발급 9종의 입력. 공통(purpose·pdf·format)에 상품별 입력(extra)을 더한다.
// 불리언은 폼 글자 'true'/'false' 로 보낸다. 비어 있으면 보내지 않아 서버 기본값을 쓴다.
function optionalBoolean(name, value) {
	if (value === undefined || value === null || value === '') return undefined;
	if (typeof value !== 'boolean') throw new TypeError(`${name} must be a boolean.`);
	return value ? 'true' : 'false';
}

function optionalYear(name, value) {
	if (value === undefined || value === null || value === '') return undefined;
	const text = String(value);
	if (!/^\d{4}$/.test(text)) throw new TypeError(`${name} must be a 4-digit year.`);
	return text;
}

function npsCertPayload(input, extra) {
	const payload = dataRequestInput(input);
	const config = input || {};
	const values = {
		purpose: optionalChoice('purpose', config.purpose, ['01', '02', '03', '04']),
		pdf: optionalBoolean('pdf', config.pdf),
		format: optionalChoice('format', config.format, ['json', 'pdf', 'both'])
	};
	for (const key of extra || []) {
		if (key === 'lang') values.lang = optionalChoice('lang', config.lang, ['K', 'E']);
		else if (key === 'maskRrn') values.maskRrn = optionalBoolean('maskRrn', config.maskRrn);
		else if (key === 'workplaceNo') values.workplaceNo = config.workplaceNo === undefined || config.workplaceNo === null || config.workplaceNo === '' ? undefined : requiredString('workplaceNo', config.workplaceNo, 20);
		else values[key] = optionalYear(key, config[key]);
	}
	return Object.assign(payload, compact(values));
}

// 정해진 값 중 하나. 비어 있으면 서버 기본값을 쓰도록 보내지 않는다.
function optionalChoice(name, value, choices) {
	if (value === undefined || value === null || value === '') return undefined;
	const text = String(value);
	if (!choices.includes(text)) throw new RangeError(`${name} must be one of ${choices.join(', ')}.`);
	return text;
}

function compact(payload) {
	return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
}

// 선택 입력 객체를 받아 정해진 키만 남긴다. 값은 서버가 검증하므로 여기서는 객체 모양만 본다.
function pickOptions(name, options, keys) {
	if (options === undefined || options === null) return {};
	if (typeof options !== 'object' || Array.isArray(options)) throw new TypeError(`${name} must be an object.`);
	return compact(Object.fromEntries(keys.map(key => [key, options[key]])));
}

function nonEmptyList(name, value, max) {
	if (!Array.isArray(value) || value.length === 0) throw new TypeError(`${name} must be a non-empty array.`);
	if (value.length > max) throw new RangeError(`${name} must not have more than ${max} items.`);
	return value;
}

// 차량번호는 공백을 빼고 보낸다. 형식(예: 12가3456)은 서버가 확인한다.
// 차량번호(carNo)와 차대번호(vin) 중 하나만 받아 REST 필드로 바꾼다.
function vehicleTarget(input) {
	const config = input || {};
	const hasCar = config.carNo !== undefined && config.carNo !== null && config.carNo !== '';
	const hasVin = config.vin !== undefined && config.vin !== null && config.vin !== '';
	if (hasCar === hasVin) throw new TypeError('Provide exactly one of carNo or vin.');
	return hasCar
		? { car_no: carNumber('carNo', config.carNo) }
		: { vin: requiredString('vin', config.vin, 17).replace(/\s+/g, '').toUpperCase() };
}

// 등기 작업 번호. 접수 결과의 jobId 를 그대로 넘긴다.
function registryJobId(value) {
	return requiredString('jobId', String(value == null ? '' : value), 80);
}

function carNumber(name, value) {
	return requiredString(name, value, 16).replace(/\s+/g, '');
}

function registryCorporateTarget(input) {
	const config = input || {};
	const corp = config.corpRegNo === undefined || config.corpRegNo === '' ? '' : requiredString('corpRegNo', config.corpRegNo, 20).replace(/[^0-9]/g, '');
	const biz = config.bizNo === undefined || config.bizNo === '' ? '' : requiredString('bizNo', config.bizNo, 20).replace(/[^0-9]/g, '');
	if (!corp && !biz) throw new TypeError('corpRegNo or bizNo is required.');
	return corp ? { corp_reg_no: corp } : { biz_no: biz };
}

// 법인 등기 검색 대상. 번호가 있으면 번호로, 없으면 상호(corpName)와 관할 등기소(registryOffice)로 찾는다.
function registryCorporateSearchTarget(input) {
	const config = input || {};
	if (config.corpRegNo || config.bizNo) return registryCorporateTarget(config);
	if (config.corpName === undefined || config.corpName === '') throw new TypeError('corpRegNo, bizNo or corpName is required.');
	return compact({
		corp_name: requiredString('corpName', config.corpName, 200),
		registry_office: config.registryOffice === undefined || config.registryOffice === '' ? undefined : requiredString('registryOffice', config.registryOffice, 100)
	});
}

// 등기 검색 쪽 번호. 1~50 정수, 생략하면 서버가 1쪽을 돌려준다.
function registrySearchPage(options) {
	return optionalRangeInteger('page', (options || {}).page, 1, 50);
}

function geoTarget(input, name) {
	const config = input || {};
	if (typeof config === 'string') return { address: requiredString(name, config, 300) };
	return pickOptions(name, config, ['address', 'x', 'y', 'point', 'pnu', 'addrType', 'includeZipcode', 'radius', 'categories', 'limit']);
}

function optionalRangeInteger(name, value, min, max) {
	if (value === undefined || value === null || value === '') return undefined;
	const number = Number(value);
	if (!Number.isInteger(number) || number < min || number > max) {
		throw new RangeError(`${name} must be an integer between ${min} and ${max}.`);
	}
	return number;
}

// 재직·소득·연금·면허·건강검진 등 간편인증 기반 조회 상품의 공통 입력.
// 서버는 최상위 평면 필드명을 그대로 받으므로 여기서 만든 객체가 폼 필드 이름이 된다.
// 국세청 상품(allowCertificate)은 간편인증 대신 공동인증서로 인증할 수 있다.
// certificate 를 주면 이름·생년월일·휴대전화·인증방식은 보내지 않는다.
function dataRequestInput(input, allowCertificate) {
	const config = input || {};
	if (config.certificate !== undefined && config.certificate !== null) {
		if (!allowCertificate) throw new TypeError('certificate is supported only for National Tax Service (Hometax) products.');
		return certificateInput(config.certificate);
	}
	const payload = {
		name: requiredString('name', config.name),
		birthDate: normalizeBirthDate(config.birthDate),
		phone: normalizeKoreanMobile(config.phone),
		authProvider: normalizeAuthProvider(config.authProvider)
	};
	// PASS 인증의 통신사(telco) 등 선택 항목이 조용히 빠지지 않게 그대로 보낸다.
	for (const key of ['telco', 'certificate_id', 'auth_type']) if (config[key] !== undefined) payload[key] = config[key];
	return payload;
}

// 공동인증서 파일 한 개는 64KB 를 넘지 않는다. 서버도 같은 상한으로 거절한다.
const CERTIFICATE_FILE_MAX_BYTES = 64 * 1024;
const CERTIFICATE_PASSWORD_MAX_LENGTH = 64;
const CERTIFICATE_BUSINESS_TYPES = Object.freeze(['personal', 'corporate']);

// 인증서·개인키 파일은 Buffer·Uint8Array·ArrayBuffer 또는 base64 문자열로 받아 base64 로 보낸다.
function certificateFileInput(name, value) {
	let bytes;
	if (typeof value === 'string') {
		const text = value.replace(/\s+/g, '');
		if (!text || !/^[A-Za-z0-9+/]+={0,2}$/.test(text)) throw new TypeError(`${name} must be a Buffer, Uint8Array or base64 string.`);
		bytes = Buffer.from(text, 'base64');
	} else if (value instanceof ArrayBuffer) {
		bytes = Buffer.from(value);
	} else if (ArrayBuffer.isView(value)) {
		bytes = Buffer.from(value.buffer, value.byteOffset, value.byteLength);
	} else {
		throw new TypeError(`${name} must be a Buffer, Uint8Array or base64 string.`);
	}
	if (!bytes.length) throw new TypeError(`${name} must not be empty.`);
	if (bytes.length > CERTIFICATE_FILE_MAX_BYTES) throw new RangeError(`${name} must not exceed ${CERTIFICATE_FILE_MAX_BYTES} bytes.`);
	return bytes.toString('base64');
}

// 등록 없이 요청에 실어 보내는 공동인증서. 서버는 이번 인증에만 쓰고 보관하지 않는다.
// 비밀번호는 앞뒤 공백도 그대로 보낸다.
function certificateInput(value) {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new TypeError('certificate must be an object with certFile, keyFile and password.');
	}
	const password = value.password;
	if (typeof password !== 'string' || !password) throw new TypeError('certificate.password must be a non-empty string.');
	if (password.length > CERTIFICATE_PASSWORD_MAX_LENGTH) {
		throw new RangeError(`certificate.password must not exceed ${CERTIFICATE_PASSWORD_MAX_LENGTH} characters.`);
	}
	const payload = {
		cert_file: certificateFileInput('certificate.certFile', value.certFile),
		key_file: certificateFileInput('certificate.keyFile', value.keyFile),
		cert_password: password
	};
	if (value.businessType !== undefined && value.businessType !== null && value.businessType !== '') {
		if (!CERTIFICATE_BUSINESS_TYPES.includes(value.businessType)) {
			throw new RangeError('certificate.businessType must be personal or corporate.');
		}
		payload.business_type = value.businessType;
	}
	return payload;
}

// 세무 민원증명. 발급 조건은 REST 필드명 그대로 보낸다(서버가 최상위 평면 이름을 읽는다).
// 공통 인증 입력(name·birthDate·phone·authProvider)은 dataRequestInput 이 만든다.
const INCOME_AMOUNT_CERT_OPTIONS = Object.freeze(['year', 'use_purpose', 'submit_to', 'delivery', 'format', 'engl_yn', 'quantity', 'email', 'fax_no', 'wallet_address']);
const PENSION_CREDIT_CERT_OPTIONS = Object.freeze(['year', 'use_purpose', 'submit_to', 'delivery', 'format', 'address_open_yn', 'resno_open_yn', 'quantity', 'email', 'fax_no', 'wallet_address']);
const FACT_CERT_OPTIONS = Object.freeze(['year', 'start_month', 'end_month', 'itrf_cd', 'issuance', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);
const TAX_CLEARANCE_CERT_OPTIONS = Object.freeze(['cert_type', 'year', 'start_month', 'end_month', 'itrf_cd', 'issuance', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);
const BUSINESS_REGISTRATION_CERT_OPTIONS = Object.freeze(['business_no', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);
const VAT_TAX_BASE_CERT_OPTIONS = Object.freeze(['business_no', 'year', 'period', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);
const FINANCIAL_STATEMENT_CERT_OPTIONS = Object.freeze(['business_no', 'year', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);
const CLOSURE_CERT_OPTIONS = Object.freeze(['business_no', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address']);

// 증빙서류 묶음. 승인 한 번으로 담긴 증명을 함께 발급하며 담긴 증명이 같은 발급 입력을 공유한다.
const INCOME_CERT_BUNDLE_OPTIONS = Object.freeze(['year', 'use_purpose', 'submit_to', 'delivery', 'format', 'amount_open_yn', 'income_source_open_yn', 'withholding_all_print_yn', 'address_open_yn', 'resno_open_yn', 'quantity', 'email', 'fax_no', 'wallet_address']);
const BUSINESS_CERT_BUNDLE_OPTIONS = Object.freeze(['year', 'period', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format', 'quantity', 'email', 'fax_no', 'wallet_address', 'bind_id']);

function hometaxCertInput(input, keys) {
	const config = input || {};
	const payload = dataRequestInput(config, true);
	keys.forEach(function (key) {
		const value = config[key];
		if (value === undefined || value === null || value === '') return;
		payload[key] = String(value);
	});
	if (payload.format === undefined) payload.format = 'both';
	return payload;
}

// 사업자 증빙서류 묶음은 대표자 본인 확인을 받는다. bind_id 가 없으면 agreed=true 가 있어야
// 서버가 접수하므로, 빠진 요청은 서버를 부르기 전에 막는다.
function businessCertBundleInput(input) {
	const config = input || {};
	const payload = hometaxCertInput(config, BUSINESS_CERT_BUNDLE_OPTIONS);
	payload.business_no = normalizeBusinessNumber(config.business_no);
	if (config.agreed === true) payload.agreed = 'true';
	else if (config.agreed !== undefined && config.agreed !== false) throw new TypeError('agreed must be a boolean.');
	if (!payload.bind_id && payload.agreed !== 'true') {
		throw new TypeError('agreed must be true when bind_id is not provided.');
	}
	return payload;
}

// 주민등록표 발급은 주민등록 주소지(시도·시군구)로 처리기관을 정한다. 서버가 이 값을 필수로 본다.
function residentAddressInput(config) {
	return {
		sido: requiredString('sido', config.sido, 40),
		sigungu: requiredString('sigungu', config.sigungu, 40)
	};
}

// 등본·초본의 선택 입력. Y/N 은 서버가 그대로 해석하므로 다른 값은 보내지 않는다.
function residentOptionsInput(config, payload) {
	const purposeCd = optionalText('purposeCd', config.purposeCd, 8);
	if (purposeCd !== undefined) payload.purposeCd = purposeCd;
	const submitTarget = optionalText('submitTarget', config.submitTarget, 100);
	if (submitTarget !== undefined) payload.submitTarget = submitTarget;
	const includeAddressHistory = optionalChoice('includeAddressHistory', config.includeAddressHistory, ['Y', 'N']);
	if (includeAddressHistory !== undefined) payload.includeAddressHistory = includeAddressHistory;
	const includeHousehold = optionalChoice('includeHousehold', config.includeHousehold, ['Y', 'N']);
	if (includeHousehold !== undefined) payload.includeHousehold = includeHousehold;
	return payload;
}

// 통합 조회는 고른 상품 키를 쉼표로 이어 보낸다. 서버는 배열과 쉼표 문자열을 모두 받는다.
function bundleProductsInput(value, allowed) {
	const list = Array.isArray(value) ? value : String(value === undefined || value === null ? '' : value).split(',');
	const keys = list.map(function(item) { return String(item).trim(); }).filter(Boolean);
	if (!keys.length) throw new TypeError('products must select at least one product key.');
	keys.forEach(function(key) {
		if (!allowed.has(key)) {
			throw new RangeError(`products contains an unsupported key: ${key}.`);
		}
	});
	return Array.from(new Set(keys)).join(',');
}

function gov24BundleProductsInput(value) {
	return bundleProductsInput(value, GOV24_BUNDLE_PRODUCT_SET);
}

function vehicleRegisterInput(config) {
	const fields = { carNumber: requiredString('carNumber', config.carNumber) };
	for (const key of ['privacy', 'scope', 'ownerName', 'ownerRrno', 'admdstCd']) {
		if (config[key] !== undefined) fields[key] = requiredString(key, config[key]);
	}
	return fields;
}

// 통합 조회의 선택 입력. 서버는 최상위 평면 필드명을 그대로 읽으므로 정해진 키만 그대로 넘긴다.
function bundleOptionsInput(input, keys, allowCertificate) {
	const config = input || {};
	const payload = dataRequestInput(config, allowCertificate);
	keys.forEach(function (key) {
		const value = config[key];
		if (value === undefined || value === null || value === '') return;
		payload[key] = value;
	});
	return payload;
}

const NPS_BUNDLE_OPTIONS = Object.freeze(['from', 'to', 'years']);
// 경찰청 교통민원 조회 입력. 간편인증에도 본인 주민등록번호가 필요하다(13자리 또는 뒤 7자리, 숫자만).
// 서버는 암호화해 보관하고 응답에는 싣지 않는다.
function efineRequestInput(input) {
	const config = input || {};
	const payload = dataRequestInput(config);
	const digits = String(config.rrn === undefined || config.rrn === null ? '' : config.rrn).replace(/[^0-9]/g, '');
	if (digits.length !== 13 && digits.length !== 7) throw new TypeError('rrn must be 13 digits or the last 7 digits of your resident registration number.');
	payload.rrn = digits;
	return payload;
}
// 개인 국세 통합 조회. 소득·신고·납부는 연수 입력을, 증명은 발급 조건을 받는다.
const HOMETAX_BUNDLE_OPTIONS = Object.freeze([
	'incomeYears', 'years', 'year', 'use_purpose', 'submit_to', 'delivery', 'format',
	'amount_open_yn', 'income_source_open_yn', 'withholding_all_print_yn',
	'address_open_yn', 'resno_open_yn', 'quantity', 'email', 'fax_no', 'wallet_address',
	'start_month', 'end_month', 'itrf_cd', 'issuance', 'engl_yn'
]);
// 사업자 국세 통합 조회. 사업자번호 표기가 상품마다 달라 둘 다 받는다.
const HOMETAX_BIZ_BUNDLE_OPTIONS = Object.freeze([
	'business_no', 'businessNo', 'businessYear', 'businessMonths', 'year', 'period',
	'cert_type', 'engl_yn', 'use_purpose', 'submit_to', 'delivery', 'format',
	'quantity', 'email', 'fax_no', 'wallet_address', 'start_month', 'end_month',
	'itrf_cd', 'issuance', 'from', 'to', 'keyword', 'approval_nos',
	'bind_id', 'agreed'
]);

const SKILL_CATEGORIES = Object.freeze(['data', 'ai', 'dev', 'document', 'marketing', 'finance', 'productivity', 'video', 'etc']);
const SKILL_CATEGORY_SET = new Set(SKILL_CATEGORIES);
const SKILL_SORTS = Object.freeze(['recommended', 'popular', 'used', 'likes', 'rating', 'new', 'mine', 'liked']);
const SKILL_SORT_SET = new Set(SKILL_SORTS);

function normalizeSkillId(value) {
	return encodeURIComponent(requiredString('skillId', value, 80));
}

function normalizeSkillRunId(value) {
	return encodeURIComponent(requiredString('runId', value, 64));
}

function skillInput(value) {
	if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('input must be a plain object matching the Skill input_schema.');
	return value;
}

function optionalSkillText(name, value, maxLength) {
	if (value === undefined || value === null || value === '') return undefined;
	return requiredString(name, String(value), maxLength);
}

function optionalText(name, value, maxLength) {
	return optionalSkillText(name, value, maxLength);
}

function numberOrNull(value) {
	if (value === undefined || value === null || value === '') return null;
	const number = Number(value);
	return Number.isFinite(number) ? number : null;
}

// 등기 점검(503 REGISTRY_MAINTENANCE) 응답에 실린 점검 시간. 없으면 undefined.
function maintenanceOf(body) {
	const data = body && body.data && typeof body.data === 'object' ? body.data : null;
	if (!data || typeof data.maintenance_window !== 'string' || !data.maintenance_window) return undefined;
	return Object.freeze({
		window: data.maintenance_window,
		startAt: typeof data.maintenance_start === 'string' ? data.maintenance_start : null,
		endAt: typeof data.maintenance_end === 'string' ? data.maintenance_end : null
	});
}

function retryAfterOf(response) {
	const value = Number(response && response.headers && response.headers.get('retry-after'));
	return Number.isFinite(value) && value > 0 ? value : undefined;
}

// 과다등기(422 REGISTRY_OVERLOADED) 응답에 실린, false 로 보내 뺄 수 있는 옵션 이름. 없으면 undefined.
function retryOptionsOf(body) {
	const data = body && body.data && typeof body.data === 'object' ? body.data : null;
	return data && Array.isArray(data.retry_options) ? Object.freeze(data.retry_options.slice()) : undefined;
}

function refundPolicyOf(body) {
	const data = body && body.data && typeof body.data === 'object' ? body.data : null;
	return data && typeof data.refund_policy === 'string' ? data.refund_policy : undefined;
}

// 등기 접수·결과 조회의 JSON 응답. 실패(422·410 등)는 작업 번호·환급 결과를 담은 ApickApiError 로 던진다.
// 대기 중(202)과 접수 완료는 status 'waiting', 완료된 작업(재접수·format json 결과)은 'completed' 다.
function registryJsonResult(response, body, bodyFailed, failureMessage, definition) {
	const data = body && body.data && typeof body.data === 'object' ? body.data : {};
	const jobId = typeof data.job_id === 'string' && data.job_id ? data.job_id : (response.headers.get('x-apick-job-id') || definition.registryJobId || null);
	if (!response.ok || bodyFailed || data.status === 'failed') {
		const refunded = data.refunded === undefined ? undefined : Number(data.refunded) || 0;
		throw new ApickApiError(failureMessage, {
			status: response.status,
			code: response.status === 401 ? 'APICK_AUTH_ERROR' : 'APICK_API_ERROR',
			serviceCode: extractServiceCode(body) || (data.error && typeof data.error.code === 'string' ? data.error.code : undefined),
			jobId: jobId || undefined,
			refunded,
			refundWindowHours: data.refund_window_hours === undefined ? undefined : Number(data.refund_window_hours) || 0,
			maintenance: maintenanceOf(body),
			retryOptions: retryOptionsOf(body),
			refundPolicy: refundPolicyOf(body),
			retryAfter: retryAfterOf(response)
		});
	}
	const retryAfter = Number(response.headers.get('retry-after'));
	const estimate = Number(data.estimate_seconds);
	return Object.freeze({
		status: data.status === 'completed' ? 'completed' : 'waiting',
		jobId,
		pdf: null,
		data,
		estimateSeconds: Number.isFinite(estimate) && estimate > 0 ? estimate : (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null),
		meta: responseMeta(body && body.api, response.headers)
	});
}

function normalizeRegistryJobId(jobId) {
	if (typeof jobId !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(jobId.trim())) {
		throw new TypeError('jobId must be the job_id returned when the registry job was submitted.');
	}
	return jobId.trim();
}

function waitDelay(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal && signal.aborted) return reject(signal.reason || new Error('Aborted'));
		const onAbort = () => { clearTimeout(timer); reject(signal.reason || new Error('Aborted')); };
		const timer = setTimeout(() => { if (signal) signal.removeEventListener('abort', onAbort); resolve(); }, ms);
		if (signal) signal.addEventListener('abort', onAbort, { once: true });
	});
}

// 켜고 끄는 선택 항목. 생략하면 보내지 않아 서버 기본값을 따른다.
function optionalFlag(value) {
	return value === undefined ? undefined : String(Boolean(value));
}

function registryRealestatePayload(options) {
	const config = options || {};
	if (!config.query && !config.pin) throw new TypeError('query or pin is required.');
	return compact({
		query: config.query === undefined ? undefined : requiredString('query', config.query, 200),
		pin: config.pin === undefined ? undefined : requiredString('pin', config.pin, 20),
		index: optionalRangeInteger('index', config.index, 1, 100),
		usage: config.usage,
		record_scope: config.recordScope,
		include_cancelled: optionalFlag(config.includeCancelled),
		extras: config.includeJointCollateral === undefined ? undefined : { joint_collateral: optionalFlag(config.includeJointCollateral) },
		publish_resident_no: optionalFlag(config.publishResidentNo),
		idempotency_key: config.idempotencyKey === undefined ? undefined : requiredString('idempotencyKey', config.idempotencyKey, 128)
	});
}

function pickWait(options) {
	const config = options || {};
	return { timeoutMs: config.waitTimeoutMs, intervalMs: config.pollIntervalMs, signal: config.signal };
}

function registryCorporatePayload(options) {
	const config = options || {};
	return Object.assign(registryCorporateTarget(config), compact({
		usage: config.usage,
		include_cancelled: optionalFlag(config.includeCancelled),
		include_branches: optionalFlag(config.includeBranches),
		include_managers: optionalFlag(config.includeManagers),
		overload_fallback: optionalFlag(config.overloadFallback),
		idempotency_key: config.idempotencyKey === undefined ? undefined : requiredString('idempotencyKey', config.idempotencyKey, 128)
	}));
}

// 결과 조회 대기 설정. 간격 기본 4초(1~60초), 전체 대기 기본 10분(1초~1시간).
function registryWaitOptions(options) {
	const config = options || {};
	const intervalMs = optionalRangeInteger('intervalMs', config.intervalMs, 1000, 60000) ?? 4000;
	const timeoutMs = optionalRangeInteger('timeoutMs', config.timeoutMs, 1000, 3600000) ?? 600000;
	const format = config.format;
	if (format !== undefined && format !== 'pdf' && format !== 'json') throw new RangeError('format must be pdf or json.');
	if (config.signal !== undefined && (!config.signal || typeof config.signal.addEventListener !== 'function')) {
		throw new TypeError('signal must be an AbortSignal.');
	}
	return { intervalMs, timeoutMs, format, signal: config.signal };
}

function responseMeta(api, headers) {
	const metadata = api && typeof api === 'object' ? api : {};
	const readHeader = (name) => headers && typeof headers.get === 'function' ? headers.get(name) : null;
	return Object.freeze({
		cost: numberOrNull(metadata.cost ?? readHeader('cost')),
		durationMs: numberOrNull(metadata.ms ?? readHeader('ms'))
	});
}

function publicErrorMessage(body, fallback) {
	if (!body || typeof body !== 'object') return fallback;
	const candidates = [
		body.data && body.data.error,
		body.result && body.result.error,
		body.error,
		body.message,
		body.msg
	];
	for (const candidate of candidates) {
		if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
	}
	return fallback;
}

// 서버 오류 응답의 기계 판독 코드를 보존한다. 데이터 오류는 data.code·data.error_code,
// 게이트·정지·과금 거절 등은 result.error_code 에 담긴다(2026-11-13 서버 계약 정비).
function extractServiceCode(body) {
	if (!body || typeof body !== 'object') return undefined;
	const dataCode = body.data && typeof (body.data.code || body.data.error_code) === 'string' ? (body.data.code || body.data.error_code) : undefined;
	if (dataCode) return dataCode;
	return body.result && typeof body.result.error_code === 'string' ? body.result.error_code : undefined;
}

function parseFilename(headerValue, fallback) {
	if (typeof headerValue !== 'string') return fallback;
	const encoded = /filename\*=UTF-8''([^;]+)/i.exec(headerValue);
	if (encoded) {
		try { return decodeURIComponent(encoded[1]).replace(/[\\/]/g, '_'); } catch { /* use fallback parser */ }
	}
	const plain = /filename="?([^";]+)"?/i.exec(headerValue);
	return plain ? plain[1].trim().replace(/[\\/]/g, '_') : fallback;
}

function inferImageType(filename) {
	const lower = String(filename || '').toLowerCase();
	if (lower.endsWith('.png')) return 'image/png';
	if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
	if (lower.endsWith('.webp')) return 'image/webp';
	if (lower.endsWith('.bmp')) return 'image/bmp';
	return '';
}

async function normalizeImage(image, options) {
	const config = options || {};
	let blob;
	let filename = config.filename || '';

	if (typeof image === 'string') {
		const [{ readFile }, path] = await Promise.all([
			import('node:fs/promises'),
			import('node:path')
		]);
		const bytes = await readFile(image);
		filename = filename || path.basename(image);
		blob = new Blob([bytes], { type: config.contentType || inferImageType(filename) });
	} else if (typeof Blob !== 'undefined' && image instanceof Blob) {
		blob = image;
		filename = filename || (typeof image.name === 'string' ? image.name : 'image.png');
	} else if (image && typeof image.arrayBuffer === 'function') {
		const bytes = await image.arrayBuffer();
		filename = filename || (typeof image.name === 'string' ? image.name : 'image.png');
		blob = new Blob([bytes], { type: config.contentType || image.type || inferImageType(filename) });
	} else if (image instanceof ArrayBuffer || ArrayBuffer.isView(image)) {
		filename = filename || 'image.png';
		blob = new Blob([image], { type: config.contentType || inferImageType(filename) });
	} else {
		throw new TypeError('image must be a file path, Blob, ArrayBuffer, or typed array.');
	}

	const contentType = config.contentType || blob.type || inferImageType(filename);
	const allowedTypes = config.allowedTypes || ['image/png', 'image/jpeg'];
	if (!allowedTypes.includes(contentType)) {
		throw new TypeError(config.typeError || 'OCR supports PNG and JPEG images only.');
	}
	if (blob.size > (config.maxBytes || MAX_OCR_BYTES)) {
		throw new RangeError('image must not exceed 50 MB.');
	}
	return { blob, filename, contentType };
}

class ApickApiError extends Error {
	constructor(message, options) {
		super(message);
		this.name = 'ApickApiError';
		this.status = options && options.status || 0;
		this.code = options && options.code || 'APICK_API_ERROR';
		this.serviceCode = options && options.serviceCode || undefined;
		if (options && options.details !== undefined) this.details = options.details;
		// 등기 열람·발급: 접수된 작업 번호와 결과 조회 때의 환급 결과(포인트)·환급 가능 시간.
		if (options && options.jobId) this.jobId = String(options.jobId);
		if (options && options.refunded !== undefined) this.refunded = options.refunded;
		if (options && options.refundWindowHours !== undefined) this.refundWindowHours = options.refundWindowHours;
		// 등기 점검(REGISTRY_MAINTENANCE): 점검 시간 { window, startAt, endAt } 과 다시 시도할 때까지의 초(Retry-After).
		if (options && options.maintenance) this.maintenance = options.maintenance;
		// 과다등기(REGISTRY_OVERLOADED): 빼고 다시 접수할 수 있는 옵션. refundPolicy 는 실패한 등기의 환급 여부.
		if (options && options.retryOptions !== undefined) this.retryOptions = options.retryOptions;
		if (options && options.refundPolicy !== undefined) this.refundPolicy = options.refundPolicy;
		if (options && options.retryAfter !== undefined) this.retryAfter = options.retryAfter;
	}

	toJSON() {
		const json = {
			name: this.name,
			message: this.message,
			status: this.status,
			code: this.code,
			serviceCode: this.serviceCode
		};
		if (this.jobId !== undefined) json.jobId = this.jobId;
		if (this.refunded !== undefined) json.refunded = this.refunded;
		if (this.maintenance !== undefined) json.maintenance = this.maintenance;
		if (this.retryOptions !== undefined) json.retryOptions = this.retryOptions;
		if (this.refundPolicy !== undefined) json.refundPolicy = this.refundPolicy;
		if (this.retryAfter !== undefined) json.retryAfter = this.retryAfter;
		return json;
	}
}

class ApickBinaryResult {
	constructor(bytes, options) {
		this.bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
		this.contentType = options.contentType || 'application/octet-stream';
		this.filename = options.filename || 'result.bin';
		this.meta = options.meta;
		if (options.jobId !== null && options.jobId !== undefined) this.jobId = options.jobId;
		Object.freeze(this.meta);
	}

	get size() {
		return this.bytes.byteLength;
	}

	toArrayBuffer() {
		return this.bytes.buffer.slice(this.bytes.byteOffset, this.bytes.byteOffset + this.bytes.byteLength);
	}

	toBlob() {
		return new Blob([this.bytes], { type: this.contentType });
	}

	async save(filePath) {
		const target = requiredString('filePath', filePath);
		const { writeFile } = await import('node:fs/promises');
		await writeFile(target, this.bytes);
		return target;
	}
}

// 법원 경매 사진·문서 접수 입력. 법원(이름 또는 코드)·사건번호·물건번호가 필요하다.
function courtAuctionFileInput(options, withDocType) {
	const config = options;
	if (!config || typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
	const input = {
		court: requiredString('court', config.court, 64),
		case_no: requiredString('caseNo', config.caseNo, 64),
		item_no: optionalRangeInteger('itemNo', config.itemNo === undefined ? 1 : config.itemNo, 1, 9999),
		idempotency_key: optionalText('idempotencyKey', config.idempotencyKey, 128)
	};
	if (withDocType) {
		const docType = config.docType === undefined || config.docType === null || config.docType === '' ? undefined : String(config.docType);
		if (docType !== undefined && !['specification', 'status_report', 'appraisal', 'all'].includes(docType)) {
			throw new RangeError("docType must be 'specification', 'status_report', 'appraisal' or 'all'.");
		}
		input.doc_type = docType;
	}
	return input;
}

class ApickClient {
	#apiKey;
	#fetch;
	#baseUrl;
	#timeoutMs;

	constructor(apiKeyOrOptions) {
		const options = typeof apiKeyOrOptions === 'string'
			? { apiKey: apiKeyOrOptions }
			: (apiKeyOrOptions || {});

		this.#apiKey = requiredString('apiKey', options.apiKey);
		this.#fetch = options.fetch || globalThis.fetch;
		if (typeof this.#fetch !== 'function') {
			throw new TypeError('A Fetch API implementation is required. Use Node.js 18+ or pass options.fetch.');
		}

		let baseUrl;
		try {
			baseUrl = new URL(options.baseUrl || DEFAULT_BASE_URL);
		} catch {
			throw new TypeError('baseUrl must be a valid HTTPS URL.');
		}
		if (baseUrl.protocol !== 'https:' || baseUrl.username || baseUrl.password) {
			throw new TypeError('baseUrl must be an HTTPS URL without embedded credentials.');
		}
		this.#baseUrl = baseUrl.toString().replace(/\/+$/, '');
		this.#timeoutMs = options.timeoutMs === undefined
			? null
			: positiveInteger('timeoutMs', options.timeoutMs);
	}

	async _call(serviceName, payload, formData, requestOptions) {
		const baseDefinition = SERVICE_DEFINITIONS[serviceName];
		if (!baseDefinition) throw new TypeError(`Unknown APICK service: ${serviceName}`);
		const definition = Object.assign({}, baseDefinition, requestOptions || {});

		const controller = new AbortController();
		const timeoutMs = this.#timeoutMs || definition.timeoutMs || DEFAULT_TIMEOUT_MS;
		const headers = {
			Accept: definition.output === 'binary' || definition.output === 'registry' || definition.output === 'auto' ? '*/*' : 'application/json',
			Authorization: `Bearer ${this.#apiKey}`
		};
		const method = definition.method || 'POST';
		if (definition.idempotencyKey) headers['X-Idempotency-Key'] = requiredString('idempotencyKey', definition.idempotencyKey, 128);
		const request = {
			method,
			headers,
			signal: controller.signal,
			redirect: 'error'
		};
		if (method !== 'GET') {
			if (definition.json) { headers['Content-Type']='application/json'; request.body=JSON.stringify(payload||{}); }
			else request.body = formData || require('./form.cjs').createForm(payload || {}, definition.endpoint);
		}

		// 직렬화가 실패해도 타이머가 남지 않게 본문을 만든 뒤에 건다.
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		let response;
		try {
			response = await this.#fetch(this.#baseUrl + definition.endpoint, request);
		} catch (error) {
			clearTimeout(timer);
			throw this.#transportError(error, controller, timeoutMs);
		}
		clearTimeout(timer);
		return this.#readBody(controller, timeoutMs, () => this.#readResponse(serviceName, definition, response));
	}

	#transportError(error, controller, timeoutMs) {
		const timedOut = controller.signal.aborted || error && error.name === 'AbortError';
		return new ApickApiError(
			timedOut ? `APICK request timed out after ${timeoutMs} ms.` : redact(error && error.message || 'APICK network request failed.', this.#apiKey),
			{ code: timedOut ? 'APICK_TIMEOUT' : 'APICK_NETWORK_ERROR' }
		);
	}

	// 헤더를 받은 뒤 본문이 멈춰도 끝나야 한다. 큰 파일 수신을 위해 직접 지정하지 않았으면 최소 120초를 준다.
	async #readBody(controller, timeoutMs, read) {
		const limit = this.#timeoutMs || Math.max(timeoutMs, 120_000);
		let timer;
		const stalled = new Promise((_, reject) => {
			timer = setTimeout(() => { controller.abort(); reject(new ApickApiError(`APICK request timed out after ${limit} ms.`, { code: 'APICK_TIMEOUT' })); }, limit);
		});
		try {
			return await Promise.race([read(), stalled]);
		} catch (error) {
			if (error instanceof ApickApiError) throw error;
			throw this.#transportError(error, controller, limit);
		} finally {
			clearTimeout(timer);
		}
	}

	async #readResponse(serviceName, definition, response) {
		const contentType = String(response.headers.get('content-type') || '').toLowerCase();
		const isJson = contentType.includes('application/json') || contentType.includes('+json');

		// 등기 접수·결과 조회: PDF 본문이면 완료 결과로 감싼다(JSON 은 아래에서 대기·실패를 가린다).
		if (definition.output === 'registry' && !isJson && response.ok) {
			const bytes = new Uint8Array(await response.arrayBuffer());
			const jobId = response.headers.get('x-apick-job-id') || definition.registryJobId || null;
			const pdf = new ApickBinaryResult(bytes, {
				contentType: contentType.split(';')[0] || 'application/octet-stream',
				filename: parseFilename(response.headers.get('content-disposition'), definition.filename),
				meta: responseMeta(null, response.headers),
				jobId
			});
			return Object.freeze({ status: 'completed', jobId, pdf, data: null, estimateSeconds: null, meta: pdf.meta });
		}

		// auto: 파일이면 ApickBinaryResult, JSON 이면 일반 결과(형식을 고르는 상품·범용 callApi).
		if ((definition.output === 'binary' || definition.output === 'auto') && !isJson && response.ok) {
			const bytes = new Uint8Array(await response.arrayBuffer());
			const registryIssue = serviceName === 'createRegistryRealestateJob' || serviceName === 'createRegistryCorporateJob';
			return new ApickBinaryResult(bytes, {
				contentType: contentType.split(';')[0] || 'application/octet-stream',
				filename: parseFilename(response.headers.get('content-disposition'), definition.filename),
				meta: responseMeta(null, response.headers),
				jobId: registryIssue ? response.headers.get('x-apick-job-id') : null
			});
		}

		const raw = await response.text();
		let body;
		try {
			body = raw ? JSON.parse(raw) : null;
		} catch {
			throw new ApickApiError(`APICK returned an unexpected response (HTTP ${response.status}).`, {
				status: response.status,
				code: 'APICK_INVALID_RESPONSE'
			});
		}

		const failureMessage = redact(publicErrorMessage(body, 'APICK request failed.'), this.#apiKey);
		const bodyFailed = Boolean(
			body && body.data && body.data.error
			|| body && body.result && body.result.error
			|| body && body.api && body.api.success === false
		);
		// PDF 확보가 끝나지 않은 정상 응답(data.pdf === 'preparing', 0P)은 재전송으로 받는다.
		// 바이너리를 기대한 호출이 JSON 성공 본문을 받으면 준비 중으로 안내한다.
		if (definition.output === 'registry') return registryJsonResult(response, body, bodyFailed, failureMessage, definition);
		if (definition.output === 'binary' && response.ok && !bodyFailed && body && body.data && body.data.pdf === 'preparing') {
			throw new ApickApiError('APICK has accepted the job but the PDF is not ready yet.', {
				status: response.status,
				code: 'APICK_PDF_PREPARING',
				serviceCode: 'REGISTRY_PDF_PREPARING',
				jobId: typeof body.data.job_id === 'string' ? body.data.job_id : undefined
			});
		}
		if (!response.ok || bodyFailed || definition.output === 'binary') {
			throw new ApickApiError(failureMessage, {
				status: response.status,
				code: response.status === 401 ? 'APICK_AUTH_ERROR' : 'APICK_API_ERROR',
				serviceCode: extractServiceCode(body),
				maintenance: maintenanceOf(body),
				retryOptions: retryOptionsOf(body),
				refundPolicy: refundPolicyOf(body),
				retryAfter: retryAfterOf(response)
			});
		}

		return Object.freeze({
			data: body && Object.prototype.hasOwnProperty.call(body, 'data') ? body.data : body,
			meta: responseMeta(body && body.api, response.headers)
		});
	}

	businessDetails(businessNumber) {
		return this._call('businessDetails', { biz_no: normalizeBusinessNumber(businessNumber) });
	}

	// 웹 데이터 18종(2026-12-13). URL·검색어만 필수이고 나머지는 옵션이다.
	webScrape(options) {
		const config = options || {};
		// url 대신 html(문자열, 5MB 이하)을 넣으면 받은 HTML 을 그대로 정제한다.
		const input = config.html !== undefined && config.url === undefined
			? { html: requiredString('html', config.html, 5 * 1024 * 1024) }
			: { url: webUrl('url', config.url) };
		return this._call('webScrape', Object.assign(input, webOptions(config)));
	}

	webReader(url, options) {
		return this._call('webReader', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webMap(url, options) {
		return this._call('webMap', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webLinks(url, options) {
		return this._call('webLinks', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webMetadata(url, options) {
		return this._call('webMetadata', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webSitemap(url, options) {
		return this._call('webSitemap', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webParsePdf(url, options) {
		return this._call('webParsePdf', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	webDiff(options) {
		const config = options || {};
		const input = { url: webUrl('url', config.url) };
		for (const key of ['previous_text', 'previous_url', 'current_text']) {
			if (config[key] !== undefined) input[key] = String(config[key]);
		}
		const picked = webOptions(config);
		for (const key of ['previous_text', 'previous_url', 'current_text']) {
			if (picked[key] !== undefined) input[key] = picked[key];
		}
		return this._call('webDiff', input);
	}

	// 선택자(schema)·프롬프트 추출. urls 여러 개와 enableWebSearch 도 받는다(동기).
	webExtract(options) {
		const config = options || {};
		const input = {};
		if (config.urls !== undefined) input.urls = webList('urls', config.urls, 20);
		else if (config.url !== undefined) input.url = webUrl('url', config.url);
		if (config.schema !== undefined) {
			if (!config.schema || typeof config.schema !== 'object' || Array.isArray(config.schema)) {
				throw new TypeError('schema must be an object.');
			}
			input.schema = config.schema;
		}
		if (config.prompt !== undefined) input.prompt = requiredString('prompt', config.prompt, 4000);
		if (!input.schema && !input.prompt) throw new TypeError('schema or prompt is required.');
		if (!input.urls && !input.url && config.enableWebSearch !== true) throw new TypeError('url, urls or enableWebSearch is required.');
		return this._call('webExtract', Object.assign(input, webOptions(config)));
	}

	webSiteSearch(url, search, options) {
		return this._call('webSiteSearch', Object.assign({
			url: webUrl('url', url),
			search: requiredString('search', search, 100)
		}, webOptions(options)));
	}

	webSearch(options) {
		const config = options || {};
		const input = { query: requiredString('query', config.query, 200) };
		if (config.sources !== undefined) {
			input.sources = nonEmptyList('sources', config.sources, 3);
			for (const source of input.sources) {
				if (!['naver', 'daum', 'google'].includes(source)) throw new RangeError('sources must contain naver, daum or google.');
			}
		}
		return this._call('webSearch', Object.assign(input, webOptions(config)));
	}

	webCrawl(options) {
		const config = options || {};
		return this._call('webCrawl', Object.assign({ url: webUrl('url', config.url) }, webOptions(config)));
	}

	webBatchScrape(options) {
		const config = options || {};
		return this._call('webBatchScrape', Object.assign({ urls: webList('urls', config.urls, 50) }, webOptions(config)));
	}

	priceWatch(url, options) {
		return this._call('priceWatch', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	subsidyProgram(keyword, options) {
		return this._call('subsidyProgram', Object.assign({ keyword: webKeyword('keyword', keyword) }, webOptions(options)));
	}

	companyNews(keyword, options) {
		return this._call('companyNews', Object.assign({ keyword: webKeyword('keyword', keyword) }, webOptions(options)));
	}

	realestateNews(keyword, options) {
		return this._call('realestateNews', Object.assign({ keyword: webKeyword('keyword', keyword) }, webOptions(options)));
	}

	// 사이트를 llms.txt 형식으로 요약한다(읽은 페이지당 과금, maxUrls 1~50, showFullText 로 llms-full.txt 도 받는다).
	webLlmstxt(url, options) {
		return this._call('webLlmstxt', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	// 질문 하나로 검색·읽기·종합한다(finalAnalysis·sources). maxUrls 1~10, maxDepth 1~3.
	webResearch(query, options) {
		return this._call('webResearch', Object.assign({ query: requiredString('query', query, 1000) }, webOptions(options)));
	}

	// 옛 접수형 작업의 상태·결과 조회(신규 요청은 모두 동기다. async:true 로 접수한 작업만 해당).
	getWebJob(jobId) {
		const id = requiredString('jobId', jobId, 128);
		return this._call('getWebJob', null, null, { endpoint: '/rest/web_jobs/status?job_id=' + encodeURIComponent(id) });
	}

	// Firecrawl 호환(동기 기본). body·응답 필드는 Firecrawl 과 같다.
	firecrawlScrape(options) {
		const config = options || {};
		return this._call('firecrawlScrape', Object.assign({ url: webUrl('url', config.url) }, webOptions(config)));
	}

	firecrawlMap(url, options) {
		return this._call('firecrawlMap', Object.assign({ url: webUrl('url', url) }, webOptions(options)));
	}

	firecrawlCrawl(options) {
		const config = options || {};
		return this._call('firecrawlCrawl', Object.assign({ url: webUrl('url', config.url) }, webOptions(config)));
	}

	firecrawlSearch(options) {
		const config = options || {};
		const input = { query: requiredString('query', config.query, 300) };
		return this._call('firecrawlSearch', Object.assign(input, webOptions(config)));
	}

	firecrawlBatchScrape(options) {
		const config = options || {};
		return this._call('firecrawlBatchScrape', Object.assign({ urls: webList('urls', config.urls, 50) }, webOptions(config)));
	}

	firecrawlExtract(options) {
		const config = options || {};
		const input = {};
		if (config.urls !== undefined) input.urls = webList('urls', config.urls, 20);
		else if (config.url !== undefined) input.url = webUrl('url', config.url);
		if (config.prompt !== undefined) input.prompt = requiredString('prompt', config.prompt, 4000);
		if (config.schema !== undefined) input.schema = config.schema;
		if (config.enableWebSearch === true) input.enable_web_search = true;
		if (!input.schema && !input.prompt) throw new TypeError('schema or prompt is required.');
		return this._call('firecrawlExtract', Object.assign(input, webOptions(config)));
	}

	// Jina Reader 호환. r.jina.ai/<url> 처럼 URL 을 경로에 붙여 GET 한다.
	jinaReader(url, options) {
		const config = options || {};
		const target = webUrl('url', url);
		const endpoint = '/rest/r/' + target + (config.format ? '?format=' + encodeURIComponent(String(config.format)) : '');
		return this._call('webReader', null, null, { endpoint: endpoint, method: 'GET' });
	}

	// Jina Reader POST 호환. url 또는 html 을 본문으로 보낸다.
	jinaReaderPost(options) {
		const config = options || {};
		const input = {};
		if (config.url !== undefined) input.url = webUrl('url', config.url);
		if (config.html !== undefined) input.html = requiredString('html', config.html, 5 * 1024 * 1024);
		if (!input.url && !input.html) throw new TypeError('url or html is required.');
		return this._call('jinaReaderPost', input);
	}

	// Firecrawl `/v2/llmstxt` 호환.
	firecrawlLlmstxt(options) {
		const config = options || {};
		return this._call('firecrawlLlmstxt', Object.assign({ url: webUrl('url', config.url) }, config.maxUrls !== undefined ? { maxUrls: config.maxUrls } : {}, config.showFullText !== undefined ? { showFullText: config.showFullText } : {}));
	}

	// Firecrawl `/v2/deep-research` 호환.
	firecrawlDeepResearch(options) {
		const config = options || {};
		const input = { query: requiredString('query', config.query, 1000) };
		for (const key of ['maxUrls', 'maxDepth', 'timeLimit', 'analysisPrompt']) if (config[key] !== undefined) input[key] = config[key];
		return this._call('firecrawlDeepResearch', input);
	}

	// Jina DeepSearch 호환(OpenAI chat.completions 모양). 질문 문자열이나 messages 배열을 받는다.
	jinaDeepSearch(queryOrMessages, options) {
		const messages = Array.isArray(queryOrMessages)
			? queryOrMessages
			: [{ role: 'user', content: requiredString('query', queryOrMessages, 1000) }];
		if (!messages.length) throw new TypeError('messages must not be empty.');
		return this._call('jinaDeepSearch', Object.assign({ model: 'jina-deepsearch-v1', messages: messages }, options || {}));
	}

	// Jina Search 호환(s.jina.ai/<query>).
	jinaSearch(query, options) {
		const config = options || {};
		const q = requiredString('query', query, 300);
		return this._call('jinaSearch', null, null, { endpoint: '/rest/jina/search?q=' + encodeURIComponent(q) + (config.limit ? '&limit=' + encodeURIComponent(String(config.limit)) : '') });
	}

	ventureBusiness(businessNumber) {
		return this._call('ventureBusiness', { biz_no: normalizeBusinessNumber(businessNumber) });
	}

	// 통신판매업 신고 이력 전부. 정상영업 신고가 앞에 오며, 이력이 없으면 count 0 이고 차감되지 않는다.
	ecommerceRegistration(businessNumber) {
		return this._call('ecommerceRegistration', { biz_no: normalizeBusinessNumber(businessNumber) });
	}

	trackParcel(carrier, trackingNumber) {
		return this._call('trackParcel', {
			carrier: requiredString('carrier', carrier),
			trackingNumber: requiredString('trackingNumber', trackingNumber)
		});
	}

	trackParcelAuto(trackingNumber) {
		return this._call('trackParcelAuto', { trackingNumber: requiredString('trackingNumber', trackingNumber) });
	}

	validateEmail(email) {
		return this._call('validateEmail', { email: requiredString('email', email) });
	}

	validatePhone(number) {
		return this._call('validatePhone', { number: requiredString('number', number) });
	}

	holidays(year, month) {
		const normalizedYear = Number(year);
		const normalizedMonth = Number(month);
		if (!Number.isInteger(normalizedYear) || normalizedYear < 1900 || normalizedYear > 2200) {
			throw new RangeError('year must be an integer from 1900 through 2200.');
		}
		if (!Number.isInteger(normalizedMonth) || normalizedMonth < 1 || normalizedMonth > 12) {
			throw new RangeError('month must be an integer from 1 through 12.');
		}
		return this._call('holidays', {
			year: String(normalizedYear),
			month: String(normalizedMonth).padStart(2, '0')
		});
	}

	searchAddress(query, options) {
		const config = options || {};
		return this._call('searchAddress', {
			juso: requiredString('query', query),
			page: String(positiveInteger('page', config.page, 1))
		});
	}

	// 브랜드·차명·연식·등급으로 제원·사양·등급 후보를 조회한다.
	// 차명(model)을 비우면 브랜드 목록 또는 그 브랜드의 차종 목록을 무료로 돌려준다.
	// 제원 값은 표준 표기로만 내려간다(연료·구동방식·변속기·차체형상·에너지효율등급, 여러 값은 "+" 연결).
	vehicleModelInfo(options) {
		const config = options || {};
		return this._call('vehicleModelInfo', {
			maker: optionalText('maker', config.maker, 60),
			model: optionalText('model', config.model, 60),
			modelYear: optionalText('modelYear', config.modelYear, 60),
			trim: optionalText('trim', config.trim, 60)
		});
	}

	// 차량목록 조회(무료). 제조사만 넣으면 그 제조사의 전체 목록, 모두 비우면 전체 차량 목록을 돌려준다.
	// 한 번에 최대 10,000건이고 응답의 다음오프셋을 offset 으로 넘겨 이어 조회한다.
	// specId(제원관리번호)를 넣으면 그 한 건만 data.차량 으로 돌려준다(다른 조건은 무시, 없으면 data.안내).
	// 포인트가 차감되지 않는다. 입력 오류·서버 오류는 data.error 로 응답한다.
	vehicleCatalog(options) {
		const config = options || {};
		return this._call('vehicleCatalog', {
			maker: optionalText('maker', config.maker, 60),
			model: optionalText('model', config.model, 60),
			modelYear: optionalText('modelYear', config.modelYear, 60),
			trim: optionalText('trim', config.trim, 60),
			tireOnly: optionalBoolean('tireOnly', config.tireOnly),
			limit: optionalRangeInteger('limit', config.limit, 1, 10000),
			offset: optionalRangeInteger('offset', config.offset, 0, Number.MAX_SAFE_INTEGER),
			specId: optionalRangeInteger('specId', config.specId, 1, Number.MAX_SAFE_INTEGER)
		});
	}

	async ocr(image, options) {
		const upload = await normalizeImage(image, options);
		const form = new FormData();
		form.append('image', upload.blob, upload.filename);
		return this._call('ocr', null, form);
	}

	// 사업자등록증·통신판매업 신고증·법인 등기사항증명서·인감증명서 판독.
	// docType: auto(기본)·business_registration·ecommerce_registration·corporate_registry·seal_certificate.
	// checkStatus 이면 현재 사업자 상태를 함께 확인한다(추가 요금 없음, 등기부·인감증명서는 조회 안 함). 읽지 못하면 과금되지 않는다.
	async readBusinessDocument(image, options) {
		const config = options || {};
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		const docType = config.docType === undefined || config.docType === null || config.docType === '' ? undefined : String(config.docType);
		if (docType !== undefined && !['auto', 'business_registration', 'ecommerce_registration', 'corporate_registry', 'seal_certificate'].includes(docType)) {
			throw new RangeError('docType must be one of: auto, business_registration, ecommerce_registration, corporate_registry, seal_certificate.');
		}
		const upload = await normalizeImage(image, config);
		const form = new FormData();
		form.append('image', upload.blob, upload.filename);
		if (docType !== undefined) form.append('doc_type', docType);
		if (config.checkStatus) form.append('check_status', '1');
		if (config.includeText) form.append('include_text', '1');
		return this._call('readBusinessDocument', null, form);
	}

	// 기준 사진(image)과 비교 사진(1~10장)의 대표 얼굴이 같은 사람인지 0~1 점수로 비교한다.
	// 비교 사진이 한 장이면 compare_image, 여러 장이면 compare_image1~N 으로 보낸다. 얼굴을 못 찾으면 과금되지 않는다.
	async faceSimilarity(image, compareImages, options) {
		const config = options || {};
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		const list = Array.isArray(compareImages) ? compareImages : [compareImages];
		if (!list.length || list.some(item => item === undefined || item === null)) throw new TypeError('compareImages is required.');
		if (list.length > 10) throw new RangeError('compareImages must contain at most 10 images.');
		let threshold;
		if (config.threshold !== undefined && config.threshold !== null && config.threshold !== '') {
			threshold = Number(config.threshold);
			if (!Number.isFinite(threshold) || threshold < 0.2 || threshold > 0.8) throw new RangeError('threshold must be between 0.2 and 0.8.');
		}
		const imageOptions = { allowedTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/bmp'], typeError: 'faceSimilarity supports PNG, JPEG, WEBP and BMP images only.' };
		const base = await normalizeImage(image, Object.assign({}, imageOptions, { filename: config.filename, contentType: config.contentType }));
		const compares = [];
		for (const item of list) compares.push(await normalizeImage(item, imageOptions));
		const form = new FormData();
		form.append('image', base.blob, base.filename);
		if (compares.length === 1) form.append('compare_image', compares[0].blob, compares[0].filename);
		else compares.forEach((upload, index) => form.append('compare_image' + (index + 1), upload.blob, upload.filename));
		if (threshold !== undefined) form.append('threshold', String(threshold));
		return this._call('faceSimilarity', null, form);
	}

	async _maskImage(serviceName, image, options, type) {
		const upload = await normalizeImage(image, options);
		const form = new FormData();
		form.append('image', upload.blob, upload.filename);
		if (type !== undefined) form.append('type', String(type));
		return this._call(serviceName, null, form);
	}

	maskResidentNumber(image, options) {
		const config = options || {};
		const type = Number(config.type);
		if (![1, 2, 3, 4].includes(type)) throw new RangeError('type must be one of: 1, 2, 3, 4.');
		return this._maskImage('maskResidentNumber', image, config, type);
	}

	maskResidenceCard(image, options) { return this._maskImage('maskResidenceCard', image, options); }
	maskPassport(image, options) { return this._maskImage('maskPassport', image, options); }
	maskIdCard(image, options) { return this._maskImage('maskIdCard', image, options); }
	maskDriverLicense(image, options) { return this._maskImage('maskDriverLicense', image, options); }

	dnsLookup(domain) {
		return this._call('dnsLookup', { domain: requiredString('domain', domain) });
	}

	geolocate(address) {
		return this._call('geolocate', { address: requiredString('address', address) });
	}

	whois(address) {
		return this._call('whois', { address: requiredString('address', address) });
	}

	googleSearch(keyword, options) {
		const config = options || {};
		return this._call('googleSearch', {
			keyword: requiredString('keyword', keyword),
			page: String(positiveInteger('page', config.page, 1))
		});
	}

	googleImageSearch(keyword, options) {
		const config = options || {};
		return this._call('googleImageSearch', {
			keyword: requiredString('keyword', keyword),
			page: String(positiveInteger('page', config.page, 1))
		});
	}

	googleNewsSearch(keyword, options) {
		const config = options || {};
		return this._call('googleNewsSearch', {
			keyword: requiredString('keyword', keyword, 200),
			page: String(positiveInteger('page', config.page, 1))
		});
	}

	googleShoppingSearch(keyword, options) {
		const config = options || {};
		return this._call('googleShoppingSearch', {
			keyword: requiredString('keyword', keyword, 200),
			page: String(positiveInteger('page', config.page, 1))
		});
	}

	// 지도 장소 검색은 처리에 보통 30~60초가 걸린다.
	googleMapsSearch(keyword) {
		return this._call('googleMapsSearch', { keyword: requiredString('keyword', keyword, 200) });
	}
	// keyword 로 구글을 검색했을 때 domain 이 1~100위 중 몇 위인지 확인한다.
	googleRankCheck(keyword, domain) {
		return this._call('googleRankCheck', {
			keyword: requiredString('keyword', keyword, 200),
			domain: requiredString('domain', domain, 253)
		});
	}

	// 사용자명 또는 프로필 주소. 처리에 보통 40~60초가 걸린다.
	instagramProfile(usernameOrUrl) {
		return this._call('instagramProfile', profileInput(usernameOrUrl));
	}

	// 게시물(/p/) 또는 릴스(/reel/) 주소.
	instagramPost(url) {
		return this._call('instagramPost', { url: requiredString('url', url, 2048) });
	}

	tiktokProfile(usernameOrUrl) {
		return this._call('tiktokProfile', profileInput(usernameOrUrl));
	}

	// 상품 주소(/dp/ASIN) 또는 10자리 ASIN(미국 아마존).
	amazonProduct(urlOrAsin) {
		return this._call('amazonProduct', amazonInput(urlOrAsin));
	}

	xProfile(usernameOrUrl) {
		return this._call('xProfile', profileInput(usernameOrUrl));
	}

	xPost(url) {
		return this._call('xPost', { url: requiredString('url', url, 2048) });
	}

	// 상품 주소(/vp/products/{번호}) 또는 상품 번호. 처리에 보통 25~40초가 걸린다.
	coupangProduct(urlOrProductId) {
		return this._call('coupangProduct', coupangInput(urlOrProductId));
	}

	// 네이버 브랜드스토어 상품 주소(/{스토어}/products/{번호}). 스마트스토어 직링크는 받지 않는다.
	naverShoppingProduct(url) {
		return this._call('naverShoppingProduct', naverInput(url));
	}

	// LinkedIn 프로필 주소(/in/{아이디}). 처리에 보통 20초 안팎이 걸린다.
	linkedinProfile(url) {
		return this._call('linkedinProfile', linkedinInput(url));
	}

	// LinkedIn 회사 주소(/company/{아이디}).
	linkedinCompany(url) {
		return this._call('linkedinCompany', linkedinInput(url));
	}

	// LinkedIn 채용공고 주소(/jobs/view/{번호}).
	linkedinJob(url) {
		return this._call('linkedinJob', linkedinInput(url));
	}

	// 법원 경매사건. 사건번호와 법원(이름 또는 법원 코드)이 함께 필요하다.
	// options.detail 이 true 이면 물건 하나(options.itemNo, 생략하면 첫 물건)의 상세를 data.items[].detail 로 함께 받는다
	// (회차별 최저가·매각결정기일·목적물별 감정가·층별 구조·제시외 건물·감정평가 요점 등, 요금 같음, 10초 이상 걸릴 수 있음).
	courtAuction(caseNo, court, options) {
		const config = options === undefined || options === null ? {} : options;
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		if (config.detail !== undefined && typeof config.detail !== 'boolean') throw new TypeError('detail must be a boolean.');
		return this._call('courtAuction', {
			case_no: requiredString('caseNo', caseNo, 64),
			court: requiredString('court', court, 64),
			detail: config.detail ? 'true' : undefined,
			item_no: optionalRangeInteger('itemNo', config.itemNo, 1, 9999)
		});
	}

	// 법원 경매 목록 검색(호출 1회 40P). 조건은 모두 선택이며 한 번에 최대 100건(pageSize), 매각기일 순이다.
	// court(이름 앞부분·코드)·kind(토지·건물·차량 또는 용도 이름에 포함된 글자)·sido·sigungu·saleDateFrom·saleDateTo(YYYY-MM-DD)·
	// minPriceFrom·minPriceTo(최저매각가격, 원)·status('bidding' 기본, 'all' 은 목록에서 사라진 물건 포함)·page(≤200)·pageSize(≤100).
	// 조건에 맞는 물건이 없으면 total 0 으로 응답하며 과금되지 않는다. 잘못된 조건은 과금 없이 data.error 로 온다.
	courtAuctionSearch(options) {
		const config = options || {};
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		const status = config.status === undefined || config.status === null || config.status === '' ? undefined : String(config.status);
		if (status !== undefined && !['bidding', 'all'].includes(status)) throw new RangeError("status must be 'bidding' or 'all'.");
		const dateText = (name, value) => {
			const text = optionalText(name, value, 10);
			if (text !== undefined && !/^(?:\d{8}|\d{4}-\d{2}-\d{2})$/.test(text)) throw new TypeError(`${name} must be YYYY-MM-DD.`);
			return text;
		};
		return this._call('courtAuctionSearch', {
			court: optionalText('court', config.court, 64),
			kind: optionalText('kind', config.kind, 64),
			sido: optionalText('sido', config.sido, 32),
			sigungu: optionalText('sigungu', config.sigungu, 32),
			sale_date_from: dateText('saleDateFrom', config.saleDateFrom),
			sale_date_to: dateText('saleDateTo', config.saleDateTo),
			min_price_from: optionalRangeInteger('minPriceFrom', config.minPriceFrom, 0, 1000000000000),
			min_price_to: optionalRangeInteger('minPriceTo', config.minPriceTo, 0, 1000000000000),
			status: status,
			page: optionalRangeInteger('page', config.page, 1, 200),
			page_size: optionalRangeInteger('pageSize', config.pageSize, 1, 100)
		});
	}

	// 법원 경매 신규·변경 피드(호출 1회 60P). since(ISO 시각) 이후의 변경을 기록 순서로 받고, 다음 호출은 응답의 next_cursor 를 next_cursor 로 보낸다.
	// limit(≤500, 기본 100)·court·kind·changeType('new'|'changed'|'sold'|'failed'|'removed')은 선택이다. 변경이 없어도 정상 조회로 과금되며, 잘못된 조건은 과금 없이 data.error 로 온다.
	// 매각·유찰 결과는 매각기일 다음날부터 최대 7일 동안만 제공되므로 하루에 한 번 이상 받는 것을 권한다.
	courtAuctionChanges(options) {
		const config = options || {};
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		const changeType = config.changeType === undefined || config.changeType === null || config.changeType === '' ? undefined : String(config.changeType);
		if (changeType !== undefined && !['new', 'changed', 'sold', 'failed', 'removed'].includes(changeType)) {
			throw new RangeError("changeType must be 'new', 'changed', 'sold', 'failed' or 'removed'.");
		}
		return this._call('courtAuctionChanges', {
			since: optionalText('since', config.since, 40),
			next_cursor: optionalText('nextCursor', config.nextCursor, 64),
			limit: optionalRangeInteger('limit', config.limit, 1, 500),
			court: optionalText('court', config.court, 64),
			kind: optionalText('kind', config.kind, 64),
			change_type: changeType
		});
	}

	// 법원 경매 물건 사진(호출 1회 30P, 전 장 원본). status 'ready' 와 data.photos[] 를 바로 돌려주며
	// courtAuctionJobFile(jobId, { seq })로 파일을 내려받는다. 아직 준비되지 않은 물건은 과금 없이 HTTP 422 로 끝나고
	// ApickApiError.serviceCode 가 'COURT_AUCTION_NOT_PREPARED' 다. retryAfter(초) 뒤 같은 요청을 다시 보낸다(문서·감정평가서도 같다). 같은 idempotencyKey 는 한 번만 차감된다.
	courtAuctionPhotos(options) {
		return this._call('courtAuctionPhotos', courtAuctionFileInput(options, false));
	}

	// 법원 경매 문서(호출 1회 120P). docType: 'specification'(매각물건명세서, 이미지로 만든 PDF), 'status_report'(현황조사서, JSON),
	// 'appraisal'(감정평가서), 'all'(기본, 전부). 기일 임박 때만 공개되며 공개 전이면 과금 없이 data.error_code 'COURT_AUCTION_NOT_PUBLISHED' 와
	// data.publish_from 이 온다. 배당내역·전입세대는 제공하지 않는다.
	courtAuctionDocs(options) {
		return this._call('courtAuctionDocs', courtAuctionFileInput(options, true));
	}

	// 문서 작업 상태 조회(무과금). 준비되면 data.docs[]·data.images[]·data.json 이 온다.
	courtAuctionDocsStatus(jobId) {
		return this._call('courtAuctionDocsStatus', { job_id: requiredString('jobId', jobId, 64) });
	}

	// 법원 경매 감정평가서(호출 1회 120P). 원본 PDF 와 감정가 내역(data.appraisal: 토지·건물·제시외 금액, 명세서 감정평가액 대조 matches,
	// 비율, 가격시점, 감정평가 요점, registryAiAnalysis 의 appraisal 에 그대로 넣을 registry_ai_input)을 준다. 기일 2주 전부터 공개된다.
	courtAuctionAppraisal(options) {
		const input = courtAuctionFileInput(options, false);
		return this._call('courtAuctionAppraisal', input);
	}

	// 감정평가서 작업 상태 조회(무과금).
	courtAuctionAppraisalStatus(jobId) {
		return this._call('courtAuctionAppraisalStatus', { job_id: requiredString('jobId', jobId, 64) });
	}

	// 사진·문서 작업 상태 조회(무과금, 작업을 접수한 계정만).
	courtAuctionJob(jobId) {
		const id = requiredString('jobId', jobId, 64);
		if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new TypeError('jobId has an invalid format.');
		return this._call('courtAuctionJob', null, null, { endpoint: '/rest/court_auction_jobs/' + encodeURIComponent(id) });
	}

	// 사진·문서 파일 내려받기(무과금, 보관 기간 안). seq 는 응답 목록의 번호, kind 는 'pdf'|'image'|'text'|'json' 중 선택이다.
	courtAuctionJobFile(jobId, options) {
		const id = requiredString('jobId', jobId, 64);
		if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new TypeError('jobId has an invalid format.');
		const config = options || {};
		const seq = optionalRangeInteger('seq', config.seq, 1, 100000);
		const kind = optionalText('kind', config.kind, 16);
		if (kind !== undefined && !['pdf', 'image', 'text', 'json'].includes(kind)) throw new RangeError("kind must be 'pdf', 'image', 'text' or 'json'.");
		const query = [seq !== undefined ? 'seq=' + seq : '', kind !== undefined ? 'kind=' + kind : ''].filter(Boolean).join('&');
		return this._call('courtAuctionJobFile', null, null, { endpoint: '/rest/court_auction_jobs/' + encodeURIComponent(id) + '/file' + (query ? '?' + query : '') });
	}

	// 등기사항증명서 등 발급확인. issueNo 는 증명서에 인쇄된 발급확인번호 12자리다.
	registryDocVerify(issueNo, options) {
		const config = options || {};
		const input = { issue_no: requiredString('issueNo', issueNo, 32) };
		if (config.kind !== undefined) input.kind = requiredString('kind', config.kind, 16);
		return this._call('registryDocVerify', input);
	}

	// 입찰공고 분석. bizType 미지정 시 용역이며, 기간은 최대 31일이다.
	bidNotice(options) {
		return this._call('bidNotice', bidQueryInput(options));
	}

	// 낙찰 경쟁 분석. 입력은 bidNotice 와 같다.
	bidAward(options) {
		return this._call('bidAward', bidQueryInput(options));
	}

	// 공시 이벤트 분석. corpCode 를 생략하면 기간 전체를 훑고, 넣으면 그 기업으로 좁힌다.
	dartDisclosure(options) {
		return this._call('dartDisclosure', pickOptions('options', options, ['corpCode', 'startDate', 'endDate', 'pblntfTy', 'pageNo', 'numOfRows']));
	}

	// 기업 스냅샷. 고유번호 8자리 필수.
	dartCompany(corpCode) {
		return this._call('dartCompany', { corpCode: requiredString('corpCode', corpCode, 8) });
	}

	// 재무 건전성 분석. 고유번호 8자리와 사업연도(YYYY)가 필수, 보고서 코드·연결 구분은 선택이다.
	dartFinancials(corpCode, bsnsYear, options) {
		return this._call('dartFinancials', Object.assign(
			{ corpCode: requiredString('corpCode', corpCode, 8), bsnsYear: requiredString('bsnsYear', bsnsYear, 4) },
			pickOptions('options', options, ['reprtCode', 'fsDiv'])
		));
	}

	// 매매 실거래 분석. 지역코드 5자리와 계약년월 6자리가 필요하다.
	rtmsTrade(lawdCd, dealYmd, options) {
		return this._call('rtmsTrade', rtmsQueryInput(lawdCd, dealYmd, options));
	}

	// 전월세 실거래 분석. 같은 단지 매매가로 전세가율을 계산해 돌려준다.
	rtmsRent(lawdCd, dealYmd, options) {
		const input = rtmsQueryInput(lawdCd, dealYmd, options);
		// includeTrade=false 면 매매가 비교(전세가율) 없이 임대 분석만 받는다.
		if (options && options.includeTrade !== undefined) input.includeTrade = options.includeTrade === false ? 'false' : 'true';
		return this._call('rtmsRent', input);
	}

	// 기업 재무정보. 법인등록번호 13자리(하이픈 허용)와 선택 사업연도·항목·연결 구분.
	corpFinance(crno, options) {
		return this._call('corpFinance', Object.assign(
			{ crno: requiredString('crno', crno, 20) },
			pickOptions('options', options, ['bizYear', 'type', 'scope'])
		));
	}

	// 건축물대장. pnu 또는 sigunguCd·bjdongCd·bun(·ji)으로 지번을 지정하고 type 으로 대장 종류를 고른다.
	buildingRegister(options) {
		const input = pickOptions('options', options, ['pnu', 'sigunguCd', 'bjdongCd', 'platGbCd', 'bun', 'ji', 'type', 'startDate', 'endDate', 'dongNm', 'hoNm', 'flrNo', 'pageNo', 'numOfRows']);
		if (!input.pnu && !(input.sigunguCd && input.bjdongCd)) throw new TypeError('pnu or sigunguCd and bjdongCd are required.');
		return this._call('buildingRegister', input);
	}

	// 앱스토어 리뷰. appId 는 숫자 앱 ID다.
	appReviews(appId, options) {
		return this._call('appReviews', Object.assign(
			{ appId: requiredString('appId', String(appId == null ? '' : appId), 20) },
			pickOptions('options', options, ['country', 'page'])
		));
	}

	// 배출가스 인증정보. 차량번호가 아니라 배출가스인증번호를 받는다.
	vehicleEmission(certNo) {
		return this._call('vehicleEmission', { cert_no: requiredString('certNo', certNo, 40) });
	}

	// 월평균·연평균 환율(원화 기준). month 를 생략하면 지난달이고, currency 는 'USD,JPY' 또는 ['USD','JPY'] 로 받는다.
	exchangeRate(options) {
		const config = options === undefined || options === null ? {} : options;
		if (typeof config !== 'object' || Array.isArray(config)) throw new TypeError('options must be an object.');
		const input = {};
		if (config.month !== undefined && config.month !== null && config.month !== '') input.month = requiredString('month', String(config.month), 7);
		if (config.currency !== undefined && config.currency !== null && config.currency !== '') {
			const list = Array.isArray(config.currency) ? config.currency : [config.currency];
			input.currency = requiredString('currency', list.map(String).join(','), 300);
		}
		return this._call('exchangeRate', input);
	}

	// 자동차 리콜 대상 여부. carNo 와 vin 중 하나만 보낸다. 리콜 대상이 아니면 과금되지 않는다.
	vehicleRecall(input) {
		const config = input || {};
		const hasCar = config.carNo !== undefined && config.carNo !== null && config.carNo !== '';
		const hasVin = config.vin !== undefined && config.vin !== null && config.vin !== '';
		if (hasCar === hasVin) throw new TypeError('Provide exactly one of carNo or vin.');
		return this._call('vehicleRecall', hasCar
			? { car_no: carNumber('carNo', config.carNo) }
			: { vin: requiredString('vin', config.vin, 17).replace(/\s+/g, '').toUpperCase() });
	}

	// 건물(호실) 용도가 주거용인지 예/아니오로 판정한다. 지번 지정은 buildingRegister 와 같다.
	buildingUseCheck(options) {
		const input = pickOptions('options', options, ['pnu', 'sigunguCd', 'bjdongCd', 'bun', 'ji', 'dongNm', 'hoNm']);
		if (!input.pnu && !(input.sigunguCd && input.bjdongCd && input.bun)) throw new TypeError('pnu or sigunguCd, bjdongCd and bun are required.');
		return this._call('buildingUseCheck', input);
	}

	// 이미 발급받은 부동산 등기부(jobId)로 소유자가 ownerName 과 같은지 판정한다. 응답에 이름은 싣지 않는다.
	registryOwnerMatch(jobId, ownerName) {
		return this._call('registryOwnerMatch', { job_id: registryJobId(jobId), owner_name: requiredString('ownerName', ownerName, 100) });
	}

	// 이미 발급받은 부동산 등기부(jobId)에 근저당·전세권·임차권이 남아 있는지와 금액 합계.
	registrySecuredRights(jobId) {
		return this._call('registrySecuredRights', { job_id: registryJobId(jobId) });
	}

	// 이미 발급받은 부동산 등기부(jobId)에 압류·가압류·가처분·경매·가등기가 있는지(신탁은 따로 알린다).
	registryRestrictions(jobId) {
		return this._call('registryRestrictions', { job_id: registryJobId(jobId) });
	}

	// 전세 계약 전 등기부 점검 묶음: 소유자 일치·담보권·처분제한 세 판정을 한 번에.
	jeonseRegistryCheck(jobId, ownerName) {
		return this._call('jeonseRegistryCheck', { job_id: registryJobId(jobId), owner_name: requiredString('ownerName', ownerName, 100) });
	}

	// 사업자가 공공조달 부정당제재 대상인지 예/아니오로 판정한다.
	debarredCheck(businessNumber) {
		return this._call('debarredCheck', { bizno: normalizeBusinessNumber(businessNumber) });
	}

	// 차량의 침수 이력 여부. carNo 와 vin 중 하나만 보낸다.
	vehicleFloodCheck(input) {
		return this._call('vehicleFloodCheck', vehicleTarget(input));
	}

	// 차량이 리콜·무상점검 대상인지 예/아니오로 판정한다. 없는 차량은 판정하지 않는다(미과금).
	vehicleRecallCheck(input) {
		return this._call('vehicleRecallCheck', vehicleTarget(input));
	}

	// 중고차 점검 묶음: 침수·리콜 판정을 한 번에. 일부만 판정되면 판정된 항목만큼만 차감된다.
	usedCarCheck(input) {
		return this._call('usedCarCheck', vehicleTarget(input));
	}

	// 이미 발급받은 부동산 등기부(jobId)에 말소되지 않은 신탁 등기가 있는지.
	registryTrustCheck(jobId) {
		return this._call('registryTrustCheck', { job_id: registryJobId(jobId) });
	}

	// 이미 발급받은 부동산 등기부(jobId)로 공유(지분) 소유인지와 공유자 수. 이름은 응답에 싣지 않는다.
	registrySharedOwnership(jobId) {
		return this._call('registrySharedOwnership', { job_id: registryJobId(jobId) });
	}

	// 건축물대장 사용승인일 기준으로 건물이 years 년(기본 30) 이상 지났는지. 지번 지정은 buildingUseCheck 와 같다.
	buildingAgeCheck(options) {
		const input = pickOptions('options', options, ['pnu', 'sigunguCd', 'bjdongCd', 'bun', 'ji', 'dongNm', 'years']);
		if (!input.pnu && !(input.sigunguCd && input.bjdongCd && input.bun)) throw new TypeError('pnu or sigunguCd, bjdongCd and bun are required.');
		if (input.years !== undefined && !(Number.isInteger(Number(input.years)) && Number(input.years) >= 1 && Number(input.years) <= 100)) throw new TypeError('years must be an integer from 1 to 100.');
		return this._call('buildingAgeCheck', input);
	}

	// 사업자가 휴업·폐업이 아닌 계속사업자인지 예/아니오로 판정한다.
	bizActiveCheck(businessNumber) {
		return this._call('bizActiveCheck', { bizno: normalizeBusinessNumber(businessNumber) });
	}

	// 대표자 이름이 등록된 대표자와 같은지. 공동대표는 한 명만 맞아도 예이며 이름은 응답에 싣지 않는다.
	bizCeoMatch(businessNumber, ceoName) {
		return this._call('bizCeoMatch', { bizno: normalizeBusinessNumber(businessNumber), ceo_name: requiredString('ceoName', ceoName, 100) });
	}

	// 거래처 온보딩 묶음: 정상 영업·대표자 일치·부정당 제재를 한 번에. 판정된 항목만큼만 차감된다.
	partnerOnboardingCheck(businessNumber, ceoName) {
		return this._call('partnerOnboardingCheck', { bizno: normalizeBusinessNumber(businessNumber), ceo_name: requiredString('ceoName', ceoName, 100) });
	}

	// 매매 계약 전 등기부 점검 묶음: 소유자 일치·근저당·처분제한·신탁·공유 5종을 발급한 등기부 하나로 판정한다.
	saleRegistryCheck(jobId, ownerName) {
		return this._call('saleRegistryCheck', { job_id: registryJobId(jobId), owner_name: requiredString('ownerName', ownerName, 100) });
	}

	// 하이패스 미납 여부. 미납이 없으면 과금되지 않는다.
	hipassUnpaid(carNo) {
		return this._call('hipassUnpaid', { car_no: carNumber('carNo', carNo) });
	}

	// 자동차세 계산(비영업용 승용). cc 는 배기량, carAgeYears 는 차령(년)이다.
	vehicleTaxCalc(cc, options) {
		const config = options || {};
		if (cc === undefined || cc === null || cc === '') throw new TypeError('cc is required.');
		return this._call('vehicleTaxCalc', compact({
			cc: optionalRangeInteger('cc', cc, 50, 10000),
			car_age_years: optionalRangeInteger('carAgeYears', config.carAgeYears, 0, 40),
			year: optionalRangeInteger('year', config.year, 2000, 2100)
		}));
	}

	// 주소 표준화·코드 변환. 주소 문자열 또는 { address | pnu, addrType, includeZipcode }.
	geoStandardize(input) {
		const body = geoTarget(input, 'input');
		if (!body.address && !body.pnu) throw new TypeError('address or pnu is required.');
		return this._call('geoStandardize', body);
	}

	// 대량 주소 좌표 변환(최대 50건).
	geoBatchGeocode(addresses, options) {
		return this._call('geoBatchGeocode', Object.assign(
			{ addresses: nonEmptyList('addresses', addresses, 50) },
			pickOptions('options', options, ['addrType', 'dedupe'])
		));
	}

	// 좌표→주소·행정구역. { x, y } 또는 { point: '경도,위도' }.
	geoReverse(input) {
		return this._call('geoReverse', pickOptions('input', input, ['x', 'y', 'point']));
	}

	geoAddressSearch(query, options) {
		return this._call('geoAddressSearch', Object.assign(
			{ query: requiredString('query', query, 200) },
			pickOptions('options', options, ['category', 'page', 'size'])
		));
	}

	// 장소 검색. 기준점(origin 또는 x·y)을 주면 거리순으로 정렬한다.
	geoPlaceSearch(query, options) {
		return this._call('geoPlaceSearch', Object.assign(
			{ query: requiredString('query', query, 200) },
			pickOptions('options', options, ['origin', 'x', 'y', 'radius', 'sort', 'page', 'size'])
		));
	}

	// 행정구역 코드. 주소 문자열 또는 { address | x·y | point, addrType, includeZipcode }.
	geoAdminCode(input) {
		return this._call('geoAdminCode', geoTarget(input, 'input'));
	}

	geoCompareAddress(addressA, addressB, options) {
		return this._call('geoCompareAddress', Object.assign(
			{ addressA: requiredString('addressA', addressA, 300), addressB: requiredString('addressB', addressB, 300) },
			pickOptions('options', options, ['addrType'])
		));
	}

	// 좌표 거리·면적. coordinates 는 ['경도,위도', ...] 또는 [[경도, 위도], ...](2~200개).
	geoMeasure(coordinates, options) {
		return this._call('geoMeasure', Object.assign(
			{ coordinates: nonEmptyList('coordinates', coordinates, 200) },
			pickOptions('options', options, ['mode', 'unit', 'matrix'])
		));
	}

	// GeoJSON 면적·포함 분석. 본문은 1MB 이하여야 한다.
	geoGeojsonAnalyze(geojson, options) {
		if (!geojson || (typeof geojson !== 'object' && typeof geojson !== 'string')) throw new TypeError('geojson must be an object or a JSON string.');
		return this._call('geoGeojsonAnalyze', Object.assign(
			{ geojson },
			pickOptions('options', options, ['simplify', 'point', 'x', 'y', 'includeGeometry'])
		));
	}

	// 주소 품질 진단(최대 20건).
	geoAddressQuality(addresses, options) {
		return this._call('geoAddressQuality', Object.assign(
			{ addresses: nonEmptyList('addresses', addresses, 20) },
			pickOptions('options', options, ['addrType'])
		));
	}

	geoAddressAutocomplete(query, options) {
		return this._call('geoAddressAutocomplete', Object.assign(
			{ query: requiredString('query', query, 200) },
			pickOptions('options', options, ['category', 'size'])
		));
	}

	// 행정구역 경계·면적. query 는 이름(예: 강남구) 또는 코드(예: 11680).
	geoDistrictBoundary(query, options) {
		return this._call('geoDistrictBoundary', Object.assign(
			{ query: requiredString('query', String(query == null ? '' : query), 100) },
			pickOptions('options', options, ['level', 'simplify', 'includeGeometry'])
		));
	}

	// 주변 생활시설. 기준 주소 문자열 또는 { address | x·y | point, radius, categories, limit }.
	geoNeighborhood(input) {
		return this._call('geoNeighborhood', geoTarget(input, 'input'));
	}

	// 부동산 등기 검색. 주소(도로명·지번) 또는 부동산고유번호 14자리. 결과가 많으면 { page } 로 다음 10건을 받는다(쪽마다 40P).
	registryRealestateSearch(query, options) {
		const body = { query: requiredString('query', query, 200) };
		const page = registrySearchPage(options);
		if (page !== undefined) body.page = page;
		return this._call('registryRealestateSearch', body);
	}

	// 법인 등기 검색. corpRegNo(법인등록번호 13자리), bizNo(사업자등록번호 10자리), corpName(상호) 중 하나. page(1~50)를 주면 10건씩 나눠 받는다.
	// corpName 은 registryOffice(관할 등기소)로 좁힐 수 있고, 항상 쪽당 10건이다.
	registryCorporateSearch(input) {
		const body = registryCorporateSearchTarget(input);
		const page = registrySearchPage(input);
		if (page !== undefined) body.page = page;
		return this._call('registryCorporateSearch', body);
	}

	// 등기 열람·발급은 '접수 → 결과 조회' 2단계다(서버 2026-11-17 변경).
	// 접수 때 열람·발급 금액이 차감되고 job_id 를 받는다. 결과 조회는 대기 중 0P, 완료 첫 조회 0P, 재조회 30P.
	// 발급이 실패하면 결과 조회를 호출할 때 접수 차감분을 환급한다(접수 후 24시간 이내). 조회하지 않으면 환급되지 않는다.

	// 접수만 하고 { status, jobId, ... } 를 돌려준다. 이후 waitRegistryResult(jobId) 로 PDF 를 받는다.
	submitRegistryRealestateJob(options) {
		return this._call('createRegistryRealestateJob', registryRealestatePayload(options), null, { output: 'registry' });
	}

	submitRegistryCorporateJob(options) {
		return this._call('createRegistryCorporateJob', registryCorporatePayload(options), null, { output: 'registry' });
	}

	// 결과 조회 1회. 완료면 { status: 'completed', pdf }, 처리 중이면 { status: 'waiting', estimateSeconds }.
	// 실패면 jobId·refunded(이번 조회에서 환급한 포인트)를 담은 ApickApiError 를 던진다.
	getRegistryResult(jobId, options) {
		const id = normalizeRegistryJobId(jobId);
		const { format } = registryWaitOptions({ format: options && options.format });
		return this._call('createRegistryRealestateJob', format ? { format } : {}, null, {
			endpoint: '/rest/registry_jobs/' + encodeURIComponent(id) + '/download',
			json: true,
			output: 'registry',
			timeoutMs: 120000,
			filename: 'registry-' + id + '.pdf',
			registryJobId: id
		});
	}

	// 완료·실패가 될 때까지 결과 조회를 반복한다(기본 4초 간격, 최대 10분). 대기 중 조회는 과금되지 않는다.
	// 시간 안에 끝나지 않으면 code 'APICK_PDF_PREPARING'·jobId 를 담은 오류를 던진다. 나중에 같은 jobId 로 다시 부르면 된다.
	async waitRegistryResult(jobId, options) {
		const id = normalizeRegistryJobId(jobId);
		const wait = registryWaitOptions(options);
		const deadline = Date.now() + wait.timeoutMs;
		for (;;) {
			if (wait.signal && wait.signal.aborted) throw wait.signal.reason || new Error('Aborted');
			const result = await this.getRegistryResult(id, { format: wait.format });
			if (result.status === 'completed') return result;
			if (Date.now() + wait.intervalMs > deadline) {
				throw new ApickApiError(`The registry job is still being processed after ${wait.timeoutMs} ms. Call waitRegistryResult(error.jobId) again later.`, {
					status: 202,
					code: 'APICK_PDF_PREPARING',
					serviceCode: 'REGISTRY_PDF_PREPARING',
					jobId: id
				});
			}
			await waitDelay(wait.intervalMs, wait.signal);
		}
	}

	async _issueRegistry(serviceName, payload, wait) {
		const accepted = await this._call(serviceName, payload, null, { output: 'registry' });
		if (accepted.pdf) return accepted.pdf;
		if (!accepted.jobId) throw new ApickApiError('APICK did not return a registry job_id.', { status: 0, code: 'APICK_INVALID_RESPONSE' });
		const done = await this.waitRegistryResult(accepted.jobId, { intervalMs: wait.intervalMs, timeoutMs: wait.timeoutMs, signal: wait.signal });
		return done.pdf;
	}

	// 부동산 등기 열람·발급: 접수 후 완료될 때까지 기다려 PDF(ApickBinaryResult, jobId 포함)를 돌려준다.
	// 기다리는 시간은 waitTimeoutMs(기본 10분)·pollIntervalMs(기본 4초)·signal 로 정한다.
	createRegistryRealestateJob(options) {
		const payload = registryRealestatePayload(options);
		return this._issueRegistry('createRegistryRealestateJob', payload, registryWaitOptions(pickWait(options)));
	}

	// 법인 등기 열람·발급: 부동산과 같은 방식으로 PDF 를 돌려준다.
	createRegistryCorporateJob(options) {
		const payload = registryCorporatePayload(options);
		return this._issueRegistry('createRegistryCorporateJob', payload, registryWaitOptions(pickWait(options)));
	}

	screenshot(url) {
		return this._call('screenshot', { url: normalizeUrl(url) });
	}

	// 유튜브 공개 영상. url 은 영상 주소(watch·youtu.be·shorts) 또는 11자리 영상 ID를 받는다.
	youtubeMetadata(url) {
		return this._call('youtubeMetadata', { url: requiredString('url', url, 2048) });
	}

	youtubeThumbnail(url) {
		return this._call('youtubeThumbnail', { url: requiredString('url', url, 2048) });
	}

	youtubeSubtitleList(url) {
		return this._call('youtubeSubtitleList', { url: requiredString('url', url, 2048) });
	}

	youtubeSubtitle(url, lang, options) {
		const config = options || {};
		const payload = { url: requiredString('url', url, 2048), lang: requiredString('lang', lang, 32) };
		if (config.format !== undefined) {
			if (!['vtt', 'srt', 'txt'].includes(config.format)) throw new RangeError('format must be vtt, srt or txt.');
			payload.format = config.format;
		}
		if (config.type !== undefined) {
			if (!['any', 'manual', 'auto'].includes(config.type)) throw new RangeError('type must be any, manual or auto.');
			payload.type = config.type;
		}
		return this._call('youtubeSubtitle', payload, null, { filename: 'subtitle.' + (payload.format || 'vtt') });
	}

	// 키워드 검색. 영상·쇼츠·채널·재생목록을 돌려준다.
	youtubeSearch(query, options) {
		const config = options || {};
		return this._call('youtubeSearch', compact({
			query: requiredString('query', query, 200),
			count: optionalRangeInteger('count', config.count, 1, 50),
			sort: optionalChoice('sort', config.sort, ['relevance', 'date', 'views', 'rating']),
			type: optionalChoice('type', config.type, ['any', 'video', 'channel', 'playlist', 'movie']),
			upload_date: optionalChoice('uploadDate', config.uploadDate, ['any', 'hour', 'today', 'week', 'month', 'year']),
			duration: optionalChoice('duration', config.duration, ['any', 'short', 'medium', 'long'])
		}));
	}

	// channel 은 채널 주소, 핸들(@이름) 또는 채널 ID(UC…).
	youtubeChannel(channel, options) {
		const config = options || {};
		return this._call('youtubeChannel', compact({
			channel: requiredString('channel', channel, 2048),
			tab: optionalChoice('tab', config.tab, ['videos', 'shorts', 'streams', 'playlists']),
			count: optionalRangeInteger('count', config.count, 1, 100)
		}));
	}

	youtubePlaylist(url, options) {
		const config = options || {};
		return this._call('youtubePlaylist', compact({ url: requiredString('url', url, 2048), count: optionalRangeInteger('count', config.count, 1, 200) }));
	}

	youtubeHashtag(hashtag, options) {
		const config = options || {};
		return this._call('youtubeHashtag', compact({ hashtag: requiredString('hashtag', hashtag, 101), count: optionalRangeInteger('count', config.count, 1, 100) }));
	}

	youtubeComments(url, options) {
		const config = options || {};
		if (config.replies !== undefined && typeof config.replies !== 'boolean') throw new TypeError('replies must be a boolean.');
		return this._call('youtubeComments', compact({
			url: requiredString('url', url, 2048),
			count: optionalRangeInteger('count', config.count, 1, 200),
			sort: optionalChoice('sort', config.sort, ['top', 'new']),
			replies: config.replies === undefined ? undefined : String(config.replies)
		}));
	}

	async createVideoJob(model, prompt, options) {
		if (!VIDEO_MODELS.includes(model)) throw new RangeError('model must be one of the supported video models.');
		const config = options || {};
		const payload = { prompt: config.mode === 'reference' && prompt === '' ? '' : requiredString('prompt', prompt, 2000) };
		for (const [key, field] of Object.entries({ version:'version', tier:'tier', mode:'mode', duration:'duration', aspectRatio:'aspect_ratio', resolution:'resolution', audio:'audio', negativePrompt:'negative_prompt', seed:'seed', cfgScale:'cfg_scale', idempotencyKey:'idempotency_key' })) {
			if (config[key] !== undefined) payload[field] = config[key];
		}
		const files = [['image', config.image], ['last_image', config.lastImage]];
		for (const input of config.referenceImages || []) files.push(['reference_image', input]);
		for (const input of config.referenceVideos || []) files.push(['reference_video', input]);
		for (const input of config.referenceAudios || []) files.push(['reference_audio', input]);
		const present = files.filter(([, input]) => input !== undefined);
		const request = { endpoint: '/rest/' + model + '/jobs' };
		if (!present.length) return this._call('createVideoJob', payload, null, request);
		const form = new FormData();
		for (const [key, value] of Object.entries(payload)) form.append(key, String(value));
		for (const [field, input] of present) {
			if (field !== 'reference_video' && field !== 'reference_audio') {
				const upload = await normalizeImage(input);
				form.append(field, upload.blob, upload.filename);
			} else {
				let bytes, filename, contentType;
				if (typeof input === 'string') {
					bytes = await require('node:fs/promises').readFile(input);
					filename = require('node:path').basename(input);
					contentType = field === 'reference_audio' ? (/\.wav$/i.test(filename) ? 'audio/wav' : 'audio/mpeg') : /\.webm$/i.test(filename) ? 'video/webm' : /\.mov$/i.test(filename) ? 'video/quicktime' : 'video/mp4';
				} else { bytes = await input.arrayBuffer(); filename = input.name || (field === 'reference_audio' ? 'reference.mp3' : 'reference.mp4'); contentType = input.type || (field === 'reference_audio' ? 'audio/mpeg' : 'video/mp4'); }
				const allowed = field === 'reference_audio' ? ['audio/mpeg', 'audio/wav', 'audio/x-wav'] : ['video/mp4', 'video/quicktime', 'video/webm'];
				const maxBytes = field === 'reference_audio' ? 15 * 1024 * 1024 : 100 * 1024 * 1024;
				if (!allowed.includes(contentType) || bytes.byteLength < 1 || bytes.byteLength > maxBytes) throw new RangeError(field === 'reference_audio' ? 'Invalid reference audio.' : 'Invalid reference video.');
				form.append(field, new Blob([bytes], { type: contentType }), filename);
			}
		}
		return this._call('createVideoJob', null, form, request);
	}

	getVideoJob(model, jobId) {
		if (!VIDEO_MODELS.includes(model) || !/^[a-f0-9]{32}$/.test(jobId)) throw new RangeError('Invalid video model or job ID.');
		return this._call('createVideoJob', null, null, { endpoint:'/rest/'+model+'/jobs/'+jobId, method:'GET', timeoutMs:30_000 });
	}

	downloadVideoResult(model, jobId) {
		if (!VIDEO_MODELS.includes(model) || !/^[a-f0-9]{32}$/.test(jobId)) throw new RangeError('Invalid video model or job ID.');
		return this._call('createVideoJob', null, null, { endpoint:'/rest/'+model+'/jobs/'+jobId+'/result', method:'GET', output:'binary', filename:jobId+'.mp4', timeoutMs:60_000 });
	}

	createTtsJob(text, options) {
		const config = options || {};
		const payload = typeof text==='object' && text!==null ? {...text} : {
			voice_id: normalizeTtsVoice(config.voiceId || 'Kore'),
			text: requiredString('text', text, config.normalizeText === false ? 8000 : 2000)
		};
		if(config.normalizeText!==undefined)payload.normalize_text=config.normalizeText;
		if(config.fallbackPolicy!==undefined||config.fallbackOptions!==undefined||payload.fallback_policy!==undefined||payload.fallback_options!==undefined)throw new TypeError('TTS fallback has retired. Use createGeminiTtsJob or createOpenAiTtsJob.');
		if(payload.normalize_text!==undefined&&typeof payload.normalize_text!=='boolean')throw new TypeError('normalizeText must be boolean.');
		if(payload.voice_id!==undefined)normalizeTtsVoice(payload.voice_id);
		return this._call('createTtsJob',payload,null,{json:true,idempotencyKey:config.idempotencyKey});
	}

	createGeminiTtsJob(input, options) {
		if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Gemini TTS input is required.');
		return this._call('createTtsJob', input, null, {endpoint:'/rest/tts/gemini/jobs',json:true,idempotencyKey:options?.idempotencyKey});
	}
	listGeminiTtsVoices() { return this._call('createTtsJob',null,null,{endpoint:'/rest/tts/gemini/voices',method:'GET'}); }
	createOpenAiTtsJob(input, options) {
		if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('OpenAI TTS input is required.');
		return this._call('createTtsJob',input,null,{endpoint:'/rest/tts/openai/jobs',json:true,idempotencyKey:options?.idempotencyKey});
	}
	listOpenAiTtsVoices() { return this._call('createTtsJob',null,null,{endpoint:'/rest/tts/openai/voices',method:'GET'}); }
	getTtsOptions() { return this._call('createTtsJob',null,null,{endpoint:'/rest/tts/options',method:'GET'}); }
	quoteTts(input) { return this._call('createTtsJob',input,null,{endpoint:'/rest/tts/quote',json:true}); }

	getTtsJob(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('createTtsJob', null, null, { endpoint: '/rest/tts/jobs/' + id, method: 'GET' });
	}

	cancelTtsJob(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('createTtsJob', null, null, { endpoint: '/rest/tts/jobs/' + id + '/cancel' });
	}

	getTtsQuality(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('createTtsJob', null, null, { endpoint: '/rest/tts/jobs/' + id + '/quality', method: 'GET' });
	}

	retryTtsJob(jobId, utteranceIds, idempotencyKey) {
		const id = normalizeTtsJobId(jobId);
		if (!Array.isArray(utteranceIds) || utteranceIds.length > 100 || utteranceIds.some(value => typeof value !== 'string' || !/^u\d{3}$/.test(value))) {
			throw new TypeError('utteranceIds must contain up to 100 uNNN identifiers.');
		}
		if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{8,128}$/.test(idempotencyKey)) {
			throw new TypeError('idempotencyKey must contain 8 to 128 letters, digits, underscores or hyphens.');
		}
		return this._call('createTtsJob', { utterance_ids: [...new Set(utteranceIds)].sort(), idempotency_key: idempotencyKey }, null,
			{ endpoint: '/rest/tts/jobs/' + id + '/retry' });
	}

	downloadTtsCandidate(jobId, candidateId) {
		const id = normalizeTtsJobId(jobId);
		if (typeof candidateId !== 'string' || !/^[a-f0-9]{32}$/.test(candidateId)) throw new TypeError('candidateId must be a 32-character hexadecimal identifier.');
		return this._call('createTtsJob', null, null, { endpoint: '/rest/tts/jobs/' + id + '/candidates/' + candidateId + '/audio',
			method: 'GET', output: 'binary', filename: candidateId + '.wav' });
	}

	downloadTtsResult(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('createTtsJob', null, null, {
			endpoint: '/rest/tts/jobs/' + id + '/result',
			method: 'GET',
			output: 'binary',
			filename: id + '.mp3'
		});
	}

	downloadTtsSubtitles(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('createTtsJob', null, null, {
			endpoint: '/rest/tts/jobs/' + id + '/subtitles',
			method: 'GET',
			output: 'binary',
			filename: id + '.ass'
		});
	}

	htmlToPdf(html, options) {
		const config = options || {};
		return this._call('htmlToPdf', {
			html: requiredString('html', html),
			pagination: config.pagination ? 1 : 0
		});
	}

	documentCreate(options) {
		return this._call('documentCreate', options);
	}

	documentList(options = {}) {
		return this._call('documentList', options);
	}

	documentGet(options) {
		return this._call('documentGet', options);
	}

	documentUpdate(options) {
		return this._call('documentUpdate', options);
	}

	documentDelete(options) {
		return this._call('documentDelete', options);
	}

	documentAiWrite(options) {
		return this._call('documentAiWrite', options);
	}

	documentQuote(options) {
		return this._call('documentQuote', options);
	}

	documentDownload(options) {
		return this._call('documentDownload', options);
	}

	documentQuota(options = {}) { return this._call('documentQuota', options); }
	documentTemplate(options = {}) { return this._call('documentTemplate', options); }
	documentTemplates(options = {}) { return this._call('documentTemplates', options); }
	documentAssist(options = {}) { return this._call('documentAssist', options); }
	documentReview(options = {}) { return this._call('documentReview', options); }
	documentAttachmentList(options = {}) { return this._call('documentAttachmentList', options); }
	documentAttachmentAdd(options = {}) { return this._call('documentAttachmentAdd', options); }
	documentAttachmentRemove(options = {}) { return this._call('documentAttachmentRemove', options); }
	documentDownloadBundle(options = {}) { return this._call('documentDownloadBundle', options); }
	documentDownloadPdf(options = {}) { return this._call('documentDownloadPdf', options); }
	documentWorkflowQuote(options = {}) { return this._call('documentWorkflowQuote', options); }
	documentWorkflowStart(options = {}) { return this._call('documentWorkflowStart', options); }
	documentWorkflowGet(options = {}) { return this._call('documentWorkflowGet', options); }
	documentWorkflowAnswer(options = {}) { return this._call('documentWorkflowAnswer', options); }
	documentWorkflowApply(options = {}) { return this._call('documentWorkflowApply', options); }
	documentWorkflowCancel(options = {}) { return this._call('documentWorkflowCancel', options); }
	documentVerify(options = {}) { return this._call('documentVerify', options); }
	documentFinalize(options = {}) { return this._call('documentFinalize', options); }

	formDocument(form, options) {
		return this._call('formDocument', buildFormPayload(form, options));
	}

	/** 서식 묶음 — 최대 10건을 한 번에 만들어 ZIP 하나로 받는다(성공한 건만 합계 과금). */
	formBundle(forms) {
		if (!Array.isArray(forms) || !forms.length) throw new TypeError('forms must be a non-empty array.');
		if (forms.length > 10) throw new RangeError('forms must not exceed 10 items.');
		return this._call('formBundle', { forms: forms.map(function (item, index) {
			return buildFormPayload(item && item.form, item || {}, 'forms[' + index + '].');
		}) });
	}

	/** 무료 — 서식 목록을 분류·검색어로 좁혀 돌려준다. */
	formList(options) {
		const config = options || {};
		const payload = {};
		if (config.category !== undefined) payload.category = requiredString('category', config.category);
		if (config.keyword !== undefined) payload.keyword = requiredString('keyword', config.keyword);
		return this._call('formList', payload);
	}

	/** 무료 — 서식 1종의 입력 항목 정의를 돌려준다. */
	formFields(form) {
		return this._call('formFields', { form: requiredString('form', form) });
	}

	/** 무료 — 문서를 만들지 않고 인식 결과와 비어 있는 필수 항목만 확인한다. */
	formPreview(form, options) {
		const config = options || {};
		const payload = { form: requiredString('form', form) };
		if (config.text !== undefined) payload.text = requiredString('text', config.text, 5000);
		if (config.data !== undefined) {
			if (!config.data || typeof config.data !== 'object' || Array.isArray(config.data)) {
				throw new TypeError('data must be a plain object.');
			}
			payload.data = config.data;
		}
		return this._call('formPreview', payload);
	}

	/** AI 채우기 — 상황 설명에서 서식 항목 값만 골라 돌려준다(문서는 만들지 않는다). 받은 values 를 formDocument 의 data 로 넘긴다. */
	formAiFill(form, text, options) {
		const config = options || {};
		const payload = { form: requiredString('form', form), text: requiredString('text', text, 3000) };
		if (config.data !== undefined) {
			if (!config.data || typeof config.data !== 'object' || Array.isArray(config.data)) {
				throw new TypeError('data must be a plain object.');
			}
			payload.data = config.data;
		}
		return this._call('formAiFill', payload);
	}

	jsonToExcel(data, options) {
		if (!Array.isArray(data)) throw new TypeError('data must be an array.');
		const config = options || {};
		const payload = { data_list: data };
		if (config.sheetName !== undefined) payload.sheet_name = requiredString('sheetName', config.sheetName);
		return this._call('jsonToExcel', payload);
	}

	summarize(text) {
		return this._call('summarize', { text: requiredString('text', text, 100_000) });
	}

	polish(text) {
		return this._call('polish', { text: requiredString('text', text, 100_000) });
	}

	_imageOptions(prompt, options, maxCount) {
		const config = options || {};
		for (const key of ['model', 'count', 'n', 'outputCompression', 'input_fidelity', 'moderation', 'mask', 'maskFilename', 'maskContentType']) {
			if (Object.prototype.hasOwnProperty.call(config, key)) throw new TypeError(`${key} is not a supported image option.`);
		}
		const imageCount = positiveInteger('imageCount', config.imageCount, 1);
		if (imageCount > maxCount) throw new RangeError(`imageCount must not exceed ${maxCount}.`);
		const size = config.size || '1024x1024';
		if (!IMAGE_AI_SIZE_SET.has(size)) throw new TypeError(`size must be one of: ${IMAGE_AI_SIZES.join(', ')}.`);
		const payload = {
			prompt: requiredString('prompt', prompt, 28_000), image_count: imageCount,
			size, output_format: config.outputFormat || 'png',
			background: config.background || 'auto'
		};
		if (config.quality !== undefined) {
			if (!IMAGE_AI_QUALITIES.includes(config.quality)) throw new TypeError(`quality must be one of: ${IMAGE_AI_QUALITIES.join(', ')}.`);
			payload.quality = config.quality;
		}
		// 서버가 같은 요청도 매번 새로 생성·과금하므로 idempotencyKey 는 보내지 않는다(예전 코드 호환을 위해 받기만 한다).
		return payload;
	}

	async generateImages(prompt, options) {
		const config = options || {}, payload = this._imageOptions(prompt, config, 4);
		if (config.referenceImage === undefined) return this._call('generateImages', payload);
		const uploadOptions = {
			filename: config.referenceFilename, contentType: config.referenceContentType,
			allowedTypes:['image/png','image/jpeg','image/webp'], maxBytes:MAX_IMAGE_AI_BYTES,
			typeError:'referenceImage must be PNG, JPEG, or WebP.'
		};
		const source = await normalizeImage(config.referenceImage, uploadOptions), form = new FormData();
		Object.entries(payload).forEach(([key,value]) => form.append(key, String(value)));
		form.append('reference_image', source.blob, source.filename);
		return this._call('generateImages', null, form);
	}

	async editImages(image, prompt, options) {
		const config = options || {}, payload = this._imageOptions(prompt, config, 4);
		const uploadOptions = Object.assign({}, config, { allowedTypes:['image/png','image/jpeg','image/webp'], maxBytes:MAX_IMAGE_AI_BYTES, typeError:'image must be PNG, JPEG, or WebP.' });
		const source = await normalizeImage(image, uploadOptions), form = new FormData();
		Object.entries(payload).forEach(([key,value]) => form.append(key, String(value)));
		form.append('image', source.blob, source.filename);
		return this._call('generateImages', null, form, { endpoint:'/rest/image-generation/edit' });
	}

	async createImageGenerationJob(prompt, options) {
		const config = options || {}, payload = this._imageOptions(prompt, config, 50);
		if (config.referenceImage === undefined) return this._call('generateImages', payload, null, { endpoint:'/rest/image-generation/jobs/generate', timeoutMs:60_000 });
		const uploadOptions = {
			filename: config.referenceFilename, contentType: config.referenceContentType,
			allowedTypes:['image/png','image/jpeg','image/webp'], maxBytes:MAX_IMAGE_AI_BYTES,
			typeError:'referenceImage must be PNG, JPEG, or WebP.'
		};
		const source = await normalizeImage(config.referenceImage, uploadOptions), form = new FormData();
		Object.entries(payload).forEach(([key,value]) => form.append(key, String(value)));
		form.append('reference_image', source.blob, source.filename);
		return this._call('generateImages', null, form, { endpoint:'/rest/image-generation/jobs/generate', timeoutMs:60_000 });
	}

	async createImageEditJob(image, prompt, options) {
		const config = options || {}, payload = this._imageOptions(prompt, config, 50);
		const uploadOptions = Object.assign({}, config, { allowedTypes:['image/png','image/jpeg','image/webp'], maxBytes:MAX_IMAGE_AI_BYTES, typeError:'image must be PNG, JPEG, or WebP.' });
		const source = await normalizeImage(image, uploadOptions), form = new FormData();
		Object.entries(payload).forEach(([key,value]) => form.append(key, String(value)));
		form.append('image', source.blob, source.filename);
		return this._call('generateImages', null, form, { endpoint:'/rest/image-generation/jobs/edit', timeoutMs:60_000 });
	}

	getImageJob(jobId) {
		const id = normalizeTtsJobId(jobId);
		return this._call('generateImages', null, null, { endpoint:'/rest/image-generation/jobs/'+id, method:'GET', timeoutMs:30_000 });
	}

	downloadImageJobImage(jobId, index) {
		const id=normalizeTtsJobId(jobId), value=Number(index);
		if(!Number.isInteger(value)||value<0||value>49) throw new RangeError('index must be an integer from 0 through 49.');
		return this._call('generateImages', null, null, { endpoint:'/rest/image-generation/jobs/'+id+'/images/'+value, method:'GET', output:'binary', filename:id+'-'+value+'.bin', timeoutMs:60_000 });
	}

	downloadImageJobArchive(jobId) {
		const id=normalizeTtsJobId(jobId);
		return this._call('generateImages', null, null, { endpoint:'/rest/image-generation/jobs/'+id+'/result', method:'GET', output:'binary', filename:id+'.zip', timeoutMs:60_000 });
	}

	// 간편인증 기반 조회 상품: 인증 요청(request*) 뒤 결과 조회(get*)로 폴링한다.
	// 요금은 접수 때 전액 결제하고, 결과는 1회 무료·2회부터 회당 20P 다.
	requestEmployment(input) {
		const payload = dataRequestInput(input);
		const insuranceYears = optionalRangeInteger('insuranceYears', (input || {}).insuranceYears, 1, 3);
		if (insuranceYears !== undefined) payload.insuranceYears = insuranceYears;
		return this._call('requestEmployment', payload);
	}

	getEmployment(transactionId) {
		return this._call('requestEmployment', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_employment' });
	}

	requestPersonalIncome(input) {
		const payload = dataRequestInput(input, true);
		const incomeYears = optionalRangeInteger('incomeYears', (input || {}).incomeYears, 1, 5);
		if (incomeYears !== undefined) payload.incomeYears = incomeYears;
		return this._call('requestPersonalIncome', payload);
	}

	getPersonalIncome(transactionId) {
		return this._call('requestPersonalIncome', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_personal_income' });
	}

	requestNpsJoinHistory(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		const from = normalizeYearMonth('from', config.from);
		const to = normalizeYearMonth('to', config.to);
		if (from !== undefined) payload.from = from;
		if (to !== undefined) payload.to = to;
		return this._call('requestNpsJoinHistory', payload);
	}

	getNpsJoinHistory(transactionId) {
		return this._call('requestNpsJoinHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_join_history' });
	}

	requestNpsDeductionCert(input) {
		const payload = dataRequestInput(input);
		const years = optionalRangeInteger('years', (input || {}).years, 1, 5);
		if (years !== undefined) payload.years = years;
		return this._call('requestNpsDeductionCert', payload);
	}

	getNpsDeductionCert(transactionId) {
		return this._call('requestNpsDeductionCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_deduction_cert' });
	}

	requestNpsCareerHistory(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		const from = normalizeYearMonth('from', config.from);
		const to = normalizeYearMonth('to', config.to);
		if (from !== undefined) payload.from = from;
		if (to !== undefined) payload.to = to;
		return this._call('requestNpsCareerHistory', payload);
	}

	getNpsCareerHistory(transactionId) {
		return this._call('requestNpsCareerHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_career_history' });
	}

	// 국민연금 증명서 발급 9종. 기본은 조회값만, pdf: true 또는 format: 'pdf'|'both' 면 PDF 를 발급한다.

	requestNpsJoinCert(input) {
		return this._call('requestNpsJoinCert', npsCertPayload(input, ['lang']));
	}

	getNpsJoinCert(transactionId) {
		return this._call('requestNpsJoinCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_join_cert' });
	}

	requestNpsCareerCert(input) {
		return this._call('requestNpsCareerCert', npsCertPayload(input, ['lang']));
	}

	getNpsCareerCert(transactionId) {
		return this._call('requestNpsCareerCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_career_cert' });
	}

	requestNpsLumpSumCert(input) {
		return this._call('requestNpsLumpSumCert', npsCertPayload(input, ['lang']));
	}

	getNpsLumpSumCert(transactionId) {
		return this._call('requestNpsLumpSumCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_lump_sum_cert' });
	}

	requestNpsRehabilitationCert(input) {
		return this._call('requestNpsRehabilitationCert', npsCertPayload(input, []));
	}

	getNpsRehabilitationCert(transactionId) {
		return this._call('requestNpsRehabilitationCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_rehabilitation_cert' });
	}

	requestNpsPensionTaxCert(input) {
		return this._call('requestNpsPensionTaxCert', npsCertPayload(input, ['year']));
	}

	getNpsPensionTaxCert(transactionId) {
		return this._call('requestNpsPensionTaxCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_pension_tax_cert' });
	}

	requestNpsPensionPaymentCert(input) {
		return this._call('requestNpsPensionPaymentCert', npsCertPayload(input, ['lang']));
	}

	getNpsPensionPaymentCert(transactionId) {
		return this._call('requestNpsPensionPaymentCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_pension_payment_cert' });
	}

	requestNpsMemberCert(input) {
		return this._call('requestNpsMemberCert', npsCertPayload(input, ['maskRrn']));
	}

	getNpsMemberCert(transactionId) {
		return this._call('requestNpsMemberCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_member_cert' });
	}

	requestNpsPaidCert(input) {
		return this._call('requestNpsPaidCert', npsCertPayload(input, ['workplaceNo', 'fromYear', 'toYear']));
	}

	getNpsPaidCert(transactionId) {
		return this._call('requestNpsPaidCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_paid_cert' });
	}

	requestNpsContributionUnpaidCert(input) {
		return this._call('requestNpsContributionUnpaidCert', npsCertPayload(input, []));
	}

	getNpsContributionUnpaidCert(transactionId) {
		return this._call('requestNpsContributionUnpaidCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_contribution_unpaid_cert' });
	}

	requestDrivingLicense(input) {
		return this._call('requestDrivingLicense', dataRequestInput(input));
	}

	getDrivingLicense(transactionId) {
		return this._call('requestDrivingLicense', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_driving_license' });
	}

	// 운전면허 유효 확인: 본인 간편인증 후 취소·정지·갱신기간 경과 여부를 예/아니오로 돌려준다.
	requestDrivingLicenseValid(input) {
		return this._call('requestDrivingLicenseValid', dataRequestInput(input));
	}

	getDrivingLicenseValid(transactionId) {
		return this._call('requestDrivingLicenseValid', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_driving_license_valid' });
	}

	requestHealthCheckup(input) {
		return this._call('requestHealthCheckup', dataRequestInput(input));
	}

	getHealthCheckup(transactionId) {
		return this._call('requestHealthCheckup', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_health_checkup' });
	}

	requestCashReceiptDeduction(input) {
		const payload = dataRequestInput(input, true);
		const incomeYears = optionalRangeInteger('incomeYears', (input || {}).incomeYears, 1, 3);
		if (incomeYears !== undefined) payload.incomeYears = incomeYears;
		return this._call('requestCashReceiptDeduction', payload);
	}

	getCashReceiptDeduction(transactionId) {
		return this._call('requestCashReceiptDeduction', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_cash_receipt_deduction' });
	}

	requestTaxReturnHistory(input) {
		const payload = dataRequestInput(input, true);
		const years = optionalRangeInteger('years', (input || {}).years, 1, 10);
		if (years !== undefined) payload.years = years;
		return this._call('requestTaxReturnHistory', payload);
	}

	getTaxReturnHistory(transactionId) {
		return this._call('requestTaxReturnHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_tax_return_history' });
	}

	// 세무 민원증명 발급. 신청인 본인명의이고 발급 1건 60P 정액이다.
	// 응답은 format(pdf·json·both)으로 고른다. json 이면 발급된 PDF를 파싱한 PDF데이터가 함께 온다.
	requestIncomeAmountCert(input) {
		return this._call('requestIncomeAmountCert', hometaxCertInput(input, INCOME_AMOUNT_CERT_OPTIONS));
	}

	getIncomeAmountCert(transactionId) {
		return this._call('requestIncomeAmountCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_income_amount_cert' });
	}

	requestPensionCreditCert(input) {
		return this._call('requestPensionCreditCert', hometaxCertInput(input, PENSION_CREDIT_CERT_OPTIONS));
	}

	getPensionCreditCert(transactionId) {
		return this._call('requestPensionCreditCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pension_credit_cert' });
	}

	requestFactCert(input) {
		return this._call('requestFactCert', hometaxCertInput(input, FACT_CERT_OPTIONS));
	}

	getFactCert(transactionId) {
		return this._call('requestFactCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_fact_cert' });
	}

	requestTaxClearanceCert(input) {
		return this._call('requestTaxClearanceCert', hometaxCertInput(input, TAX_CLEARANCE_CERT_OPTIONS));
	}

	getTaxClearanceCert(transactionId) {
		return this._call('requestTaxClearanceCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_tax_clearance_cert' });
	}

	// 소득 증빙서류 통합발급. 소득금액증명·연금보험료등 소득세액 공제확인서를 승인 한 번으로 발급한다.
	// 결과는 result.incomeAmountCert·result.pensionCreditCert 로 나뉘어 온다. 접수 때 104P, 결과 1회 무료·2회부터 20P.
	requestIncomeCertBundle(input) {
		return this._call('requestIncomeCertBundle', hometaxCertInput(input, INCOME_CERT_BUNDLE_OPTIONS));
	}

	getIncomeCertBundle(transactionId) {
		return this._call('requestIncomeCertBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_income_cert_bundle' });
	}

	// 사업자 증빙서류 통합발급. 사업자등록증명·부가가치세 과세표준증명·표준재무제표증명을 함께 발급한다.
	// 결과는 result.businessRegistrationCert·vatTaxBaseCert·financialStatementCert 로 나뉜다. 접수 때 146P, 결과 1회 무료·2회부터 20P.
	requestBusinessCertBundle(input) {
		return this._call('requestBusinessCertBundle', businessCertBundleInput(input));
	}

	getBusinessCertBundle(transactionId) {
		return this._call('requestBusinessCertBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_business_cert_bundle' });
	}

	// 사업자 단위 증명. business_no 는 증명 대상 사업자등록번호 10자리다.
	requestBusinessRegistrationCert(input) {
		return this._call('requestBusinessRegistrationCert', hometaxCertInput(input, BUSINESS_REGISTRATION_CERT_OPTIONS));
	}

	getBusinessRegistrationCert(transactionId) {
		return this._call('requestBusinessRegistrationCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_business_registration_cert' });
	}

	requestVatTaxBaseCert(input) {
		return this._call('requestVatTaxBaseCert', hometaxCertInput(input, VAT_TAX_BASE_CERT_OPTIONS));
	}

	getVatTaxBaseCert(transactionId) {
		return this._call('requestVatTaxBaseCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_vat_tax_base_cert' });
	}

	requestFinancialStatementCert(input) {
		return this._call('requestFinancialStatementCert', hometaxCertInput(input, FINANCIAL_STATEMENT_CERT_OPTIONS));
	}

	getFinancialStatementCert(transactionId) {
		return this._call('requestFinancialStatementCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_financial_statement_cert' });
	}

	requestClosureCert(input) {
		return this._call('requestClosureCert', hometaxCertInput(input, CLOSURE_CERT_OPTIONS));
	}

	getClosureCert(transactionId) {
		return this._call('requestClosureCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_closure_cert' });
	}

	// 주민등록표 등본·초본 발급. 건당 80P 정액이고 결과에 PDF 원본(base64)·해시가 함께 온다.
	requestResidentRegistration(input) {
		const config = input || {};
		const payload = Object.assign(dataRequestInput(config), residentAddressInput(config));
		residentOptionsInput(config, payload);
		return this._call('requestResidentRegistration', payload);
	}

	getResidentRegistration(transactionId) {
		return this._call('requestResidentRegistration', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_resident_registration' });
	}

	requestResidentRegistrationCho(input) {
		const config = input || {};
		const payload = Object.assign(dataRequestInput(config), residentAddressInput(config));
		residentOptionsInput(config, payload);
		return this._call('requestResidentRegistrationCho', payload);
	}

	getResidentRegistrationCho(transactionId) {
		return this._call('requestResidentRegistrationCho', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_resident_registration_cho' });
	}

	requestVehicleRegisterDoc(input) {
		const payload = dataRequestInput(input);
		Object.assign(payload, vehicleRegisterInput(input));
		return this._call('requestVehicleRegisterDoc', payload);
	}

	getVehicleRegisterDoc(transactionId) {
		return this._call('requestVehicleRegisterDoc', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_vehicle_register_doc' });
	}

	// 민원서류 통합 조회. 한 번의 인증으로 고른 상품만 조회하고, 단가는 고른 상품의 합으로 정해진다.
	requestGov24Bundle(input) {
		const config = input || {};
		const products = gov24BundleProductsInput(config.products);
		const payload = dataRequestInput(config);
		payload.products = products;
		if (products.split(',').includes('vehicle_register_doc')) Object.assign(payload, vehicleRegisterInput(config));
		// 등본·초본을 고를 때만 주민등록 주소지가 필요하다.
		if (products.split(',').some(function(key) { return key.indexOf('resident_registration') === 0; })) {
			Object.assign(payload, residentAddressInput(config));
			residentOptionsInput(config, payload);
		}
		return this._call('requestGov24Bundle', payload);
	}

	getGov24Bundle(transactionId) {
		return this._call('requestGov24Bundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_gov24_bundle' });
	}

	// 국민연금 통합조회. 세 조회가 같은 인증 단위라 승인은 한 번이고, 단가는 묶음 하나로 정해진다.
	requestNpsBundle(input) {
		return this._call('requestNpsBundle', bundleOptionsInput(input, NPS_BUNDLE_OPTIONS));
	}

	getNpsBundle(transactionId) {
		return this._call('requestNpsBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_bundle' });
	}

	// 개인 국세 통합조회. 한 번의 인증으로 고른 조회만 실행하고, 단가는 고른 상품의 합으로 정해진다.
	requestHometaxBundle(input) {
		const config = input || {};
		const payload = bundleOptionsInput(config, HOMETAX_BUNDLE_OPTIONS, true);
		payload.products = bundleProductsInput(config.products, HOMETAX_BUNDLE_PRODUCT_SET);
		return this._call('requestHometaxBundle', payload);
	}

	getHometaxBundle(transactionId) {
		return this._call('requestHometaxBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_hometax_bundle' });
	}

	// 사업자 국세 통합조회. 사업자 조회라 대표자 본인 확인(bind_id 또는 agreed)을 함께 받는다.
	requestHometaxBizBundle(input) {
		const config = input || {};
		const payload = bundleOptionsInput(config, HOMETAX_BIZ_BUNDLE_OPTIONS, true);
		payload.products = bundleProductsInput(config.products, HOMETAX_BIZ_BUNDLE_PRODUCT_SET);
		if (config.business_no !== undefined && config.business_no !== null && config.business_no !== '') {
			payload.business_no = normalizeBusinessNumber(config.business_no);
		}
		if (config.agreed === true) payload.agreed = 'true';
		else if (config.agreed !== undefined && config.agreed !== false) throw new TypeError('agreed must be a boolean.');
		if (!payload.bind_id && payload.agreed !== 'true') {
			throw new TypeError('agreed must be true when bind_id is not provided.');
		}
		return this._call('requestHometaxBizBundle', payload);
	}

	getHometaxBizBundle(transactionId) {
		return this._call('requestHometaxBizBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_hometax_biz_bundle' });
	}

	// 경찰청 교통민원 본인 조회 12종과 통합 묶음. 간편인증 승인 한 번으로 운전면허·벌점·단속·과태료·범칙금을 읽는다.

	requestEfineLicenseInfo(input) {
		return this._call('requestEfineLicenseInfo', efineRequestInput(input));
	}

	getEfineLicenseInfo(transactionId) {
		return this._call('requestEfineLicenseInfo', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_license_info' });
	}

	requestEfinePenaltyPoints(input) {
		return this._call('requestEfinePenaltyPoints', efineRequestInput(input));
	}

	getEfinePenaltyPoints(transactionId) {
		return this._call('requestEfinePenaltyPoints', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_penalty_points' });
	}

	requestEfineLicenseSuspension(input) {
		return this._call('requestEfineLicenseSuspension', efineRequestInput(input));
	}

	getEfineLicenseSuspension(transactionId) {
		return this._call('requestEfineLicenseSuspension', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_license_suspension' });
	}

	requestEfineLicenseIncapacity(input) {
		return this._call('requestEfineLicenseIncapacity', efineRequestInput(input));
	}

	getEfineLicenseIncapacity(transactionId) {
		return this._call('requestEfineLicenseIncapacity', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_license_incapacity' });
	}

	requestEfineInternationalLicense(input) {
		return this._call('requestEfineInternationalLicense', efineRequestInput(input));
	}

	getEfineInternationalLicense(transactionId) {
		return this._call('requestEfineInternationalLicense', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_international_license' });
	}

	requestEfineMuinList(input) {
		return this._call('requestEfineMuinList', efineRequestInput(input));
	}

	getEfineMuinList(transactionId) {
		return this._call('requestEfineMuinList', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_muin_list' });
	}

	requestEfineFineUnpaid(input) {
		return this._call('requestEfineFineUnpaid', efineRequestInput(input));
	}

	getEfineFineUnpaid(transactionId) {
		return this._call('requestEfineFineUnpaid', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_fine_unpaid' });
	}

	requestEfineFinePaid(input) {
		return this._call('requestEfineFinePaid', efineRequestInput(input));
	}

	getEfineFinePaid(transactionId) {
		return this._call('requestEfineFinePaid', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_fine_paid' });
	}

	requestEfinePenaltyUnpaid(input) {
		return this._call('requestEfinePenaltyUnpaid', efineRequestInput(input));
	}

	getEfinePenaltyUnpaid(transactionId) {
		return this._call('requestEfinePenaltyUnpaid', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_penalty_unpaid' });
	}

	requestEfinePenaltyPaid(input) {
		return this._call('requestEfinePenaltyPaid', efineRequestInput(input));
	}

	getEfinePenaltyPaid(transactionId) {
		return this._call('requestEfinePenaltyPaid', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_penalty_paid' });
	}

	requestEfineViolationCheck(input) {
		return this._call('requestEfineViolationCheck', efineRequestInput(input));
	}

	getEfineViolationCheck(transactionId) {
		return this._call('requestEfineViolationCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_violation_check' });
	}

	requestEfineAccidentConfirm(input) {
		return this._call('requestEfineAccidentConfirm', efineRequestInput(input));
	}

	getEfineAccidentConfirm(transactionId) {
		return this._call('requestEfineAccidentConfirm', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_accident_confirm' });
	}

	// 교통민원 통합조회. 한 번의 인증으로 고른 상품만 실행하고, 단가는 고른 상품의 합으로 정해진다.
	requestEfineBundle(input) {
		const config = input || {};
		const payload = efineRequestInput(config);
		payload.products = bundleProductsInput(config.products, EFINE_BUNDLE_PRODUCT_SET);
		return this._call('requestEfineBundle', payload);
	}

	getEfineBundle(transactionId) {
		return this._call('requestEfineBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_efine_bundle' });
	}

	// 정부24 간편인증 조회 12종(2026-11-21): 접수(request*) 뒤 결과 조회(get*)로 폴링한다.
	requestEmploymentInsuranceBurden(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		payload.bizRegNo = requiredString('bizRegNo', config.bizRegNo, 30);
		const insuranceYear = optionalYear('insuranceYear', config.insuranceYear);
		if (insuranceYear !== undefined) payload.insuranceYear = insuranceYear;
		if (config.rounding !== undefined) payload.rounding = optionalChoice('rounding', config.rounding, ['Y', 'N']);
		if (config.repRrno !== undefined && config.repRrno !== '') payload.repRrno = String(config.repRrno);
		return this._call('requestEmploymentInsuranceBurden', payload);
	}

	getEmploymentInsuranceBurden(transactionId) {
		return this._call('requestEmploymentInsuranceBurden', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_employment_insurance_burden' });
	}

	requestGwangjuWaterBill(input) {
		const payload = dataRequestInput(input);
		payload.receiptNo = requiredString('receiptNo', (input || {}).receiptNo, 50);
		return this._call('requestGwangjuWaterBill', payload);
	}

	getGwangjuWaterBill(transactionId) {
		return this._call('requestGwangjuWaterBill', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_gwangju_water_bill' });
	}

	requestTechCertVerify(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		payload.certNo = requiredString('certNo', config.certNo, 50);
		if (config.instCd !== undefined && config.instCd !== '') payload.instCd = String(config.instCd);
		return this._call('requestTechCertVerify', payload);
	}

	getTechCertVerify(transactionId) {
		return this._call('requestTechCertVerify', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_tech_cert_verify' });
	}

	requestSocialInsuranceWorkplace(input) {
		const payload = dataRequestInput(input);
		payload.unifiedNo = requiredString('unifiedNo', (input || {}).unifiedNo, 50);
		return this._call('requestSocialInsuranceWorkplace', payload);
	}

	getSocialInsuranceWorkplace(transactionId) {
		return this._call('requestSocialInsuranceWorkplace', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_social_insurance_workplace' });
	}

	requestNhisPremiumStatus(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		if (config.se !== undefined && config.se !== '') payload.se = String(config.se);
		if (config.fromYm !== undefined && config.fromYm !== '') payload.fromYm = String(config.fromYm);
		if (config.toYm !== undefined && config.toYm !== '') payload.toYm = String(config.toYm);
		return this._call('requestNhisPremiumStatus', payload);
	}

	getNhisPremiumStatus(transactionId) {
		return this._call('requestNhisPremiumStatus', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nhis_premium_status' });
	}

	requestAccidentFree7y(input) {
		return this._call('requestAccidentFree7y', dataRequestInput(input));
	}

	getAccidentFree7y(transactionId) {
		return this._call('requestAccidentFree7y', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_accident_free_7y' });
	}

	requestFranchiseSalesTotal(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		payload.bizNo = requiredString('bizNo', config.bizNo, 10);
		const year = optionalYear('year', config.year);
		if (year !== undefined) payload.year = year;
		return this._call('requestFranchiseSalesTotal', payload);
	}

	getFranchiseSalesTotal(transactionId) {
		return this._call('requestFranchiseSalesTotal', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_franchise_sales_total' });
	}

	requestBizPurchaseTotal(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		payload.bizNo = requiredString('bizNo', config.bizNo, 10);
		const year = optionalYear('year', config.year);
		if (year !== undefined) payload.year = year;
		return this._call('requestBizPurchaseTotal', payload);
	}

	getBizPurchaseTotal(transactionId) {
		return this._call('requestBizPurchaseTotal', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_biz_purchase_total' });
	}

	requestConsumerUsageTotal(input) {
		const payload = dataRequestInput(input);
		const year = optionalYear('year', (input || {}).year);
		if (year !== undefined) payload.year = year;
		return this._call('requestConsumerUsageTotal', payload);
	}

	getConsumerUsageTotal(transactionId) {
		return this._call('requestConsumerUsageTotal', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_consumer_usage_total' });
	}

	requestStandardPayHistory(input) {
		const payload = dataRequestInput(input);
		const config = input || {};
		if (config.insrncSe !== undefined && config.insrncSe !== '') payload.insrncSe = String(config.insrncSe);
		payload.workplaceName = requiredString('workplaceName', config.workplaceName, 100);
		payload.ownerName = requiredString('ownerName', config.ownerName, 50);
		payload.ownerRrno = requiredString('ownerRrno', config.ownerRrno, 13);
		const insuranceYear = optionalYear('insuranceYear', config.insuranceYear);
		if (insuranceYear !== undefined) payload.insuranceYear = insuranceYear;
		return this._call('requestStandardPayHistory', payload);
	}

	getStandardPayHistory(transactionId) {
		return this._call('requestStandardPayHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_standard_pay_history' });
	}

	requestPassportStatus(input) {
		const payload = dataRequestInput(input);
		payload.unityRcptNo = requiredString('unityRcptNo', (input || {}).unityRcptNo, 50);
		return this._call('requestPassportStatus', payload);
	}

	getPassportStatus(transactionId) {
		return this._call('requestPassportStatus', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_passport_status' });
	}

	requestPassportHistory(input) {
		return this._call('requestPassportHistory', dataRequestInput(input));
	}

	getPassportHistory(transactionId) {
		return this._call('requestPassportHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_passport_history' });
	}

	// 2026-12-15 신규 상품 85종.
	publicPrice(params, options) {
		return this._call('publicPrice', plainParams(params), null, callOptions(options));
	}

	courtAuctionAddress(params, options) {
		return this._call('courtAuctionAddress', plainParams(params), null, callOptions(options));
	}

	courtAuctionEstimate(params, options) {
		return this._call('courtAuctionEstimate', plainParams(params), null, callOptions(options));
	}

	courtAuctionStats(params, options) {
		return this._call('courtAuctionStats', plainParams(params), null, callOptions(options));
	}

	courtAuctionMarket(params, options) {
		return this._call('courtAuctionMarket', plainParams(params), null, callOptions(options));
	}

	courtAuctionRights(params, options) {
		return this._call('courtAuctionRights', plainParams(params), null, callOptions(options));
	}

	courtAuctionReport(params, options) {
		return this._call('courtAuctionReport', plainParams(params), null, callOptions(options));
	}

	courtAuctionAi(params, options) {
		return this._call('courtAuctionAi', plainParams(params), null, callOptions(options));
	}

	courtAuctionBidCalc(params, options) {
		return this._call('courtAuctionBidCalc', plainParams(params), null, callOptions(options));
	}

	courtAuctionBatch(params, options) {
		return this._call('courtAuctionBatch', plainParams(params), null, callOptions(options));
	}

	courtAuctionBrief(params, options) {
		return this._call('courtAuctionBrief', plainParams(params), null, callOptions(options));
	}

	courtAuctionRecommend(params, options) {
		return this._call('courtAuctionRecommend', plainParams(params), null, callOptions(options));
	}

	courtAuctionCompare(params, options) {
		return this._call('courtAuctionCompare', plainParams(params), null, callOptions(options));
	}

	courtAuctionInvestment(params, options) {
		return this._call('courtAuctionInvestment', plainParams(params), null, callOptions(options));
	}

	courtAuctionMarketReport(params, options) {
		return this._call('courtAuctionMarketReport', plainParams(params), null, callOptions(options));
	}

	geocode(params, options) {
		return this._call('geocode', plainParams(params), null, callOptions(options));
	}

	bizSearchPro(params, options) {
		return this._call('bizSearchPro', plainParams(params), null, callOptions(options));
	}

	bizSearchMarketing(params, options) {
		return this._call('bizSearchMarketing', plainParams(params), null, callOptions(options));
	}

	bizSearchMobile(params, options) {
		return this._call('bizSearchMobile', plainParams(params), null, callOptions(options));
	}

	bizSearchEmail(params, options) {
		return this._call('bizSearchEmail', plainParams(params), null, callOptions(options));
	}

	bizSearchSeller(params, options) {
		return this._call('bizSearchSeller', plainParams(params), null, callOptions(options));
	}

	bizSearchFresh(params, options) {
		return this._call('bizSearchFresh', plainParams(params), null, callOptions(options));
	}

	bizSearchClosed(params, options) {
		return this._call('bizSearchClosed', plainParams(params), null, callOptions(options));
	}

	bizSearchFood(params, options) {
		return this._call('bizSearchFood', plainParams(params), null, callOptions(options));
	}

	bizSearchCafe(params, options) {
		return this._call('bizSearchCafe', plainParams(params), null, callOptions(options));
	}

	bizSearchMedical(params, options) {
		return this._call('bizSearchMedical', plainParams(params), null, callOptions(options));
	}

	bizSearchBeauty(params, options) {
		return this._call('bizSearchBeauty', plainParams(params), null, callOptions(options));
	}

	bizSearchAcademy(params, options) {
		return this._call('bizSearchAcademy', plainParams(params), null, callOptions(options));
	}

	bizSearchFactory(params, options) {
		return this._call('bizSearchFactory', plainParams(params), null, callOptions(options));
	}

	bizSearchIt(params, options) {
		return this._call('bizSearchIt', plainParams(params), null, callOptions(options));
	}

	bizSearchConstruction(params, options) {
		return this._call('bizSearchConstruction', plainParams(params), null, callOptions(options));
	}

	bizSearchRealty(params, options) {
		return this._call('bizSearchRealty', plainParams(params), null, callOptions(options));
	}

	bizSearchRegion(params, options) {
		return this._call('bizSearchRegion', plainParams(params), null, callOptions(options));
	}

	bizSearchNearby(params, options) {
		return this._call('bizSearchNearby', plainParams(params), null, callOptions(options));
	}

	bizSearchScale(params, options) {
		return this._call('bizSearchScale', plainParams(params), null, callOptions(options));
	}

	bizSearchFinance(params, options) {
		return this._call('bizSearchFinance', plainParams(params), null, callOptions(options));
	}

	bizSearchVenture(params, options) {
		return this._call('bizSearchVenture', plainParams(params), null, callOptions(options));
	}

	bizSearchProcurement(params, options) {
		return this._call('bizSearchProcurement', plainParams(params), null, callOptions(options));
	}

	bizSearchStats(params, options) {
		return this._call('bizSearchStats', plainParams(params), null, callOptions(options));
	}

	bizPackageLead(params, options) {
		return this._call('bizPackageLead', plainParams(params), null, callOptions(options));
	}

	bizPackageCompany(params, options) {
		return this._call('bizPackageCompany', plainParams(params), null, callOptions(options));
	}

	bizPackageRegion(params, options) {
		return this._call('bizPackageRegion', plainParams(params), null, callOptions(options));
	}

	vehicleVin(params, options) {
		return this._call('vehicleVin', plainParams(params), null, callOptions(options));
	}

	vehicleMaintenanceKit(params, options) {
		return this._call('vehicleMaintenanceKit', plainParams(params), null, callOptions(options));
	}

	ipIntel(params, options) {
		return this._call('ipIntel', plainParams(params), null, callOptions(options));
	}

	requestFamilyCertBasic(input) {
		return this._call('requestFamilyCertBasic', approvalInput(input, false, true));
	}

	getFamilyCertBasic(transactionId) {
		return this._call('requestFamilyCertBasic', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_basic' });
	}

	requestFamilyCertFamily(input) {
		return this._call('requestFamilyCertFamily', approvalInput(input, false, true));
	}

	getFamilyCertFamily(transactionId) {
		return this._call('requestFamilyCertFamily', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_family' });
	}

	requestFamilyCertMarriage(input) {
		return this._call('requestFamilyCertMarriage', approvalInput(input, false, true));
	}

	getFamilyCertMarriage(transactionId) {
		return this._call('requestFamilyCertMarriage', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_marriage' });
	}

	requestFamilyCertBasicDetail(input) {
		return this._call('requestFamilyCertBasicDetail', approvalInput(input, false, true));
	}

	getFamilyCertBasicDetail(transactionId) {
		return this._call('requestFamilyCertBasicDetail', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_basic_detail' });
	}

	requestFamilyCertFamilyDetail(input) {
		return this._call('requestFamilyCertFamilyDetail', approvalInput(input, false, true));
	}

	getFamilyCertFamilyDetail(transactionId) {
		return this._call('requestFamilyCertFamilyDetail', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_family_detail' });
	}

	requestFamilyCertMarriageDetail(input) {
		return this._call('requestFamilyCertMarriageDetail', approvalInput(input, false, true));
	}

	getFamilyCertMarriageDetail(transactionId) {
		return this._call('requestFamilyCertMarriageDetail', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_marriage_detail' });
	}

	requestFamilyCertAdoption(input) {
		return this._call('requestFamilyCertAdoption', approvalInput(input, false, true));
	}

	getFamilyCertAdoption(transactionId) {
		return this._call('requestFamilyCertAdoption', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_adoption' });
	}

	requestFamilyCertAdoptionDetail(input) {
		return this._call('requestFamilyCertAdoptionDetail', approvalInput(input, false, true));
	}

	getFamilyCertAdoptionDetail(transactionId) {
		return this._call('requestFamilyCertAdoptionDetail', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_adoption_detail' });
	}

	requestFamilyCertFullAdoption(input) {
		return this._call('requestFamilyCertFullAdoption', approvalInput(input, false, true));
	}

	getFamilyCertFullAdoption(transactionId) {
		return this._call('requestFamilyCertFullAdoption', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_full_adoption' });
	}

	requestFamilyCertFullAdoptionDetail(input) {
		return this._call('requestFamilyCertFullAdoptionDetail', approvalInput(input, false, true));
	}

	getFamilyCertFullAdoptionDetail(transactionId) {
		return this._call('requestFamilyCertFullAdoptionDetail', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_full_adoption_detail' });
	}

	requestNhisPaymentCertificate(input) {
		return this._call('requestNhisPaymentCertificate', approvalInput(input, false, true));
	}

	getNhisPaymentCertificate(transactionId) {
		return this._call('requestNhisPaymentCertificate', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nhis_payment_certificate' });
	}

	requestWithholdingSubmitHistory(input) {
		return this._call('requestWithholdingSubmitHistory', approvalInput(input, false, true));
	}

	getWithholdingSubmitHistory(transactionId) {
		return this._call('requestWithholdingSubmitHistory', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_withholding_submit_history' });
	}

	requestWageIncomeStatement(input) {
		return this._call('requestWageIncomeStatement', approvalInput(input, false, true));
	}

	getWageIncomeStatement(transactionId) {
		return this._call('requestWageIncomeStatement', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_wage_income_statement' });
	}

	requestVehicleOwnerVerify(input) {
		return this._call('requestVehicleOwnerVerify', approvalInput(input, false, false));
	}

	getVehicleOwnerVerify(transactionId) {
		return this._call('requestVehicleOwnerVerify', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_vehicle_owner_verify' });
	}

	requestImmigrationFactCert(input) {
		return this._call('requestImmigrationFactCert', approvalInput(input, false, true));
	}

	getImmigrationFactCert(transactionId) {
		return this._call('requestImmigrationFactCert', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_immigration_fact_cert' });
	}

	requestNhisBundle(input) {
		return this._call('requestNhisBundle', approvalInput(input, false, true));
	}

	getNhisBundle(transactionId) {
		return this._call('requestNhisBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nhis_bundle' });
	}

	requestFamilyCertBundle(input) {
		return this._call('requestFamilyCertBundle', approvalInput(input, false, true));
	}

	getFamilyCertBundle(transactionId) {
		return this._call('requestFamilyCertBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_family_cert_bundle' });
	}

	requestNpsCertBundle(input) {
		return this._call('requestNpsCertBundle', approvalInput(input, false, true));
	}

	getNpsCertBundle(transactionId) {
		return this._call('requestNpsCertBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_cert_bundle' });
	}

	requestNpsInsolvencyBundle(input) {
		return this._call('requestNpsInsolvencyBundle', approvalInput(input, false, true));
	}

	getNpsInsolvencyBundle(transactionId) {
		return this._call('requestNpsInsolvencyBundle', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_nps_insolvency_bundle' });
	}

	requestPkgDriverHiringCheck(input) {
		return this._call('requestPkgDriverHiringCheck', approvalInput(input, false, true));
	}

	getPkgDriverHiringCheck(transactionId) {
		return this._call('requestPkgDriverHiringCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_driver_hiring_check' });
	}

	requestPkgCareerVerification(input) {
		return this._call('requestPkgCareerVerification', approvalInput(input, false, true));
	}

	getPkgCareerVerification(transactionId) {
		return this._call('requestPkgCareerVerification', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_career_verification' });
	}

	requestPkgYearEndTaxCheck(input) {
		return this._call('requestPkgYearEndTaxCheck', approvalInput(input, false, true));
	}

	getPkgYearEndTaxCheck(transactionId) {
		return this._call('requestPkgYearEndTaxCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_year_end_tax_check' });
	}

	requestPkgPersonalRehabilitationCheck(input) {
		return this._call('requestPkgPersonalRehabilitationCheck', approvalInput(input, false, true));
	}

	getPkgPersonalRehabilitationCheck(transactionId) {
		return this._call('requestPkgPersonalRehabilitationCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_personal_rehabilitation_check' });
	}

	requestPkgBusinessLoanCheck(input) {
		return this._call('requestPkgBusinessLoanCheck', approvalInput(input, false, true));
	}

	getPkgBusinessLoanCheck(transactionId) {
		return this._call('requestPkgBusinessLoanCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_business_loan_check' });
	}

	requestPkgBusinessClosureCheck(input) {
		return this._call('requestPkgBusinessClosureCheck', approvalInput(input, false, true));
	}

	getPkgBusinessClosureCheck(transactionId) {
		return this._call('requestPkgBusinessClosureCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_business_closure_check' });
	}

	requestPkgRentalEligibilityCheck(input) {
		return this._call('requestPkgRentalEligibilityCheck', approvalInput(input, false, true));
	}

	getPkgRentalEligibilityCheck(transactionId) {
		return this._call('requestPkgRentalEligibilityCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_rental_eligibility_check' });
	}

	requestPkgTrafficAccidentCheck(input) {
		return this._call('requestPkgTrafficAccidentCheck', approvalInput(input, false, true));
	}

	getPkgTrafficAccidentCheck(transactionId) {
		return this._call('requestPkgTrafficAccidentCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_traffic_accident_check' });
	}

	requestPkgHealthcareCheck(input) {
		return this._call('requestPkgHealthcareCheck', approvalInput(input, false, true));
	}

	getPkgHealthcareCheck(transactionId) {
		return this._call('requestPkgHealthcareCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_healthcare_check' });
	}

	requestPkgVatFilingCheck(input) {
		return this._call('requestPkgVatFilingCheck', approvalInput(input, false, true));
	}

	getPkgVatFilingCheck(transactionId) {
		return this._call('requestPkgVatFilingCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_vat_filing_check' });
	}

	requestPkgFranchiseSalesCheck(input) {
		return this._call('requestPkgFranchiseSalesCheck', approvalInput(input, false, true));
	}

	getPkgFranchiseSalesCheck(transactionId) {
		return this._call('requestPkgFranchiseSalesCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_franchise_sales_check' });
	}

	requestPkgCounterpartyDocsCheck(input) {
		return this._call('requestPkgCounterpartyDocsCheck', approvalInput(input, false, true));
	}

	getPkgCounterpartyDocsCheck(transactionId) {
		return this._call('requestPkgCounterpartyDocsCheck', { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_pkg_counterparty_docs_check' });
	}

	registryAiAnalysis(params, options) {
		return this._call('registryAiAnalysis', plainParams(params), null, callOptions(options));
	}

	registryRealestateAi(params, options) {
		return this._call('registryRealestateAi', plainParams(params), null, callOptions(options));
	}

	// 경매 물건 권리분석(등기 직접 입력) 접수. court·case_no·item_no 와 registry_job_ids 또는 documents 를 넣는다. 분석료 150~250P 를 결제하고 data.job_id 를 돌려준다.
	courtAuctionRightsAiRequest(params, options) {
		return this._call('courtAuctionRightsAiRequest', plainParams(params), null, callOptions(options));
	}

	// 접수한 권리분석 결과. 준비 중이면 HTTP 202·0P, 결과는 1회 무료·2회부터 회당 30P 다.
	courtAuctionRightsAiResult(jobId, options) {
		return this._call('courtAuctionRightsAiResult', { job_id: requiredString('jobId', jobId, 64) }, null, callOptions(options));
	}

	// 동기 버전: 서버가 접수와 결과 조회를 이어 부르며 최대 9분 기다린다. 그래도 끝나지 않으면 202 와 data.job_id 가 오므로 결과 메서드로 이어 받는다.
	courtAuctionRightsAi(params, options) {
		return this._call('courtAuctionRightsAi', plainParams(params), null, callOptions(options));
	}

	// 경매 물건 토탈 권리분석(등기 열람·발급 포함) 접수. 등기 1장당 열람 1300P(발급 1700P)와 분석료 150~250P 가 접수 때 차감된다.
	courtAuctionTotalAiRequest(params, options) {
		return this._call('courtAuctionTotalAiRequest', plainParams(params), null, callOptions(options));
	}

	courtAuctionTotalAiResult(jobId, options) {
		return this._call('courtAuctionTotalAiResult', { job_id: requiredString('jobId', jobId, 64) }, null, callOptions(options));
	}

	courtAuctionTotalAi(params, options) {
		return this._call('courtAuctionTotalAi', plainParams(params), null, callOptions(options));
	}

	// 여러 해 재무 추이(매출·이익·자산·부채·자본, 비율, 매출 연평균 성장률, 연속 적자 신호).
	dartFinancialTrend(params, options) {
		return this._call('dartFinancialTrend', plainParams(params), null, callOptions(options));
	}

	// 최대주주·특수관계인 지분, 임원 구성, 주식 총수와 자기주식 변동.
	dartOwnership(params, options) {
		return this._call('dartOwnership', plainParams(params), null, callOptions(options));
	}

	// 기업 종합 보고서: 개황, 최근 90일 공시, 재무 추이, 지배구조, 위험 신호, 확인 목록.
	dartCompanyReport(params, options) {
		return this._call('dartCompanyReport', plainParams(params), null, callOptions(options));
	}

	registryRisk(params, options) {
		return this._call('registryRisk', plainParams(params), null, callOptions(options));
	}

	leaseSafetyCheck(params, options) {
		return this._call('leaseSafetyCheck', plainParams(params), null, callOptions(options));
	}

	counterpartyComplianceReport(params, options) {
		return this._call('counterpartyComplianceReport', plainParams(params), null, callOptions(options));
	}

	naverRank(params, options) {
		return this._call('naverRank', plainParams(params), null, callOptions(options));
	}

	jobPostings(params, options) {
		return this._call('jobPostings', plainParams(params), null, callOptions(options));
	}

	hiringSignal(params, options) {
		return this._call('hiringSignal', plainParams(params), null, callOptions(options));
	}

	usedCarPrice(params, options) {
		return this._call('usedCarPrice', plainParams(params), null, callOptions(options));
	}

	carMarketTrend(params, options) {
		return this._call('carMarketTrend', plainParams(params), null, callOptions(options));
	}

	aptSchool(params, options) {
		return this._call('aptSchool', plainParams(params), null, callOptions(options));
	}

	commercialZone(params, options) {
		return this._call('commercialZone', plainParams(params), null, callOptions(options));
	}

	auctionInsight(params, options) {
		return this._call('auctionInsight', plainParams(params), null, callOptions(options));
	}

	/**
	 * 모든 공개 상품을 상품 키(예: 'court_auction_rights', 'identi_card/1')로 부른다.
	 * 전용 메서드가 없는 상품도 쓸 수 있다. 응답이 PDF 등 파일이면 ApickBinaryResult 를 돌려준다.
	 */
	callApi(serviceType, params, options) {
		const key = requiredString('serviceType', serviceType).replace(/^\/?rest\//, '');
		if (!SERVICE_TYPE_PATTERN.test(key)) throw new TypeError('serviceType must be an APICK product key such as court_auction_rights.');
		return this._call('callApi', plainParams(params), null, Object.assign({ endpoint: '/rest/' + key, filename: key.replace(/\//g, '_') }, callOptions(options) || {}));
	}


	// 설치형 에이전트의 JSON 요청·응답 공용 전송.
	// 오류는 { error: { code, message, details } } 형식이며 code 를 serviceCode 로 돌려준다.
	async _jsonApi(method, path, options) {
		const config = options || {};
		const controller = new AbortController();
		const timeoutMs = this.#timeoutMs || config.timeoutMs || DEFAULT_TIMEOUT_MS;
		const headers = { Accept: 'application/json', Authorization: `Bearer ${this.#apiKey}` };
		const request = { method, headers, signal: controller.signal, redirect: 'error' };
		if (config.idempotencyKey) headers['Idempotency-Key'] = config.idempotencyKey;
		if (method !== 'GET') {
			headers['Content-Type'] = 'application/json';
			request.body = JSON.stringify(config.body || {});
		}
		let url = this.#baseUrl + path;
		const query = new URLSearchParams(config.query || {}).toString();
		if (query) url += '?' + query;

		const timer = setTimeout(() => controller.abort(), timeoutMs);
		let response;
		try {
			response = await this.#fetch(url, request);
		} catch (error) {
			clearTimeout(timer);
			throw this.#transportError(error, controller, timeoutMs);
		}
		clearTimeout(timer);

		const raw = await this.#readBody(controller, timeoutMs, () => response.text());
		let body;
		try {
			body = raw ? JSON.parse(raw) : null;
		} catch {
			body = undefined;
		}
		const failure = body && typeof body === 'object' && body.error && typeof body.error === 'object' ? body.error : null;
		if (!response.ok || failure) {
			throw new ApickApiError(redact(failure && typeof failure.message === 'string' && failure.message || publicErrorMessage(body, 'APICK request failed.'), this.#apiKey), {
				status: response.status,
				code: response.status === 401 ? 'APICK_AUTH_ERROR' : 'APICK_API_ERROR',
				serviceCode: failure && typeof failure.code === 'string' ? failure.code : undefined,
				details: failure && failure.details && typeof failure.details === 'object' ? failure.details : undefined
			});
		}
		if (!body || typeof body !== 'object') {
			throw new ApickApiError(`APICK returned an unexpected response (HTTP ${response.status}).`, {
				status: response.status,
				code: 'APICK_INVALID_RESPONSE'
			});
		}
		return Object.freeze({ data: body, meta: responseMeta(null, response.headers) });
	}

	searchSkills(options) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	getSkillPerformance() { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	_subagent(method, route, options) { return this._jsonApi(method, '/rest/subagent/v1' + route, options); }
	subagentStatus() { return this._subagent('GET', '/status'); }
	subagentUsage() { return this._subagent('GET', '/usage'); }
	createSubagentFile(input) { return this._subagent('POST', '/files', {body: input}); }
	getSubagentFile(fileId) { return this._subagent('GET', '/files/' + normalizeSubagentId(fileId,'saf')); }
	uploadSubagentPart(fileId, partNo, data) { if(!Number.isSafeInteger(partNo)||partNo<0||typeof data!=='string')throw new TypeError('Invalid upload part.');return this._subagent('POST','/files/'+normalizeSubagentId(fileId,'saf')+'/parts',{body:{part_no:partNo,data}}); }
	completeSubagentFile(fileId) { return this._subagent('POST','/files/'+normalizeSubagentId(fileId,'saf')+'/complete',{body:{}}); }
	deleteSubagentFile(fileId) { return this._subagent('DELETE','/files/'+normalizeSubagentId(fileId,'saf')); }
	dispatchSubagent(input, options) { const key=requiredString('idempotencyKey',options?.idempotencyKey,200);if(key.length<8)throw new TypeError('idempotencyKey must contain at least 8 characters.');return this._subagent('POST','/jobs',{body:input,idempotencyKey:key}); }
	collectSubagent(jobId, options) { return this._subagent('GET','/jobs/'+normalizeSubagentId(jobId,'saj'),{query:options?.cursor?{cursor:String(options.cursor)}:{}}); }
	subagentEvidence(jobId,evidenceIds) { return this._subagent('POST','/jobs/'+normalizeSubagentId(jobId,'saj')+'/evidence',{body:{evidence_ids:evidenceIds}}); }
	reviewSubagent(jobId,resultHash,decision) { if(!['accepted','rejected'].includes(decision)||!/^[a-f0-9]{64}$/.test(resultHash))throw new TypeError('Invalid review.');return this._subagent('POST','/jobs/'+normalizeSubagentId(jobId,'saj')+'/review',{body:{result_hash:resultHash,decision}}); }
	cancelSubagent(jobId) { return this._subagent('POST','/jobs/'+normalizeSubagentId(jobId,'saj')+'/cancel',{body:{}}); }
	deleteSubagentJob(jobId) { return this._subagent('DELETE','/jobs/'+normalizeSubagentId(jobId,'saj')); }

	getSkill(skillId) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	quoteSkill(skillId, input, options) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	// 같은 idempotencyKey 로 다시 보내면 새로 실행하지 않고 처음 실행을 돌려준다. 응답을 못 받았을 때는 같은 키로 재시도한다.
	runSkill(skillId, input, options) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	getSkillRun(runId) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	getSkillRunResult(runId) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	/** Download a file from a completed run owned by this API key. */
	async getSkillArtifact(runId, fileId) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	cancelSkillRun(runId) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }

	skillUsage(options) { return Promise.reject(new ApickApiError('스킬은 https://reqeo.com 으로 이전했습니다. 계정과 포인트는 별개입니다. / Skills moved to REQEO; accounts and points are separate.', {status:410,code:'APICK_API_ERROR',serviceCode:'SKILLS_MOVED',details:{url:'https://reqeo.com/dev_guide/skills'}})); }
}

// 접수(req_)·결과(get_) 두 단계 상품: [접수 메서드, 결과 메서드, 상품 키]
for (const [requestName, getName, product] of [
	['requestNhisPremiumArrearsCheck', 'getNhisPremiumArrearsCheck', 'nhis_premium_arrears_check'],
	['requestVehicleStatusCheck', 'getVehicleStatusCheck', 'vehicle_status_check'],
	['requestVehicleCommercialCheck', 'getVehicleCommercialCheck', 'vehicle_commercial_check'],
	['requestVehicleVinMatch', 'getVehicleVinMatch', 'vehicle_vin_match'],
	['requestVehicleInspectionDue', 'getVehicleInspectionDue', 'vehicle_inspection_due'],
	['requestVehicleLienCheck', 'getVehicleLienCheck', 'vehicle_lien_check'],
	['requestVehicleTaxCheck', 'getVehicleTaxCheck', 'vehicle_tax_check'],
	['requestVehicleInsuranceCheck', 'getVehicleInsuranceCheck', 'vehicle_insurance_check'],
	['requestVehicleTuningCheck', 'getVehicleTuningCheck', 'vehicle_tuning_check'],
	['requestVehicleTotalLossCheck', 'getVehicleTotalLossCheck', 'vehicle_total_loss_check'],
	['requestLocalTaxArrearsCheck', 'getLocalTaxArrearsCheck', 'local_tax_arrears_check'],
	['requestLandlordTaxArrearsCheck', 'getLandlordTaxArrearsCheck', 'landlord_tax_arrears_check'],
	['requestBuildingOwnerMatch', 'getBuildingOwnerMatch', 'building_owner_match']
]) {
	ApickClient.prototype[requestName] = function (input) {
		return this._call(requestName, approvalInput(input, false, false));
	};
	ApickClient.prototype[getName] = function (transactionId) {
		return this._call(requestName, { transactionId: normalizeTransactionId(transactionId) }, null, { endpoint: '/rest/get_' + product });
	};
}

// 한 번 호출로 결과를 돌려주는 상품. 입력 이름은 개발가이드의 요청 필드 그대로다.
for (const name of [
	'registryCaseStatus', 'sanctionsScreening', 'geoIntelPopulation', 'geoIntelHousehold', 'geoIntelCompany',
	'geoIntelBoundary', 'geoIntelTranscoord', 'geoIntelReverse', 'geoIntelLivingPop', 'geoIntelLivingPopDistrict',
	'geoIntelEstSales', 'geoIntelSubwayFlow', 'bizDensity', 'bizIndustryMix', 'bizOpenClose',
	'bizCompetitors', 'bizVacancyScan', 'bizStatusLookup', 'bizSurvivalStats', 'bizCompare',
	'bizHeatGrid', 'bizNewStores', 'auctionLocationBrief', 'buildingAreaCheck', 'landZoningCheck',
	'buildingSeismicCheck', 'buildingParkingElevatorCheck', 'accountHolderMatch', 'buildingProfileAutofill', 'bizInvoiceReady',
	'bizRegistrySummary', 'bizMonthlySalesEstimate', 'webPageDiffCheck', 'jeonseRatioCheck', 'bizDensityCheck',
	'vinDecodeCheck', 'tireSizeMatch', 'webhookSignatureVerify', 'businessDocValid', 'docStructReady',
	'docSchemaExtract', 'contractClauseExtract', 'textTranslate', 'textEmbedding', 'aptPriceTrend',
	'seoulPoptimeReport', 'seoulPopCompare', 'seoulPopTrend', 'geoAgeStructure', 'geoExtinctionIndex',
	'seoulSubwayCrowdCheck', 'seoulPopEveningCheck', 'bizOpenCloseCheck', 'bizSurvivalCheck', 'bizVacancyCheck',
	'bizStatusCheck', 'bizAreaCompare', 'bizNewStoresCheck', 'tollFare', 'chargingStation',
	'seominLoanProducts', 'fundProducts', 'disclosureInfo', 'stockIssuance', 'governanceDisclosure', 'marketOtherDisclosure', 'retirementPensionProducts', 'variableInsuranceProducts', 'corpOutlineLookup', 'bizLicenseLookup', 'bidContractLookup', 'ipGeoBasic',
	'ipGeoDetail', 'ipAsn', 'ipIsp', 'ipDomain', 'ipConnectionType',
	'ipNetwork', 'ipGeoConfidence', 'ipEuCheck', 'ipCompany', 'ipVpnCheck',
	'ipProxyCheck', 'ipHostingCheck', 'ipTorCheck', 'ipAnonymous', 'ipRiskScore',
	'ipRegionPolicy', 'ipBotLikelihood', 'ipGeoBatch', 'imageQuote', 'docStruct',
	'vehicleTotalCheck', 'realestateTotalCheck', 'threatIpCheck', 'threatWalletCheck', 'threatPhoneCheck',
	'threatIpList', 'ipThreat', 'ipThreatBulk', 'ipThreatFeed'
]) {
	ApickClient.prototype[name] = function (input) {
		return this._call(name, plainParams(input));
	};
}

// 파일 입력 값: 로컬 경로·Buffer·Blob. 파일 필드가 아닌 값은 그대로 보낸다.
// 문자열은 이 프로그램이 읽을 수 있는 로컬 파일 경로다. 외부 사용자가 보낸 값을 그대로 넘기지 않는다.
const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;
const SNIFFED_TYPES = [
	['png', 'image/png', [[0, '\x89PNG']]], ['jpg', 'image/jpeg', [[0, '\xff\xd8\xff']]], ['gif', 'image/gif', [[0, 'GIF8']]],
	['webp', 'image/webp', [[0, 'RIFF'], [8, 'WEBP']]], ['wav', 'audio/wav', [[0, 'RIFF'], [8, 'WAVE']]], ['bmp', 'image/bmp', [[0, 'BM']]],
	['pdf', 'application/pdf', [[0, '%PDF']]], ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', [[0, 'PK\x03\x04']]],
	['mp3', 'audio/mpeg', [[0, 'ID3']]], ['mp4', 'video/mp4', [[4, 'ftyp']]], ['webm', 'video/webm', [[0, '\x1a\x45\xdf\xa3']]],
	['ogg', 'audio/ogg', [[0, 'OggS']]], ['flac', 'audio/flac', [[0, 'fLaC']]]
];

const FTYP_BRANDS = {
	heic: ['heic', 'image/heic'], heix: ['heic', 'image/heic'], mif1: ['heif', 'image/heif'],
	avif: ['avif', 'image/avif'], 'm4a ': ['m4a', 'audio/mp4'], 'qt  ': ['mov', 'video/quicktime']
};

async function uploadPart(field, value) {
	const path = require('node:path');
	let filename = '';
	let bytes;
	if (typeof value === 'string') {
		if (!value.trim()) throw new TypeError(`${field} must be a file path, Buffer or Blob.`);
		if (/^[a-z][a-z0-9+.-]+:\/\//i.test(value)) throw new TypeError(`${field} must be a local file path, not a URL. Download the file and pass its bytes.`);
		const fs = require('node:fs/promises');
		const info = await fs.stat(value);
		if (!info.isFile()) throw new TypeError(`${field} must point to a file.`);
		if (info.size > MAX_UPLOAD_BYTES) throw new RangeError(`${field} must not exceed 200 MB.`);
		bytes = await fs.readFile(value);
		filename = path.basename(value);
	} else if (typeof Blob !== 'undefined' && value instanceof Blob) {
		if (value.size > MAX_UPLOAD_BYTES) throw new RangeError(`${field} must not exceed 200 MB.`);
		bytes = new Uint8Array(await value.arrayBuffer());
		filename = typeof value.name === 'string' ? path.basename(value.name) : '';
	} else if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
		bytes = value instanceof ArrayBuffer ? new Uint8Array(value) : new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
		if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new RangeError(`${field} must not exceed 200 MB.`);
	} else {
		throw new TypeError(`${field} must be a file path, Buffer or Blob.`);
	}
	if (!bytes.byteLength) throw new RangeError(`${field} is an empty file.`);
	const head = Buffer.from(bytes.subarray(0, 16)).toString('latin1');
	const found = SNIFFED_TYPES.find(([, , marks]) => marks.every(([at, mark]) => head.startsWith(mark, at)));
	// 호출자가 지정한 형식을 먼저 쓴다. ftyp 계열은 내용 표식만으로 영상·사진·음성을 가를 수 없어 브랜드를 본다.
	const given = typeof value === 'object' && typeof value.type === 'string' ? value.type : '';
	const brand = found && found[0] === 'mp4' ? FTYP_BRANDS[head.slice(8, 12).toLowerCase()] : undefined;
	const extension = brand ? brand[0] : found && found[0];
	const type = given || (brand ? brand[1] : found ? found[1] : '');
	return [field, new Blob([bytes], { type }), filename || (extension ? `${field}.${extension}` : field)];
}

async function uploadForm(input, fields, endpoint) {
	const payload = Object.assign({}, plainParams(input));
	// 병합·비교 상품은 pdf3, compare_image2 처럼 번호를 이어 붙여 더 보낼 수 있다.
	const numbered = fields.filter((field) => /\d$/.test(field)).map((field) => field.replace(/\d+$/, ''));
	const names = new Set(fields);
	for (const key of Object.keys(payload)) if (numbered.includes(key.replace(/\d+$/, '')) && /\d$/.test(key)) names.add(key);
	const uploads = [];
	for (const field of names) {
		const value = payload[field];
		if (value === undefined || value === null) continue;
		delete payload[field];
		uploads.push(await uploadPart(field, value));
	}
	const form = require('./form.cjs').createForm(payload, endpoint);
	for (const [field, blob, filename] of uploads) form.append(field, blob, filename);
	return form;
}

// 접수·결과 두 단계 상품: [접수, 결과, 결과 경로, 인증 방식(0 없음·1 간편인증·2 간편인증 또는 공동인증서), 결과 조회 키]
for (const [requestName, getName, getPath, auth, idKey] of [
	['requestPccc', 'getPccc', '/rest/get_pccc', 0, 'tx_id'],
	['requestBuildingRegister', 'getBuildingRegister', '/rest/get_building_register', 0, 'transactionId'],
	['requestCashReceiptIssue', 'getCashReceiptIssue', '/rest/get_cash_receipt_issue', 2, 'transactionId'],
	['requestCashReceiptCancel', 'getCashReceiptCancel', '/rest/get_cash_receipt_cancel', 2, 'transactionId'],
	['requestCashReceiptAmend', 'getCashReceiptAmend', '/rest/get_cash_receipt_amend', 2, 'transactionId'],
	['requestCashReceiptList', 'getCashReceiptList', '/rest/get_cash_receipt_list', 2, 'transactionId'],
	['requestIncomeByPayer', 'getIncomeByPayer', '/rest/get_income_by_payer', 2, 'transactionId'],
	['requestIncomeDataCheck', 'getIncomeDataCheck', '/rest/get_income_data_check', 2, 'transactionId'],
	['requestTaxPaymentHistory', 'getTaxPaymentHistory', '/rest/get_tax_payment_history', 2, 'transactionId'],
	// 은행 계좌 조회(국민·기업·하나·농협·신한). 본인 동의(간편인증 또는 공동인증서)를 받아 조회한다.
	['requestKbAccountList', 'getKbAccountList', '/rest/get_kb_account_list', 2, 'transactionId'],
	['requestKbTransactionHistory', 'getKbTransactionHistory', '/rest/get_kb_transaction_history', 2, 'transactionId'],
	['requestKbBizAccountList', 'getKbBizAccountList', '/rest/get_kb_biz_account_list', 2, 'transactionId'],
	['requestKbBizTransactionHistory', 'getKbBizTransactionHistory', '/rest/get_kb_biz_transaction_history', 2, 'transactionId'],
	['requestIbkAccountList', 'getIbkAccountList', '/rest/get_ibk_account_list', 2, 'transactionId'],
	['requestIbkTransactionHistory', 'getIbkTransactionHistory', '/rest/get_ibk_transaction_history', 2, 'transactionId'],
	['requestIbkBizAccountList', 'getIbkBizAccountList', '/rest/get_ibk_biz_account_list', 2, 'transactionId'],
	['requestIbkBizTransactionHistory', 'getIbkBizTransactionHistory', '/rest/get_ibk_biz_transaction_history', 2, 'transactionId'],
	['requestHanaAccountList', 'getHanaAccountList', '/rest/get_hana_account_list', 2, 'transactionId'],
	['requestHanaTransactionHistory', 'getHanaTransactionHistory', '/rest/get_hana_transaction_history', 2, 'transactionId'],
	['requestHanaBizAccountList', 'getHanaBizAccountList', '/rest/get_hana_biz_account_list', 2, 'transactionId'],
	['requestHanaBizTransactionHistory', 'getHanaBizTransactionHistory', '/rest/get_hana_biz_transaction_history', 2, 'transactionId'],
	['requestNhAccountList', 'getNhAccountList', '/rest/get_nh_account_list', 2, 'transactionId'],
	['requestNhTransactionHistory', 'getNhTransactionHistory', '/rest/get_nh_transaction_history', 2, 'transactionId'],
	['requestKbAccountDetail', 'getKbAccountDetail', '/rest/get_kb_account_detail', 2, 'transactionId'],
	['requestKbBizAccountDetail', 'getKbBizAccountDetail', '/rest/get_kb_biz_account_detail', 2, 'transactionId'],
	['requestIbkAccountDetail', 'getIbkAccountDetail', '/rest/get_ibk_account_detail', 2, 'transactionId'],
	['requestIbkBizAccountDetail', 'getIbkBizAccountDetail', '/rest/get_ibk_biz_account_detail', 2, 'transactionId'],
	['requestHanaAccountDetail', 'getHanaAccountDetail', '/rest/get_hana_account_detail', 2, 'transactionId'],
	['requestHanaBizAccountDetail', 'getHanaBizAccountDetail', '/rest/get_hana_biz_account_detail', 2, 'transactionId'],
	['requestNhAccountDetail', 'getNhAccountDetail', '/rest/get_nh_account_detail', 2, 'transactionId'],
	['requestKbTransferLimit', 'getKbTransferLimit', '/rest/get_kb_transfer_limit', 2, 'transactionId'],
	['requestKbBizTransferLimit', 'getKbBizTransferLimit', '/rest/get_kb_biz_transfer_limit', 2, 'transactionId'],
	['requestIbkTransferLimit', 'getIbkTransferLimit', '/rest/get_ibk_transfer_limit', 2, 'transactionId'],
	['requestIbkBizTransferLimit', 'getIbkBizTransferLimit', '/rest/get_ibk_biz_transfer_limit', 2, 'transactionId'],
	['requestHanaTransferLimit', 'getHanaTransferLimit', '/rest/get_hana_transfer_limit', 2, 'transactionId'],
	['requestHanaBizTransferLimit', 'getHanaBizTransferLimit', '/rest/get_hana_biz_transfer_limit', 2, 'transactionId'],
	['requestNhTransferLimit', 'getNhTransferLimit', '/rest/get_nh_transfer_limit', 2, 'transactionId'],
	['requestKbPassbookCopy', 'getKbPassbookCopy', '/rest/get_kb_passbook_copy', 2, 'transactionId'],
	['requestKbBizPassbookCopy', 'getKbBizPassbookCopy', '/rest/get_kb_biz_passbook_copy', 2, 'transactionId'],
	['requestIbkPassbookCopy', 'getIbkPassbookCopy', '/rest/get_ibk_passbook_copy', 2, 'transactionId'],
	['requestIbkBizPassbookCopy', 'getIbkBizPassbookCopy', '/rest/get_ibk_biz_passbook_copy', 2, 'transactionId'],
	['requestHanaPassbookCopy', 'getHanaPassbookCopy', '/rest/get_hana_passbook_copy', 2, 'transactionId'],
	['requestHanaBizPassbookCopy', 'getHanaBizPassbookCopy', '/rest/get_hana_biz_passbook_copy', 2, 'transactionId'],
	['requestNhPassbookCopy', 'getNhPassbookCopy', '/rest/get_nh_passbook_copy', 2, 'transactionId'],
	['requestKbBankBundle', 'getKbBankBundle', '/rest/get_kb_bank_bundle', 2, 'transactionId'],
	['requestKbBizBankBundle', 'getKbBizBankBundle', '/rest/get_kb_biz_bank_bundle', 2, 'transactionId'],
	['requestIbkBankBundle', 'getIbkBankBundle', '/rest/get_ibk_bank_bundle', 2, 'transactionId'],
	['requestIbkBizBankBundle', 'getIbkBizBankBundle', '/rest/get_ibk_biz_bank_bundle', 2, 'transactionId'],
	['requestHanaBankBundle', 'getHanaBankBundle', '/rest/get_hana_bank_bundle', 2, 'transactionId'],
	['requestHanaBizBankBundle', 'getHanaBizBankBundle', '/rest/get_hana_biz_bank_bundle', 2, 'transactionId'],
	['requestShinhanBizAccountList', 'getShinhanBizAccountList', '/rest/get_shinhan_biz_account_list', 2, 'transactionId'],
	['requestShinhanBizTransactionHistory', 'getShinhanBizTransactionHistory', '/rest/get_shinhan_biz_transaction_history', 2, 'transactionId'],
	['requestShinhanBizAccountDetail', 'getShinhanBizAccountDetail', '/rest/get_shinhan_biz_account_detail', 2, 'transactionId'],
	['requestShinhanBizPassbookCopy', 'getShinhanBizPassbookCopy', '/rest/get_shinhan_biz_passbook_copy', 2, 'transactionId'],
	['requestShinhanBizBankBundle', 'getShinhanBizBankBundle', '/rest/get_shinhan_biz_bank_bundle', 2, 'transactionId'],
	['requestNhBankBundle', 'getNhBankBundle', '/rest/get_nh_bank_bundle', 2, 'transactionId'],
	['requestShinhanBizTransferLimit', 'getShinhanBizTransferLimit', '/rest/get_shinhan_biz_transfer_limit', 2, 'transactionId'],
	['requestWooriBizTransferLimit', 'getWooriBizTransferLimit', '/rest/get_woori_biz_transfer_limit', 2, 'transactionId'],
	['requestNhBizTransferLimit', 'getNhBizTransferLimit', '/rest/get_nh_biz_transfer_limit', 2, 'transactionId'],
	['requestBccardBizCardLimit', 'getBccardBizCardLimit', '/rest/get_bccard_biz_card_limit', 2, 'transactionId'],
	['requestShinhancardBizCardLimit', 'getShinhancardBizCardLimit', '/rest/get_shinhancard_biz_card_limit', 2, 'transactionId'],
	['requestHanacardBizCardLimit', 'getHanacardBizCardLimit', '/rest/get_hanacard_biz_card_limit', 2, 'transactionId'],
	['requestHanaBizCardLimit', 'getHanaBizCardLimit', '/rest/get_hana_biz_card_limit', 2, 'transactionId'],
	['requestWooriBizCardLimit', 'getWooriBizCardLimit', '/rest/get_woori_biz_card_limit', 2, 'transactionId'],
	['requestShinhanBizCardLimit', 'getShinhanBizCardLimit', '/rest/get_shinhan_biz_card_limit', 2, 'transactionId'],
	['requestLottecardBizCardList', 'getLottecardBizCardList', '/rest/get_lottecard_biz_card_list', 2, 'transactionId'],
	['requestLottecardBizTransactionHistory', 'getLottecardBizTransactionHistory', '/rest/get_lottecard_biz_transaction_history', 2, 'transactionId'],
	['requestLottecardBizCardLimit', 'getLottecardBizCardLimit', '/rest/get_lottecard_biz_card_limit', 2, 'transactionId'],
	['requestSamsungcardBizCardList', 'getSamsungcardBizCardList', '/rest/get_samsungcard_biz_card_list', 2, 'transactionId'],
	['requestSamsungcardBizTransactionHistory', 'getSamsungcardBizTransactionHistory', '/rest/get_samsungcard_biz_transaction_history', 2, 'transactionId'],
	['requestSamsungcardBizCardLimit', 'getSamsungcardBizCardLimit', '/rest/get_samsungcard_biz_card_limit', 2, 'transactionId'],
	['requestWooricardBizCardList', 'getWooricardBizCardList', '/rest/get_wooricard_biz_card_list', 2, 'transactionId'],
	['requestWooricardBizTransactionHistory', 'getWooricardBizTransactionHistory', '/rest/get_wooricard_biz_transaction_history', 2, 'transactionId'],
	['requestWooricardBizCardLimit', 'getWooricardBizCardLimit', '/rest/get_wooricard_biz_card_limit', 2, 'transactionId'],
	['requestNhcardBizCardList', 'getNhcardBizCardList', '/rest/get_nhcard_biz_card_list', 2, 'transactionId'],
	['requestNhcardBizTransactionHistory', 'getNhcardBizTransactionHistory', '/rest/get_nhcard_biz_transaction_history', 2, 'transactionId'],
	['requestNhcardBizCardLimit', 'getNhcardBizCardLimit', '/rest/get_nhcard_biz_card_limit', 2, 'transactionId'],
	['requestHyundaicardBizCardList', 'getHyundaicardBizCardList', '/rest/get_hyundaicard_biz_card_list', 2, 'transactionId'],
	['requestHyundaicardBizTransactionHistory', 'getHyundaicardBizTransactionHistory', '/rest/get_hyundaicard_biz_transaction_history', 2, 'transactionId'],
	['requestHyundaicardBizCardLimit', 'getHyundaicardBizCardLimit', '/rest/get_hyundaicard_biz_card_limit', 2, 'transactionId'],
	['requestWooriBizAccountList', 'getWooriBizAccountList', '/rest/get_woori_biz_account_list', 2, 'transactionId'],
	['requestWooriBizTransactionHistory', 'getWooriBizTransactionHistory', '/rest/get_woori_biz_transaction_history', 2, 'transactionId'],
	['requestWooriBizAccountDetail', 'getWooriBizAccountDetail', '/rest/get_woori_biz_account_detail', 2, 'transactionId'],
	['requestNhBizAccountList', 'getNhBizAccountList', '/rest/get_nh_biz_account_list', 2, 'transactionId'],
	['requestNhBizTransactionHistory', 'getNhBizTransactionHistory', '/rest/get_nh_biz_transaction_history', 2, 'transactionId'],
	['requestKbcardBizCardList', 'getKbcardBizCardList', '/rest/get_kbcard_biz_card_list', 2, 'transactionId'],
	['requestKbcardBizCardLimit', 'getKbcardBizCardLimit', '/rest/get_kbcard_biz_card_limit', 2, 'transactionId'],
	['requestKbcardBizCardDetail', 'getKbcardBizCardDetail', '/rest/get_kbcard_biz_card_detail', 2, 'transactionId'],
	['requestKbcardBizTransactionHistory', 'getKbcardBizTransactionHistory', '/rest/get_kbcard_biz_transaction_history', 2, 'transactionId'],
	['requestKbcardBizTransactionDetail', 'getKbcardBizTransactionDetail', '/rest/get_kbcard_biz_transaction_detail', 2, 'transactionId'],
	['requestKbcardBizStatement', 'getKbcardBizStatement', '/rest/get_kbcard_biz_statement', 2, 'transactionId'],
	['requestKbcardBizNextPayment', 'getKbcardBizNextPayment', '/rest/get_kbcard_biz_next_payment', 2, 'transactionId'],
	['requestKbcardBizOverdue', 'getKbcardBizOverdue', '/rest/get_kbcard_biz_overdue', 2, 'transactionId'],
	['requestKbcardBizMonthlyUsage', 'getKbcardBizMonthlyUsage', '/rest/get_kbcard_biz_monthly_usage', 2, 'transactionId'],
	['requestKbcardBizSlipHistory', 'getKbcardBizSlipHistory', '/rest/get_kbcard_biz_slip_history', 2, 'transactionId'],
	['requestHanacardBizStatement', 'getHanacardBizStatement', '/rest/get_hanacard_biz_statement', 2, 'transactionId'],
	['requestHanacardBizNextPayment', 'getHanacardBizNextPayment', '/rest/get_hanacard_biz_next_payment', 2, 'transactionId'],
	['requestHanacardBizOverdue', 'getHanacardBizOverdue', '/rest/get_hanacard_biz_overdue', 2, 'transactionId'],
	['requestHanacardBizMonthlyUsage', 'getHanacardBizMonthlyUsage', '/rest/get_hanacard_biz_monthly_usage', 2, 'transactionId'],
	['requestHanacardBizSlipHistory', 'getHanacardBizSlipHistory', '/rest/get_hanacard_biz_slip_history', 2, 'transactionId'],
	['requestShinhancardBizStatement', 'getShinhancardBizStatement', '/rest/get_shinhancard_biz_statement', 2, 'transactionId'],
	['requestShinhancardBizNextPayment', 'getShinhancardBizNextPayment', '/rest/get_shinhancard_biz_next_payment', 2, 'transactionId'],
	['requestShinhancardBizOverdue', 'getShinhancardBizOverdue', '/rest/get_shinhancard_biz_overdue', 2, 'transactionId'],
	['requestShinhancardBizMonthlyUsage', 'getShinhancardBizMonthlyUsage', '/rest/get_shinhancard_biz_monthly_usage', 2, 'transactionId'],
	['requestShinhancardBizSlipHistory', 'getShinhancardBizSlipHistory', '/rest/get_shinhancard_biz_slip_history', 2, 'transactionId'],
	['requestLottecardBizStatement', 'getLottecardBizStatement', '/rest/get_lottecard_biz_statement', 2, 'transactionId'],
	['requestLottecardBizNextPayment', 'getLottecardBizNextPayment', '/rest/get_lottecard_biz_next_payment', 2, 'transactionId'],
	['requestLottecardBizOverdue', 'getLottecardBizOverdue', '/rest/get_lottecard_biz_overdue', 2, 'transactionId'],
	['requestLottecardBizMonthlyUsage', 'getLottecardBizMonthlyUsage', '/rest/get_lottecard_biz_monthly_usage', 2, 'transactionId'],
	['requestLottecardBizSlipHistory', 'getLottecardBizSlipHistory', '/rest/get_lottecard_biz_slip_history', 2, 'transactionId'],
	['requestWooricardBizStatement', 'getWooricardBizStatement', '/rest/get_wooricard_biz_statement', 2, 'transactionId'],
	['requestWooricardBizNextPayment', 'getWooricardBizNextPayment', '/rest/get_wooricard_biz_next_payment', 2, 'transactionId'],
	['requestWooricardBizOverdue', 'getWooricardBizOverdue', '/rest/get_wooricard_biz_overdue', 2, 'transactionId'],
	['requestWooricardBizMonthlyUsage', 'getWooricardBizMonthlyUsage', '/rest/get_wooricard_biz_monthly_usage', 2, 'transactionId'],
	['requestWooricardBizSlipHistory', 'getWooricardBizSlipHistory', '/rest/get_wooricard_biz_slip_history', 2, 'transactionId'],
	['requestNhcardBizStatement', 'getNhcardBizStatement', '/rest/get_nhcard_biz_statement', 2, 'transactionId'],
	['requestNhcardBizNextPayment', 'getNhcardBizNextPayment', '/rest/get_nhcard_biz_next_payment', 2, 'transactionId'],
	['requestNhcardBizOverdue', 'getNhcardBizOverdue', '/rest/get_nhcard_biz_overdue', 2, 'transactionId'],
	['requestNhcardBizMonthlyUsage', 'getNhcardBizMonthlyUsage', '/rest/get_nhcard_biz_monthly_usage', 2, 'transactionId'],
	['requestNhcardBizSlipHistory', 'getNhcardBizSlipHistory', '/rest/get_nhcard_biz_slip_history', 2, 'transactionId'],
	['requestHanacardBizTransactionDetail', 'getHanacardBizTransactionDetail', '/rest/get_hanacard_biz_transaction_detail', 2, 'transactionId'],
	['requestShinhancardBizTransactionDetail', 'getShinhancardBizTransactionDetail', '/rest/get_shinhancard_biz_transaction_detail', 2, 'transactionId'],
	['requestLottecardBizTransactionDetail', 'getLottecardBizTransactionDetail', '/rest/get_lottecard_biz_transaction_detail', 2, 'transactionId'],
	['requestWooricardBizTransactionDetail', 'getWooricardBizTransactionDetail', '/rest/get_wooricard_biz_transaction_detail', 2, 'transactionId'],
	['requestNhcardBizTransactionDetail', 'getNhcardBizTransactionDetail', '/rest/get_nhcard_biz_transaction_detail', 2, 'transactionId'],
	['requestBccardBizTransactionDetail', 'getBccardBizTransactionDetail', '/rest/get_bccard_biz_transaction_detail', 2, 'transactionId'],
	['requestWetaxHistory', 'getWetaxHistory', '/rest/get_wetax_history', 2, 'transactionId'],
	['requestNhBizAccountDetail', 'getNhBizAccountDetail', '/rest/get_nh_biz_account_detail', 2, 'transactionId'],
	['requestNhBizPassbookCopy', 'getNhBizPassbookCopy', '/rest/get_nh_biz_passbook_copy', 2, 'transactionId'],
	['requestWooriBizPassbookCopy', 'getWooriBizPassbookCopy', '/rest/get_woori_biz_passbook_copy', 2, 'transactionId'],
	['requestNhBizForeignAccountList', 'getNhBizForeignAccountList', '/rest/get_nh_biz_foreign_account_list', 2, 'transactionId'],
	['requestNhBizLoanAccountList', 'getNhBizLoanAccountList', '/rest/get_nh_biz_loan_account_list', 2, 'transactionId'],
	['requestWooriBizForeignAccountList', 'getWooriBizForeignAccountList', '/rest/get_woori_biz_foreign_account_list', 2, 'transactionId'],
	['requestWooriBizLoanAccountList', 'getWooriBizLoanAccountList', '/rest/get_woori_biz_loan_account_list', 2, 'transactionId'],
	['requestNhBizBankBundle', 'getNhBizBankBundle', '/rest/get_nh_biz_bank_bundle', 2, 'transactionId'],
	['requestWooriBizBankBundle', 'getWooriBizBankBundle', '/rest/get_woori_biz_bank_bundle', 2, 'transactionId'],
	['requestBccardBizCardList', 'getBccardBizCardList', '/rest/get_bccard_biz_card_list', 2, 'transactionId'],
	['requestBccardBizTransactionHistory', 'getBccardBizTransactionHistory', '/rest/get_bccard_biz_transaction_history', 2, 'transactionId'],
	['requestShinhancardBizCardList', 'getShinhancardBizCardList', '/rest/get_shinhancard_biz_card_list', 2, 'transactionId'],
	['requestShinhancardBizTransactionHistory', 'getShinhancardBizTransactionHistory', '/rest/get_shinhancard_biz_transaction_history', 2, 'transactionId'],
	['requestPkgCorporateLoanCheck', 'getPkgCorporateLoanCheck', '/rest/get_pkg_corporate_loan_check', 2, 'transactionId'],
	['requestPkgPhoneSaleCheck', 'getPkgPhoneSaleCheck', '/rest/get_pkg_phone_sale_check', 2, 'transactionId'],
	['requestPkgPhoneRecycleCheck', 'getPkgPhoneRecycleCheck', '/rest/get_pkg_phone_recycle_check', 2, 'transactionId'],
	['requestPkgRentalCustomerCheck', 'getPkgRentalCustomerCheck', '/rest/get_pkg_rental_customer_check', 2, 'transactionId'],
	['requestPkgRentalInstallCheck', 'getPkgRentalInstallCheck', '/rest/get_pkg_rental_install_check', 2, 'transactionId'],
	['requestPkgSellerOnboardingCheck', 'getPkgSellerOnboardingCheck', '/rest/get_pkg_seller_onboarding_check', 2, 'transactionId'],
	['requestPkgRentalBizCheck', 'getPkgRentalBizCheck', '/rest/get_pkg_rental_biz_check', 2, 'transactionId'],
	['requestHanaBizCardList', 'getHanaBizCardList', '/rest/get_hana_biz_card_list', 2, 'transactionId'],
	['requestHanaBizCardTransactionHistory', 'getHanaBizCardTransactionHistory', '/rest/get_hana_biz_card_transaction_history', 2, 'transactionId'],
	['requestHanacardBizCardList', 'getHanacardBizCardList', '/rest/get_hanacard_biz_card_list', 2, 'transactionId'],
	['requestHanacardBizTransactionHistory', 'getHanacardBizTransactionHistory', '/rest/get_hanacard_biz_transaction_history', 2, 'transactionId'],
	['requestShinhanBizCardList', 'getShinhanBizCardList', '/rest/get_shinhan_biz_card_list', 2, 'transactionId'],
	['requestShinhanBizCardTransactionHistory', 'getShinhanBizCardTransactionHistory', '/rest/get_shinhan_biz_card_transaction_history', 2, 'transactionId'],
	['requestWooriBizCardList', 'getWooriBizCardList', '/rest/get_woori_biz_card_list', 2, 'transactionId'],
	['requestIbkBizCardList', 'getIbkBizCardList', '/rest/get_ibk_biz_card_list', 2, 'transactionId'],
	['requestIbkBizCardLimit', 'getIbkBizCardLimit', '/rest/get_ibk_biz_card_limit', 2, 'transactionId'],
	['requestIbkBizCardTransactionHistory', 'getIbkBizCardTransactionHistory', '/rest/get_ibk_biz_card_transaction_history', 2, 'transactionId'],
	['requestIbkBizCardTransactionDetail', 'getIbkBizCardTransactionDetail', '/rest/get_ibk_biz_card_transaction_detail', 2, 'transactionId'],
	['requestIbkBizMonthlyUsage', 'getIbkBizMonthlyUsage', '/rest/get_ibk_biz_monthly_usage', 2, 'transactionId'],
	['requestIbkBizNextPayment', 'getIbkBizNextPayment', '/rest/get_ibk_biz_next_payment', 2, 'transactionId'],
	['requestIbkBizStatement', 'getIbkBizStatement', '/rest/get_ibk_biz_statement', 2, 'transactionId'],
	['requestIbkBizOverdue', 'getIbkBizOverdue', '/rest/get_ibk_biz_overdue', 2, 'transactionId'],
	['requestIbkBizSlipHistory', 'getIbkBizSlipHistory', '/rest/get_ibk_biz_slip_history', 2, 'transactionId'],
	['requestIbkBizTransitHistory', 'getIbkBizTransitHistory', '/rest/get_ibk_biz_transit_history', 2, 'transactionId'],
	['requestLocalTaxPayment', 'getLocalTaxPayment', '/rest/get_local_tax_payment', 1, 'transactionId'],
	['requestPolicePenalty', 'getPolicePenalty', '/rest/get_police_penalty', 1, 'transactionId'],
	['requestMortgageLoan', 'getMortgageLoan', '/rest/get_mortgage_loan', 1, 'transactionId'],
	['requestHousingRefundBalance', 'getHousingRefundBalance', '/rest/get_housing_refund_balance', 1, 'transactionId'],
	['requestHousingPensionBalance', 'getHousingPensionBalance', '/rest/get_housing_pension_balance', 1, 'transactionId'],
	['requestHousingLoanStage', 'getHousingLoanStage', '/rest/get_housing_loan_stage', 1, 'transactionId'],
	['requestMortgageApplication', 'getMortgageApplication', '/rest/get_mortgage_application', 1, 'transactionId'],
	['requestParkingFineTarget', 'getParkingFineTarget', '/rest/get_parking_fine_target', 1, 'transactionId'],
	['requestConfirmVerify', 'getConfirmVerify', '/rest/get_confirm_verify', 1, 'transactionId'],
	['requestPowerBill', 'getPowerBill', '/rest/get_power_bill', 1, 'transactionId'],
	['requestMilitaryServiceCert', 'getMilitaryServiceCert', '/rest/get_military_service_cert', 1, 'transactionId'],
	['requestDriverCareerCert', 'getDriverCareerCert', '/rest/get_driver_career_cert', 1, 'transactionId'],
	['requestLocalTaxClearanceCert', 'getLocalTaxClearanceCert', '/rest/get_local_tax_clearance_cert', 1, 'transactionId'],
	['requestBuildingRegisterCho', 'getBuildingRegisterCho', '/rest/get_building_register_cho', 0, 'transactionId'],
	['requestLandRegister', 'getLandRegister', '/rest/get_land_register', 0, 'transactionId'],
	['requestCadastralMap', 'getCadastralMap', '/rest/get_cadastral_map', 0, 'transactionId'],
	['requestForestMap', 'getForestMap', '/rest/get_forest_map', 0, 'transactionId'],
	['requestTaxReturnPdf', 'getTaxReturnPdf', '/rest/get_tax_return_pdf', 2, 'transactionId'],
	['requestBusinessSales', 'getBusinessSales', '/rest/get_business_sales', 2, 'transactionId'],
	['requestBusinessPurchase', 'getBusinessPurchase', '/rest/get_business_purchase', 2, 'transactionId'],
	['requestEtaxSalesList', 'getEtaxSalesList', '/rest/get_etax_sales_list', 2, 'transactionId'],
	['requestEtaxPurchaseList', 'getEtaxPurchaseList', '/rest/get_etax_purchase_list', 2, 'transactionId'],
	['requestEtaxSalesSummary', 'getEtaxSalesSummary', '/rest/get_etax_sales_summary', 2, 'transactionId'],
	['requestEtaxPurchaseSummary', 'getEtaxPurchaseSummary', '/rest/get_etax_purchase_summary', 2, 'transactionId'],
	['requestEtaxStats', 'getEtaxStats', '/rest/get_etax_stats', 2, 'transactionId'],
	['requestEtaxClientList', 'getEtaxClientList', '/rest/get_etax_client_list', 2, 'transactionId'],
	['requestEtaxItemList', 'getEtaxItemList', '/rest/get_etax_item_list', 2, 'transactionId'],
	['requestEtaxIssue', 'getEtaxIssue', '/rest/get_etax_issue', 2, 'transactionId'],
	['requestEtaxAmend', 'getEtaxAmend', '/rest/get_etax_amend', 2, 'transactionId'],
	['requestEtaxStatus', 'getEtaxStatus', '/rest/get_etax_status', 2, 'transactionId'],
	['requestVehicleHistory', 'getVehicleHistory', '/rest/get_vehicle_history', 1, 'transactionId'],
	['requestIncomeBundle', 'getIncomeBundle', '/rest/get_income_bundle', 2, 'transactionId'],
	['requestTaxBundle', 'getTaxBundle', '/rest/get_tax_bundle', 2, 'transactionId'],
	['requestHousingBundle', 'getHousingBundle', '/rest/get_housing_bundle', 1, 'transactionId'],
	['requestLicenseBundle', 'getLicenseBundle', '/rest/get_license_bundle', 1, 'transactionId']
]) {
	ApickClient.prototype[requestName] = function (input) {
		if (auth) return this._call(requestName, approvalInput(input, auth === 2, false));
		const payload = Object.assign({}, plainParams(input));
		if (payload.certificate !== undefined) throw new TypeError('certificate is supported only for National Tax Service (Hometax) products.');
		// 통관부호 조회는 생년월일·인증방식 이름이 다르다. 다른 승인형과 같은 이름도 받는다.
		if (requestName === 'requestPccc') {
			if (payload.birthday === undefined && payload.birthDate !== undefined) payload.birthday = payload.birthDate;
			if (payload.provider === undefined && payload.authProvider !== undefined) payload.provider = payload.authProvider;
			delete payload.birthDate;
			delete payload.authProvider;
		}
		return this._call(requestName, payload);
	};
	ApickClient.prototype[getName] = function (transactionId) {
		const id = idKey === 'transactionId' ? normalizeTransactionId(transactionId) : requiredString(idKey, transactionId, 128);
		return this._call(requestName, { [idKey]: id }, null, { endpoint: getPath });
	};
}

for (const name of [
	'transfer1won', 'accountRealname', 'bankCode', 	'marketStatistics', 'derivativeStatistics', 'tradeFxRate', 'rentLoanRate', 'rentLoanRateBySegment', 'uLoanRate', 'mortgageSalesByRegion', 'corpFinancialStatements', 'loanInterestRate',
	'intlInterestRate', 'identiCard1', 'identiCard2', 'identiCard3', 'identiCard4',
	'identiCard5', 'nameRrnAuth', 'landRtPrice', 'getCarFlooding', 'getCarScrap',
	'vehicleParts', 'vehiclePart', 'vehiclePartFit', 'emailRiskBatch', 'checkSpamNumber',
	'info', 'debarredCompany', 'landInfo', 'taxCertVerify', 'taxInvoiceThirdPartyCheck',
	'stdPriceCommercial', 'buildingStdValue', 'houseMarketValue', 'propertyTradeCases', 'scourtCase', 'bizBulkMatch', 'bizAddressHistory', 'bizWorkforce', 'bizBidProfile', 'bizChangeFeed', 'bizDataFile', 'geoSiteScore', 'geoAddressCleanup', 'krasReportJobsCreate', 'krasReportJobsStatus',
	'krasReportJobsPdf', 'irosMonitorRegister', 'irosMonitorStatus', 'irosMonitorChanged', 'irosMonitorList',
	'bizSearch', 'reverseIp', 'ipHistory', 'urlHtml', 'urlSimilarity',
	'crawlYoutube', 'urlToMarkdown', 'webCaptureExtract', 'base64ToImage', 'wordCloud',
	'llmModels', 'llmChat', 'llmSessions', 'textPronunciation'
]) {
	ApickClient.prototype[name] = function (input) {
		return this._call(name, plainParams(input));
	};
}

for (const [name, fields] of [
	['identiCardImage1', ['image']],
	['identiCardImage2', ['image']],
	['identiCardImage3', ['image']],
	['identiCardImage4', ['image']],
	['identiCardImage5', ['image']],
	['paymentCardOcr', ['image']],
	['ocrIdenti1', ['image']],
	['ocrIdenti2', ['image']],
	['ocrIdenti3', ['image']],
	['ocrIdenti4', ['image']],
	['ocrIdenti5', ['image']],
	['googleLensSearch', ['image']],
	['stt', ['audio']],
	['voiceChange', ['media']],
	['faceBlur', ['image']],
	['pdfToDocx', ['pdf']],
	['pdfToImage', ['pdf']],
	['pdfMerge', ['pdf1','pdf2']],
	['docxToPdf', ['docx']],
	['fileConvert', ['file']],
	['hwpToPdf', ['file']],
	['fileToMarkdown', ['file']],
	['registryPdfParse', ['pdf']],
	['setWatermark', ['image']],
	['getWatermark', ['image']],
	['drawWatermarkPdf', ['pdf']],
	['drawWatermarkImage', ['image']],
	['removeWatermarkImage', ['image','logo','mask']],
	['removeWatermarkPdf', ['pdf']],
	['removeWatermarkVideo', ['video']],
	['nsfwDetection', ['image']],
	['imageSimilarity', ['image','compare_image1']],
	['videoToMp3', ['video']],
	['extractVideoThumbnail', ['video']],
	['faceDetection', ['image']],
	['kycVerify', ['document_image','face_video','face_image']]
]) {
	ApickClient.prototype[name] = async function (input) {
		return this._call(name, null, await uploadForm(input, fields, SERVICE_DEFINITIONS[name].endpoint));
	};
}

// 경로에 식별자가 들어가는 조회
for (const [name, params] of [
	['fileConvertFormats', []],
	['imageBatchStatus', ['job_id']],
	['imageBatchResult', ['job_id','index']]
]) {
	ApickClient.prototype[name] = function (...values) {
		let endpoint = SERVICE_DEFINITIONS[name].endpoint;
		params.forEach((param, index) => {
			const value = String(values[index] === undefined ? '' : values[index]);
			if (!(param === 'index' ? /^\d{1,4}$/ : /^[A-Za-z0-9_-]{1,128}$/).test(value)) throw new RangeError(`Invalid ${param}.`);
			endpoint = endpoint.replace(':' + param, value);
		});
		return this._call(name, null, null, { endpoint });
	};
}

module.exports = {
	ApickClient,
	ApickApiError,
	ApickBinaryResult,
	SERVICES,
	TTS_VOICE_IDS,
	AUTH_PROVIDERS,
	GOV24_BUNDLE_PRODUCTS,
	NPS_BUNDLE_PRODUCTS,
	HOMETAX_BUNDLE_PRODUCTS,
	EFINE_BUNDLE_PRODUCTS,
	HOMETAX_BIZ_BUNDLE_PRODUCTS,
	SKILL_CATEGORIES,
	SKILL_SORTS,
	DEFAULT_BASE_URL
};

