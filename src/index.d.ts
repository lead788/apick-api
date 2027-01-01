export interface DocumentJobReference { job_id: string; }
export interface DocumentWorkflowInput { action?: 'attachment_review'; document_id?: string; version?: number; text?: string; form?: string; edition?: string; max_points: number; total_max_points?: number; request_id: string; }
export type DocumentWorkflowAnswerInput = Omit<DocumentWorkflowInput, 'action' | 'document_id' | 'version' | 'text'> & { text: string; action?: never; document_id?: never; version?: never };
export interface DocumentWorkflowJob { job_id: string; document_id?: string | null; state: 'queued' | 'running' | 'ready' | 'awaiting_answers' | 'cancelled' | 'interrupted' | 'failed'; charged_points: number; max_points: number; total_max_points: number; total_charged_points?: number; total_reserved_points?: number; remaining_points?: number; error_code?: string | null; expires_at: string; result?: Record<string, unknown> | null; }
export interface DocumentVerification { document_version: number; verification_hash: string; content_hash: string; can_finalize: boolean; finalized?: boolean; scope: string; issues: Array<{key?: string; state: string; reason: string; blocking: boolean}>; claims: Array<Record<string, unknown>>; official: Array<Record<string, unknown>>; }
export interface DocumentWorkflowQuote { price: number; unit: 'P'; steps: number; includes: string[]; additional_steps: string; download_included: false; action?: 'attachment_review'; attachments?: number; }
export interface DocumentNode {
 type: 'doc' | 'paragraph' | 'heading' | 'text' | 'hardBreak' | 'bulletList' | 'orderedList' | 'listItem' | 'table' | 'tableRow' | 'tableCell' | 'tableHeader' | 'image' | 'pageBreak' | 'docField' | 'formSheet' | 'inlineImage';
 text?: string; attrs?: Record<string, unknown>; content?: DocumentNode[];
 marks?: Array<{ type: 'bold' | 'italic' | 'underline' | 'strike' | 'textStyle' | 'highlight'; attrs?: Record<string, unknown> }>;
}
/**
 * 글 속 이미지(inlineImage) 노드의 attrs. 문단·표 칸 안의 글자 사이에 서명·도장·이미지를 넣는다. 문서당 12개까지.
 * src 는 PNG·JPEG data URL(2MB 이하)이며 저장할 때 PNG 로 바뀐다(서명·도장은 흰 배경이 투명해진다).
 * Attributes of an inline image node (signature, stamp or image placed between characters). Up to 12 per document.
 */
export interface DocumentInlineImageAttrs {
 /** PNG·JPEG data URL, 2MB 이하. */
 src: string;
 /** 기본 image. */
 kind?: 'signature' | 'stamp' | 'image';
 /** inline: 글자처럼 취급, front: 글자 위에 표시. 기본값은 서명·도장 front, 이미지 inline. */
 layout?: 'inline' | 'front';
 /** 16~624px. 기본값은 서명 120, 도장 64, 이미지 160. */
 width?: number;
 /** front 일 때 놓인 자리 기준 가로 이동(px, -800~800). */
 offsetX?: number;
 /** front 일 때 줄 가운데 기준 세로 이동(px, -800~800). */
 offsetY?: number;
 /** 대체 글, 100자 이하. */
 alt?: string;
}
/** 같은 대화에서 앞서 오간 말. 최근 8개, 한 말당 1,500자까지 보낸다. 근거로는 user 말만 쓴다. */
export interface DocumentAssistTurn { role: 'user' | 'assistant'; text: string }

export interface DocumentBody { schema_version?: 1; title?: string; form?: string; content?: DocumentNode; }
export interface SavedDocument extends DocumentBody { document_id: string; version: number; content_hash: string; updated_at: string; expires_at: string; download_price: number; }
export interface DocumentReference { document_id: string; }
export interface DocumentVersion extends DocumentReference { version: number; }
export interface DocumentCreateInput extends DocumentBody { request_id: string; }
export interface DocumentUpdateInput extends DocumentBody, DocumentVersion { request_id: string; }
export interface DocumentQuote extends DocumentVersion { content_hash: string; price: number; redownload: boolean; expires_at: string; }
export interface DocumentDownloadInput extends DocumentVersion { content_hash: string; request_id: string; }
export interface DocumentAiInput { action?: 'draft' | 'fill' | 'polish' | 'summarize' | 'expand'; text: string; document?: DocumentBody; selection?: string; request_id: string; }
export type DocumentAiResult = { kind: 'document' | 'selection'; title: string; content: DocumentNode; notes: string } | { kind: 'fields'; values: Record<string, string>; notes: string };

export interface ApickClientOptions {
	apiKey: string;
	baseUrl?: string;
	timeoutMs?: number;
	/** Requests with a body use native FormData; GET requests have no body. */
	fetch?: typeof fetch;
}

export interface ApickMeta {
	readonly cost: number | null;
	readonly durationMs: number | null;
}

export interface ApickResult<T = Record<string, unknown>> {
	readonly data: T;
	readonly meta: ApickMeta;
}

export interface SearchList<T> {
	readonly keyword: string;
	readonly page?: number;
	readonly count: number;
	readonly items: readonly T[];
}

export interface NewsItem {
	readonly rank: number;
	readonly title: string;
	readonly link: string;
	readonly source: string;
	readonly published: string;
	readonly description: string;
	readonly image_url: string;
}

export interface ShoppingItem {
	readonly rank: number;
	readonly title: string;
	readonly price: string;
	readonly old_price: string;
	readonly shop: string;
	readonly rating: number | null;
	readonly reviews: number | null;
	readonly link: string;
	readonly image_url: string;
}

export interface PlaceItem {
	readonly rank: number;
	readonly name: string;
	readonly address: string;
	readonly phone: string;
	readonly categories: readonly string[];
	readonly rating: number | null;
	readonly reviews: number | null;
	readonly price_range: string;
	readonly open_status: string;
	readonly open_hours: Readonly<Record<string, string>>;
	readonly website: string;
	readonly latitude: number | null;
	readonly longitude: number | null;
	readonly place_id: string;
	readonly map_link: string;
	readonly thumbnail: string;
}

export interface RankCheck {
	readonly keyword: string;
	readonly domain: string;
	readonly found: boolean;
	readonly rank: number | null;
	readonly matches: readonly { readonly rank: number; readonly title: string; readonly link: string }[];
	readonly checked_results: number;
	/** 확인한 10위 구간 수(최대 10). */
	readonly checked_pages: number;
	/** 1~100위를 모두 확인했거나 앞에서부터 끊김 없이 확인한 구간에서 찾았으면 true. false 면 확인한 구간 비율만큼만 과금된다. */
	readonly complete: boolean;
	/** 확인하지 못한 순위 구간(예: "41-50"). */
	readonly unchecked_ranks: readonly string[];
}

export interface AmazonProduct {
	readonly asin: string;
	readonly url: string;
	readonly title: string;
	readonly brand: string;
	readonly price: number | null;
	readonly original_price: number | null;
	readonly currency: string;
	readonly rating: number | null;
	readonly reviews_count: number | null;
	readonly availability: string;
	readonly is_available: boolean;
	readonly bought_past_month: number | null;
	readonly seller_name: string;
	readonly categories: readonly string[];
	readonly features: readonly string[];
	readonly customers_say: string;
	readonly image_url: string;
	readonly image_urls: readonly string[];
	readonly date_first_available: string;
	readonly model_number: string;
}

export interface XPostSummary {
	readonly post_id: string;
	readonly url: string;
	readonly text: string;
	readonly posted_at: string;
	readonly likes: number | null;
	readonly reposts: number | null;
	readonly replies: number | null;
	readonly views: number | null;
	readonly hashtags: readonly string[];
}

export interface XProfile {
	readonly username: string;
	readonly name: string;
	readonly biography: string;
	readonly followers: number | null;
	readonly following: number | null;
	readonly posts_count: number | null;
	readonly is_verified: boolean;
	readonly is_business_account: boolean;
	readonly is_government_account: boolean;
	readonly location: string;
	readonly website: string;
	readonly joined_at: string;
	readonly profile_image_url: string;
	readonly banner_image_url: string;
	readonly profile_url: string;
	readonly recent_posts: readonly XPostSummary[];
}

export interface XPost {
	readonly post_id: string;
	readonly url: string;
	readonly username: string;
	readonly name: string;
	readonly text: string;
	readonly posted_at: string;
	readonly likes: number | null;
	readonly reposts: number | null;
	readonly replies: number | null;
	readonly quotes: number | null;
	readonly views: number | null;
	readonly bookmarks: number | null;
	readonly hashtags: readonly string[];
	readonly is_repost: boolean;
	readonly photo_urls: readonly string[];
	readonly video_urls: readonly string[];
	readonly author: { readonly followers: number | null; readonly is_verified: boolean };
}

export interface CoupangProduct {
	readonly product_id: string;
	readonly url: string;
	readonly title: string;
	readonly rating: number | null;
	readonly reviews: number | null;
	readonly initial_price: string;
	readonly final_price: string;
	readonly discount_rate: number | null;
	readonly currency: string;
	readonly seller_name: string;
	readonly shop_url: string;
	readonly seller_rating: number | null;
	readonly seller_reviews: number | null;
	readonly images: readonly string[];
	readonly main_image: string;
	readonly categories: readonly { readonly name: string; readonly url: string }[];
	readonly root_category: string;
	readonly root_category_url: string;
	readonly shipping_details: readonly string[];
	readonly variations: readonly { readonly name: string; readonly variations: readonly string[] }[];
	readonly is_in_stock: boolean;
}

/** 네이버 브랜드스토어 상품. 상품 주소는 `/{스토어}/products/{번호}` 형식만 받는다. */
export interface NaverShoppingProduct {
	readonly product_id: string;
	readonly url: string;
	readonly title: string;
	readonly original_price: string;
	readonly final_price: number | null;
	readonly discount_rate: number | null;
	readonly currency: string;
	readonly description: string;
	readonly total_reviews: number | null;
	readonly average_rating: number | null;
	readonly sold_out: boolean;
	readonly delivery_fee_type: string;
	readonly arrival_guarantee: boolean;
	readonly category_name: string;
	readonly tags: readonly string[];
	readonly breadcrumbs: readonly string[];
	readonly images: readonly string[];
	readonly sellers: readonly { readonly seller_name: string; readonly final_price: number | null; readonly currency: string; readonly seller_link: string }[];
	readonly product_information: readonly { readonly label: string; readonly value: string }[];
}

export interface LinkedinProfile {
	readonly linkedin_id: string;
	readonly name: string;
	readonly first_name: string;
	readonly last_name: string;
	readonly position: string;
	readonly about: string;
	readonly location: string;
	readonly country_code: string;
	readonly followers: number | null;
	readonly connections: number | null;
	readonly current_company_name: string;
	readonly avatar: string;
	readonly banner_image: string;
	readonly url: string;
	readonly is_influencer: boolean;
	readonly experience: readonly { readonly company: string; readonly title: string; readonly start: string; readonly end: string; readonly location: string }[];
	readonly education: readonly { readonly school: string; readonly degree: string; readonly start: string; readonly end: string }[];
	readonly certifications: readonly string[];
	readonly languages: readonly string[];
	readonly posts: readonly { readonly title: string; readonly link: string; readonly created_at: string; readonly interaction: string }[];
}

export interface LinkedinCompany {
	readonly company_id: string;
	readonly name: string;
	readonly about: string;
	readonly description: string;
	readonly slogan: string;
	readonly website: string;
	readonly industries: string;
	readonly company_size: string;
	readonly organization_type: string;
	readonly founded: number | null;
	readonly followers: number | null;
	readonly employees_on_linkedin: number | null;
	readonly headquarters: string;
	readonly locations: readonly string[];
	readonly specialties: string;
	readonly logo: string;
	readonly image: string;
	readonly url: string;
	readonly funding: Readonly<Record<string, unknown>> | null;
	readonly updates: readonly { readonly title: string; readonly link: string; readonly date: string; readonly text: string }[];
}

export interface CourtAuctionItem {
	readonly itemNo: number | null;
	readonly address: string;
	readonly propertyKind: string;
	readonly appraisedPrice: number | null;
	readonly minimumPrice: number | null;
	readonly failedCount: number;
	readonly saleDate: string;
	readonly saleTime: string;
	readonly depositRate: number | null;
	/** 최신 매각기일의 결과입니다. 매각이면 매각일·매각금액이 있습니다. */
	readonly saleResult?: { readonly result: '' | '매각' | '유찰'; readonly soldAt: string | null; readonly soldPrice: number | null };
}

export interface CourtAuction {
	readonly result: number;
	readonly msg: string;
	readonly success: number;
	readonly case: {
		readonly caseNo: string;
		readonly court: string;
		readonly caseName: string;
		readonly receivedAt: string;
		readonly claimAmount: number | null;
		readonly judgeDept: string;
		readonly judgeDeptTel: string;
		readonly executorTel: string;
		readonly auctionStatus: string;
		readonly completedAt: string;
		readonly suspended: boolean;
		readonly suspensionReason: string;
	};
	readonly items: readonly CourtAuctionItem[];
	readonly saleSchedule: readonly {
		readonly saleDate: string;
		readonly saleTime: string;
		readonly items: readonly { readonly itemNo: number | null; readonly minimumPrice: number | null }[];
	}[];
	readonly claimDeadline: string;
	readonly relatedCases: readonly { readonly caseNo: string; readonly court: string; readonly kind: string }[];
	readonly count: number;
	/** 문건 접수내역(최대 100건). */
	readonly resDocumentList?: readonly { readonly date: string; readonly content: string; readonly result: string }[];
}

/** 법원 경매 목록 검색 조건. 모두 선택입니다. */
export interface CourtAuctionSearchOptions {
	/** 법원 이름(앞부분 가능, 예: '서울중앙') 또는 법원 코드. 생략하면 전국. */
	readonly court?: string;
	/** '토지'·'건물'·'차량' 또는 용도 이름에 포함된 글자(아파트·오피스텔·전답 등). */
	readonly kind?: string;
	readonly sido?: string;
	readonly sigungu?: string;
	/** 매각기일 시작·종료 YYYY-MM-DD. 둘 다 생략하면 오늘 이후. */
	readonly saleDateFrom?: string;
	readonly saleDateTo?: string;
	/** 최저매각가격 범위(원). */
	readonly minPriceFrom?: number;
	readonly minPriceTo?: number;
	/** 'bidding'(기본, 입찰 예정) 또는 'all'(목록에서 사라진 물건 포함). */
	readonly status?: 'bidding' | 'all';
	readonly page?: number;
	readonly pageSize?: number;
}

export interface CourtAuctionSearchItem {
	readonly caseNo: string;
	readonly court: string;
	/** 사건 조회(courtAuction)의 court 로 그대로 보낼 수 있습니다. */
	readonly courtCode: string;
	readonly itemNo: number;
	/** 시도·시군구·읍면동·지번. */
	readonly address: string;
	readonly roadAddress: string | null;
	/** 건물 구조·면적 같은 물건 설명. */
	readonly detail: string | null;
	readonly sido: string | null;
	readonly sigungu: string | null;
	readonly emd: string | null;
	readonly propertyKind: string;
	readonly appraisedPrice: number | null;
	readonly minimumPrice: number | null;
	readonly failedCount: number | null;
	readonly saleDate: string | null;
	readonly saleTime: string | null;
	readonly status: 'bidding' | 'gone';
	readonly saleResult: string | null;
	readonly changedAt: string | null;
}

/** 마지막 전국 목록 갱신에서 성공한 법원 수와 전체 법원 수. */
export interface CourtAuctionCoverage {
	readonly courts: number;
	readonly total: number;
	/** 성공 비율(0~1). */
	readonly ratio: number;
}

export interface CourtAuctionSearch {
	readonly success: number;
	readonly items: readonly CourtAuctionSearchItem[];
	readonly total: number;
	readonly page: number;
	readonly page_size: number;
	/** 다음 쪽에 물건이 더 있으면 true. */
	readonly has_more: boolean;
	/** 목록을 마지막으로 갱신한 시각. */
	readonly synced_at: string | null;
	/** 지금 전국 목록 순회가 진행 중이면 true. 진행 중에는 synced_at 이 이전 완료 회차입니다. */
	readonly syncing: boolean;
	/** 마지막 전국 갱신의 법원별 성공 범위. 자료가 없으면 null. */
	readonly coverage: CourtAuctionCoverage | null;
	/** 갱신이 36시간 넘게 없거나 일부 법원만 갱신됐을 때만 true. */
	readonly stale?: boolean;
}

/** 법원 경매 신규·변경 피드 조건. 모두 선택입니다. */
export interface CourtAuctionChangesOptions {
	/** 이 시각 이후의 변경(ISO 시각, 예 '2026-12-01T00:00:00+09:00'). nextCursor 가 있으면 무시됩니다. */
	readonly since?: string;
	/** 이전 응답의 next_cursor. 이어서 받을 때 그대로 보냅니다. */
	readonly nextCursor?: string;
	/** 한 번에 받을 건수(기본 100, 최대 500). */
	readonly limit?: number;
	readonly court?: string;
	readonly kind?: string;
	readonly changeType?: 'new' | 'changed' | 'sold' | 'failed' | 'removed';
}

export interface CourtAuctionChange {
	readonly changeType: 'new' | 'changed' | 'sold' | 'failed' | 'removed';
	readonly changedAt: string;
	readonly court: string;
	readonly courtCode: string;
	readonly caseNo: string;
	readonly itemNo: number;
	/** 바뀐 값의 이전·이후. */
	readonly fields?: readonly { readonly field: string; readonly before: unknown; readonly after: unknown }[];
	/** 현재 물건 요약. */
	readonly item?: CourtAuctionSearchItem;
}

export interface CourtAuctionChanges {
	readonly success: number;
	readonly changes: readonly CourtAuctionChange[];
	readonly next_cursor: string;
	readonly has_more: boolean;
	readonly synced_at: string | null;
	readonly source?: string;
}

/** 법원 경매 사진·문서 접수 입력. */
export interface CourtAuctionFileOptions {
	/** 법원 이름 또는 코드. */
	readonly court: string;
	readonly caseNo: string;
	/** 물건번호(기본 1). */
	readonly itemNo?: number;
	readonly idempotencyKey?: string;
}

export interface CourtAuctionLookupOptions {
	/** true 이면 물건 하나의 상세를 data.items[].detail 로 함께 받는다(요금 같음). */
	readonly detail?: boolean;
	/** 상세를 받을 물건 번호(1 이상, 생략하면 첫 물건). */
	readonly itemNo?: number;
}

export interface CourtAuctionDocsOptions extends CourtAuctionFileOptions {
	/** 'specification' 매각물건명세서(이미지로 만든 PDF), 'status_report' 현황조사서(JSON), 'all' 둘 다(기본). */
	readonly docType?: 'specification' | 'status_report' | 'appraisal' | 'all';
}

export interface CourtAuctionFileEntry {
	readonly seq: number;
	readonly mime: string;
	readonly bytes: number;
	readonly sha256?: string;
	readonly doc_type?: string;
	readonly name?: string;
	/** courtAuctionJobFile 로 받을 때 쓰는 주소. */
	readonly url: string;
}

/** 사진·문서 결과. 자료가 오면 status 는 'ready' 입니다. 아직 준비되지 않은 물건은 과금 없이 ApickApiError(serviceCode 'COURT_AUCTION_NOT_PREPARED', retryAfter 초)로 끝납니다. */
export interface CourtAuctionFileJob {
	readonly success?: number;
	readonly job_id: string;
	readonly status: 'preparing' | 'ready' | 'failed';
	readonly source?: string;
	readonly photos?: readonly CourtAuctionFileEntry[];
	readonly docs?: readonly CourtAuctionFileEntry[];
	readonly images?: readonly CourtAuctionFileEntry[];
	readonly json?: Record<string, unknown>;
	/** 감정평가서(courtAuctionAppraisal·docType 'appraisal')일 때 감정가 내역. registry_ai_input 은 registryAiAnalysis 의 appraisal 입력. */
	readonly appraisal?: Record<string, unknown> & { readonly registry_ai_input?: { readonly land: number; readonly building: number; readonly extra: number; readonly priced_at: string | null } | null };
	readonly ocr_status?: string;
	readonly skipped_doc_types?: readonly { readonly doc_type: string; readonly reason: 'not_published' | 'unsupported'; readonly publish_from?: string; readonly publish_until?: string }[];
	readonly charged_point?: number;
	readonly expires_at?: string;
	readonly error_code?: string;
}

export interface CourtAuctionFileDownloadOptions {
	readonly seq?: number;
	readonly kind?: 'pdf' | 'image' | 'text' | 'json';
}

export interface RegistryDocVerify {
	readonly verified: boolean;
	readonly status: 'confirmed' | 'not_found' | 'count_exhausted' | 'invalid_format' | 'not_opened' | 'unknown';
	readonly message: string;
	readonly kind: 'realestate' | 'corporate' | 'movable';
	readonly document: string | null;
	readonly issued_date: string | null;
	readonly registry_office: string | null;
}

export interface BidQueryOptions {
	readonly bizType?: '물품' | '공사' | '용역' | '외자';
	readonly startDate?: string;
	readonly endDate?: string;
	readonly bidNtceNo?: string;
	readonly indstrytyCd?: string;
	readonly pageNo?: number;
	readonly numOfRows?: number;
}

export interface RtmsQueryOptions {
	readonly propertyType?: 'apt' | 'rh' | 'sh' | 'offi';
	readonly pageNo?: number;
	readonly numOfRows?: number;
	/** rtmsRent 전용. false 면 같은 단지 매매가 비교(jeonse_ratio) 없이 임대 분석만 받는다. 기본 true. */
	readonly includeTrade?: boolean;
}

export interface DistributionEntry {
	readonly name?: string;
	readonly band?: string;
	readonly count: number;
	readonly share_pct: number;
}

export interface BidSummary {
	readonly total: number;
	readonly agency_count: number;
	readonly industry_count: number;
	readonly budget_total: number | null;
	readonly budget_median: number | null;
	readonly closing_within_3d: number;
	readonly closed: number;
	readonly first_close_at: string | null;
	readonly last_close_at: string | null;
}

export interface BidPosting {
	readonly bid_no: string;
	readonly bid_name: string;
	readonly agency: string;
	readonly notice_at: string | null;
	readonly close_at: string | null;
	readonly days_left: number | null;
	readonly urgency: string;
	readonly budget: number | null;
	readonly budget_band: string;
	readonly industry: string;
	readonly method: string;
}

export interface BidNotice {
	readonly summary: BidSummary;
	readonly distribution: {
		readonly by_agency: readonly DistributionEntry[];
		readonly by_industry: readonly DistributionEntry[];
		readonly by_method: readonly DistributionEntry[];
		readonly by_budget_band: readonly DistributionEntry[];
		readonly by_urgency: readonly DistributionEntry[];
	};
	readonly deadlines: readonly BidPosting[];
	readonly largest: readonly BidPosting[];
	readonly insights: readonly string[];
}

export interface BidAward {
	readonly summary: {
		readonly total: number;
		readonly winner_count: number;
		readonly avg_success_rate: number | null;
		readonly median_success_rate: number | null;
		readonly success_rate_stdev: number | null;
		readonly avg_participants: number | null;
		readonly rate_sample: number;
		readonly winner_concentration_hhi: number | null;
		readonly success_amount_total: number | null;
	};
	readonly distribution: {
		readonly by_winner: readonly DistributionEntry[];
		readonly by_agency: readonly DistributionEntry[];
		readonly by_rate_band: readonly DistributionEntry[];
	};
	readonly competitors: readonly { readonly name: string; readonly wins: number; readonly share_pct: number; readonly amount_total: number | null }[];
	readonly low_rate: readonly BidPosting[];
	readonly insights: readonly string[];
}

export interface RtmsTrade {
	readonly summary: {
		readonly total: number;
		readonly complex_count: number;
		readonly median_amount: number | null;
		readonly median_price_per_sqm: number | null;
		readonly avg_price_per_sqm: number | null;
		readonly direct_deal_share_pct: number | null;
		readonly canceled_count: number;
		readonly median_area: number | null;
		readonly median_build_year: number | null;
	};
	readonly distribution: {
		readonly by_complex: readonly DistributionEntry[];
		readonly by_area_band: readonly DistributionEntry[];
		readonly by_amount_band: readonly DistributionEntry[];
		readonly by_floor: readonly DistributionEntry[];
	};
	readonly complexes: readonly Readonly<Record<string, unknown>>[];
	readonly anomalies: readonly Readonly<Record<string, unknown>>[];
	readonly insights: readonly string[];
}

export interface RtmsRent {
	readonly summary: {
		readonly total: number;
		readonly complex_count: number;
		readonly jeonse_count: number;
		readonly jeonse_share_pct: number | null;
		readonly median_deposit: number | null;
		readonly median_monthly_rent: number | null;
		readonly median_deposit_per_sqm: number | null;
		readonly avg_annual_rent_to_deposit_pct: number | null;
		readonly renewal_share_pct: number | null;
	};
	readonly distribution: {
		readonly by_complex: readonly DistributionEntry[];
		readonly by_deposit_band: readonly DistributionEntry[];
		readonly by_monthly_band: readonly DistributionEntry[];
		readonly by_contract_type: readonly DistributionEntry[];
	};
	readonly complexes: readonly Readonly<Record<string, unknown>>[];
	readonly jeonse_ratio: Readonly<Record<string, unknown>> | null;
	readonly insights: readonly string[];
}

export interface DartDisclosureOptions {
	/** 기업 고유번호 8자리. 생략하면 기간 전체 공시를 조회한다. */
	readonly corpCode?: string;
	/** 조회 시작일 YYYYMMDD. */
	readonly startDate?: string;
	/** 조회 종료일 YYYYMMDD. */
	readonly endDate?: string;
	/** 공시유형 A~J. */
	readonly pblntfTy?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
	readonly pageNo?: number;
	readonly numOfRows?: number;
}

export interface DartFinancialsOptions {
	/** 보고서 코드 (11011 사업, 11012 반기, 11013 1분기, 11014 3분기). */
	readonly reprtCode?: '11011' | '11012' | '11013' | '11014';
	/** 연결(CFS)/개별(OFS) 구분. 기본 CFS. */
	readonly fsDiv?: 'CFS' | 'OFS';
}

export interface CorpFinanceOptions {
	/** 사업연도 YYYY. 생략하면 조회 가능한 가장 최근 연도. */
	readonly bizYear?: string;
	readonly type?: 'all' | 'summary' | 'balance' | 'income';
	readonly scope?: 'all' | 'consolidated' | 'separate';
}

export interface CorpFinance {
	readonly company: { readonly crno: string; readonly bizYear: string; readonly currency: string };
	readonly summary: readonly Readonly<Record<string, unknown>>[];
	readonly balance: readonly Readonly<Record<string, unknown>>[];
	readonly income: readonly Readonly<Record<string, unknown>>[];
	readonly metrics: Readonly<Record<string, number | string | null>> | null;
	readonly count: number;
}

export interface BuildingRegisterOptions {
	/** 필지고유번호 19자리. 주면 sigunguCd·bjdongCd·bun·ji 는 쓰지 않는다. */
	readonly pnu?: string;
	readonly sigunguCd?: string;
	readonly bjdongCd?: string;
	readonly platGbCd?: string;
	readonly bun?: string;
	readonly ji?: string;
	readonly type?: 'title' | 'recap' | 'basis' | 'floor' | 'expos' | 'area' | 'price' | 'wclf' | 'jibun' | 'district';
	readonly startDate?: string;
	readonly endDate?: string;
	readonly dongNm?: string;
	readonly hoNm?: string;
	readonly flrNo?: number;
	readonly pageNo?: number;
	readonly numOfRows?: number;
}

export interface VehicleRecall {
	readonly result: {
		readonly car_no: string;
		readonly vin: string;
		readonly recall_target: boolean;
		readonly recall_count: number;
		readonly free_repair_count: number;
		readonly recalls: readonly Readonly<Record<string, unknown>>[];
		readonly free_repairs: readonly Readonly<Record<string, unknown>>[];
		readonly checked_at: string;
	};
}

export interface HipassUnpaid {
	readonly result: {
		readonly car_no: string;
		readonly unpaid_target: boolean;
		readonly unpaid_count: number;
		readonly checked_at: string;
	};
}

/** 통신판매업 신고 한 건. 값이 없으면 빈 문자열이며 날짜는 YYYY-MM-DD. */
export interface EcommerceRegistrationItem {
	readonly 신고번호: string;
	readonly 상호: string;
	readonly 대표자명: string;
	/** 정상영업 · 휴업 · 폐업 등 */
	readonly 운영상태: string;
	readonly 신고일자: string;
	readonly 신고기관: string;
	readonly 시도: string;
	readonly 소재지주소: string;
	readonly 도로명주소: string;
	/** 법인이면 000000-0000000, 개인사업자는 빈 문자열 */
	readonly 법인등록번호: string;
	readonly 대표자이메일: string;
	readonly 담당부서: string;
	readonly 담당부서전화: string;
}

export interface EcommerceRegistration {
	readonly biz_no: string;
	/** 0 이면 신고 이력이 없고 차감되지 않는다. */
	readonly count: number;
	/** 정상영업 신고가 한 건이라도 있으면 true */
	readonly active: boolean;
	readonly active_count: number;
	/** items[0] 과 같다. 이력이 없으면 null. */
	readonly representative: EcommerceRegistrationItem | null;
	/** 정상영업 신고가 앞, 같은 상태 안에서는 신고일자 최신순 */
	readonly items: readonly EcommerceRegistrationItem[];
}

export interface ExchangeRateOptions {
	/** 조회 월 YYYYMM 또는 YYYY-MM. 생략하면 지난달. 이번 달 이후는 조회할 수 없다. */
	readonly month?: string;
	/** 통화 코드(영문 3자리) 쉼표 문자열 또는 배열, 최대 60개. 생략하면 전체 통화. */
	readonly currency?: string | readonly string[];
}

export interface ExchangeRateItem {
	readonly currency: string;
	/** 값이 나타내는 외화 단위. JPY·IDR·VND 는 100, 나머지는 1. */
	readonly unit: number;
	readonly monthly_average: number;
	readonly yearly_average: number | null;
}

export interface ExchangeRate {
	readonly month: string;
	readonly base_currency: 'KRW';
	readonly count: number;
	readonly rates: readonly ExchangeRateItem[];
	readonly missing_currencies?: readonly string[];
}

export interface VehicleTaxCalc {
	readonly result: {
		readonly year: number;
		readonly cc: number;
		readonly cc_rate: number;
		readonly car_age_years: number;
		readonly discount_rate: number;
		readonly vehicle_tax: number;
		readonly local_education_tax: number;
		readonly total: number;
	};
}

export type GeoAddrType = 'auto' | 'parcel' | 'road';
/** 좌표 하나: '경도,위도' 문자열 또는 [경도, 위도]. */
export type GeoCoordinate = string | readonly [number, number];

export interface GeoTarget {
	readonly address?: string;
	readonly pnu?: string;
	readonly x?: number;
	readonly y?: number;
	/** '경도,위도' (예: '127.025,37.504') */
	readonly point?: string;
	readonly addrType?: GeoAddrType;
	readonly includeZipcode?: boolean;
}

export type RegistryCorporateTarget = { readonly corpRegNo: string; readonly bizNo?: undefined } | { readonly bizNo: string; readonly corpRegNo?: undefined };

/** 상호로 법인 등기 찾기. 응답의 data.same_name_total·data.same_name_active 로 같은 상호 등기 수를 확인한다. */
export interface RegistryCorporateNameTarget {
	/** 찾을 상호(한글·숫자 1~50글자). 영문 상호는 등기된 한글 표기로 보낸다. 3글자 이하는 상호가 같은 등기만, 4글자 이상은 그 상호로 시작하는 등기까지 찾는다. */
	readonly corpName: string;
	/** 관할 등기소의 전체 이름이나 한 곳만 가리키는 이름(예: '분당등기소'). 생략하면 전국에서 찾는다. */
	readonly registryOffice?: string;
	readonly corpRegNo?: undefined;
	readonly bizNo?: undefined;
}

export type RegistryCorporateSearchTarget = RegistryCorporateTarget | RegistryCorporateNameTarget;

/** 등기 검색 쪽 번호. 쪽당 10건, 1~50, 쪽마다 40P. 생략하면 1쪽. */
export interface RegistrySearchPageOptions {
	readonly page?: number;
}

export interface RegistryRealestateJobOptions {
	/** 검색에 사용한 주소 또는 부동산고유번호. pin 과 둘 중 하나는 필요하다. */
	readonly query?: string;
	/** 부동산고유번호 14자리 */
	readonly pin?: string;
	/** 주소(query) 접수 때 입력 주소와 맞는 결과 중 순번(1부터), 기본 1(맨 위). 특정 대상은 pin 접수를 권장한다. */
	readonly index?: number;
	readonly usage?: 'view' | 'issue' | 'transfer-gov24' | 'transfer-court';
	readonly recordScope?: 'all' | 'part';
	/** 말소사항 포함 여부, 기본 true. false 면 현재 유효사항만 */
	readonly includeCancelled?: boolean;
	/** 공동담보목록 포함 여부, 기본 true. false 면 목록이 온라인 발급 한도를 넘을 때만 빼고 발급한다 */
	readonly includeJointCollateral?: boolean;
	/** 주민등록번호 비공개 발급만 됩니다. true 는 서버가 400 으로 거절합니다(차감 없음) */
	readonly publishResidentNo?: false;
	/** 같은 접수를 다시 보낼 때 중복 접수·과금을 막는 키 */
	readonly idempotencyKey?: string;
}

export type RegistryCorporateJobOptions = RegistryCorporateTarget & {
	readonly usage?: 'view' | 'issue';
	/** 말소사항 포함 여부, 기본 true. false 면 현재 유효사항만 */
	readonly includeCancelled?: boolean;
	/** 지점/분사무소 포함 여부, 기본 true. 과다등기면 false 로 빼고 다시 접수한다 */
	readonly includeBranches?: boolean;
	/** 지배인/대리인 포함 여부, 기본 true. 과다등기면 false 로 빼고 다시 접수한다 */
	readonly includeManagers?: boolean;
	/** 지점/분사무소·지배인/대리인 중 하나만 선택할 수 있는 법인의 처리. 기본은 실패, true 면 가능한 항목만 남겨 발급한다 */
	readonly overloadFallback?: boolean;
	/** 같은 접수를 다시 보낼 때 중복 접수·과금을 막는 키 */
	readonly idempotencyKey?: string;
};

/** createRegistry*Job 이 결과를 기다리는 방식 */
export interface RegistryIssueWaitOptions {
	/** 결과를 기다리는 최대 시간(밀리초, 1,000~3,600,000), 기본 600,000(10분). 넘으면 jobId 를 담은 APICK_PDF_PREPARING 오류 */
	readonly waitTimeoutMs?: number;
	/** 결과 조회 간격(밀리초, 1,000~60,000), 기본 4,000 */
	readonly pollIntervalMs?: number;
	readonly signal?: AbortSignal;
}

export interface RegistryWaitOptions {
	/** 최대 대기 시간(밀리초, 1,000~3,600,000), 기본 600,000(10분) */
	readonly timeoutMs?: number;
	/** 결과 조회 간격(밀리초, 1,000~60,000), 기본 4,000 */
	readonly intervalMs?: number;
	/** pdf(기본) 또는 json(등기 항목을 구조화한 JSON) */
	readonly format?: 'pdf' | 'json';
	readonly signal?: AbortSignal;
}

/**
 * 등기 접수·결과 조회 결과. waiting 은 아직 처리 중(과금 없음), completed 는 완료다.
 * 완료이고 format 이 pdf 면 pdf 에 문서가, json 이면 data 에 구조화 결과가 담긴다. 실패는 ApickApiError 로 던진다.
 */
export interface RegistryJobResult {
	readonly status: 'waiting' | 'completed';
	readonly jobId: string | null;
	readonly pdf: ApickBinaryResult | null;
	readonly data: Record<string, unknown> | null;
	/** 처리 중일 때 예상 대기 시간(초) */
	readonly estimateSeconds: number | null;
	readonly meta: ApickMeta;
}

export interface GeoNeighborhoodInput extends GeoTarget {
	readonly radius?: number;
	readonly categories?: readonly string[];
	readonly limit?: number;
}

export interface LinkedinJob {
	readonly job_posting_id: string;
	readonly title: string;
	readonly company_name: string;
	readonly company_id: string;
	readonly company_url: string;
	readonly company_logo: string;
	readonly location: string;
	readonly employment_type: string;
	readonly seniority_level: string;
	readonly industries: string;
	readonly summary: string;
	readonly description_html: string;
	readonly posted_time: string;
	readonly posted_date: string;
	readonly applicants: number | null;
	readonly apply_link: string;
	readonly is_easy_apply: boolean;
	readonly base_salary: Readonly<Record<string, unknown>> | null;
	readonly salary_standards: string;
	readonly url: string;
}

export interface InstagramProfile {
	readonly username: string;
	readonly full_name: string;
	readonly biography: string;
	readonly followers: number | null;
	readonly following: number | null;
	readonly posts_count: number | null;
	readonly is_verified: boolean;
	readonly is_private: boolean;
	readonly external_urls: readonly string[];
	readonly highlights_count: number | null;
	readonly profile_image_url: string;
	readonly profile_url: string;
	readonly recent_posts: readonly { readonly url: string; readonly content_type: string; readonly caption: string; readonly posted_at: string; readonly image_url: string; readonly hashtags: readonly string[] }[];
}

export interface InstagramPost {
	readonly url: string;
	readonly shortcode: string;
	readonly username: string;
	readonly caption: string;
	readonly content_type: string;
	readonly posted_at: string;
	readonly likes: number | null;
	readonly comments: number | null;
	readonly views: number | null;
	readonly duration_sec: number | null;
	readonly hashtags: readonly string[];
	readonly is_paid_partnership: boolean;
	readonly coauthors: readonly string[];
	readonly thumbnail_url: string;
	readonly image_urls: readonly string[];
	readonly video_url: string;
	readonly author: { readonly followers: number | null; readonly is_verified: boolean; readonly profile_url: string };
}

export interface TiktokProfile {
	readonly username: string;
	readonly nickname: string;
	readonly biography: string;
	readonly followers: number | null;
	readonly following: number | null;
	readonly likes: number | null;
	readonly videos_count: number | null;
	readonly is_verified: boolean;
	readonly is_private: boolean;
	readonly bio_link: string;
	readonly engagement_rate: number | null;
	readonly created_at: string;
	readonly profile_image_url: string;
	readonly profile_url: string;
	readonly recent_videos: readonly { readonly video_id: string; readonly url: string; readonly views: number | null; readonly likes: number | null; readonly comments: number | null; readonly shares: number | null; readonly posted_at: string; readonly cover_image_url: string }[];
}

export interface BinaryInput {
	readonly size?: number;
	readonly type?: string;
	readonly name?: string;
	arrayBuffer(): Promise<ArrayBuffer>;
}

export interface OcrOptions {
	filename?: string;
	contentType?: 'image/png' | 'image/jpeg';
}

export type ImageAiFormat = 'png' | 'jpeg' | 'webp';
export type ImageAiBackground = 'auto' | 'opaque' | 'transparent';
export type ImageAiSize = '1024x1024' | '1536x1024' | '1024x1536' | '1152x864' | '864x1152';
/** basic 40P(default) · advanced 350P · premium 1,400P per image */
export type ImageAiQuality = 'basic' | 'advanced' | 'premium';
export type ImageAiStatus = 'waiting' | 'processing' | 'completed' | 'completed_partial' | 'failed';
export type ApickImageErrorCode = `APICK_IMAGE_${string}`;
export interface ImageAiOptions { imageCount?: number; size?: ImageAiSize; outputFormat?: ImageAiFormat; background?: ImageAiBackground; quality?: ImageAiQuality;
	/** @deprecated Ignored. Every image request is generated and charged as a new request. */
	idempotencyKey?: string; }
export interface ImageAiGenerateOptions extends ImageAiOptions { referenceImage?: string|BinaryInput|ArrayBuffer|ArrayBufferView; referenceFilename?: string; referenceContentType?: 'image/png'|'image/jpeg'|'image/webp'; }
export interface ImageAiEditOptions extends ImageAiOptions { filename?: string; contentType?: 'image/png'|'image/jpeg'|'image/webp'; }
export interface ImageAiResultImage { index:number; b64_json:string; mime_type:'image/png'|'image/jpeg'|'image/webp'; width:number; height:number; }
export interface ImageAiResultData { request_id:string; image_count:number; images:ImageAiResultImage[]; idempotent_replay?:boolean; }
export interface ImageAiPendingData {request_id:string;job_id:string;status:'processing';billing_status:'pending';reserved_point:number;}
export interface ImageAiJobData { job_id:string; status:ImageAiStatus; requested_count:number; completed_count?:number; failed_count?:number; prepaid_point?:number; charged_point?:number; refunded_point?:number; result_available?:boolean; expires_at?:string|null; error_code?:ApickImageErrorCode|null; }

export interface ReadBusinessDocumentOptions extends OcrOptions {
	/** auto(기본, 자동 판별) · business_registration(사업자등록증) · ecommerce_registration(통신판매업 신고증) · corporate_registry(법인 등기사항증명서) · seal_certificate(인감증명서) */
	readonly docType?: 'auto' | 'business_registration' | 'ecommerce_registration' | 'corporate_registry' | 'seal_certificate';
	/** true 이면 현재 사업자 상태(계속·휴업·폐업)와 과세유형을 함께 확인한다(추가 요금 없음, 등기부·인감증명서는 조회 안 함). */
	readonly checkStatus?: boolean;
	/** true 이면 판독한 전체 글자를 text 로 함께 받는다(주민등록번호 뒤 6자리는 가림). */
	readonly includeText?: boolean;
}

export interface BusinessDocumentStatus {
	/** 확인 · 미등록 · 조회 실패 · 조회 안 함(사업자등록번호 확인 필요) · 조회 안 함(사업자등록번호가 없는 서류) */
	readonly 조회결과: string;
	readonly 사업자상태: string;
	readonly 과세유형: string;
	readonly 폐업일: string;
}

/** 법인 등기사항증명서의 임원(주민등록번호·주소는 담지 않는다). */
export interface BusinessDocumentOfficer {
	readonly 직위: string;
	readonly 성명: string;
}

export interface BusinessDocument {
	readonly doc_type: '사업자등록증' | '통신판매업 신고증' | '법인 등기사항증명서' | '인감증명서';
	/** 사업자등록증일 때 개인 또는 법인 */
	readonly business_kind?: '개인' | '법인';
	/** 인감증명서일 때 개인 또는 법인 */
	readonly seal_kind?: '개인' | '법인';
	/**
	 * 항목별 값. 읽지 못한 항목은 빈 문자열이며 날짜는 YYYY-MM-DD.
	 * 등기부의 1주의금액·발행할주식의총수·발행주식의총수·자본금은 숫자, 목적은 문자열 배열, 임원은 BusinessDocumentOfficer 배열.
	 * 주민등록번호는 뒤 6자리를 가린 값(700101-1******)이다.
	 */
	readonly fields: Readonly<Record<string, string | number | readonly string[] | readonly BusinessDocumentOfficer[]>>;
	/**
	 * 사업자등록증·신고증: 사업자등록번호_형식·사업자등록번호_검증숫자,
	 * 등기부·법인 인감: 법인등록번호_형식·법인등록번호_검증숫자, 개인 인감: 주민등록번호_형식. 모두 문서종류_일치를 담는다.
	 */
	readonly checks: {
		readonly 사업자등록번호_형식?: boolean;
		readonly 사업자등록번호_검증숫자?: boolean;
		readonly 법인등록번호_형식?: boolean;
		readonly 법인등록번호_검증숫자?: boolean;
		readonly 주민등록번호_형식?: boolean;
		readonly 문서종류_일치: boolean;
	};
	/** 읽지 못한 필수 항목 이름 */
	readonly missing: readonly string[];
	readonly status?: BusinessDocumentStatus;
	readonly text?: string;
	readonly success?: number;
}

export interface FaceSimilarityOptions extends Omit<OcrOptions, 'contentType'> {
	/** 기준 사진의 형식. 비교 사진은 파일 이름·Blob 형식으로 판단한다. */
	readonly contentType?: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/bmp';
	/** 같은 사람으로 판정할 기준 점수 0.2~0.8, 기본 0.4 */
	readonly threshold?: number;
}

export interface FaceSimilarityFace {
	readonly face_count: number;
	readonly face_crop: readonly [readonly [number, number], readonly [number, number]];
	readonly det_score: number;
}

export interface FaceSimilarityItem {
	readonly index: number;
	readonly face_found: boolean;
	readonly similarity: number | null;
	readonly is_match: boolean;
	readonly level: '높음' | '보통' | '낮음' | null;
	readonly face: FaceSimilarityFace | null;
}

export interface FaceSimilarity {
	/** 가장 비슷한 비교 사진의 점수 0~1 */
	readonly similarity: number;
	readonly is_match: boolean;
	/** 높음 ≥ 0.5 · 보통 0.3~0.5 · 낮음 < 0.3 */
	readonly level: '높음' | '보통' | '낮음';
	readonly threshold: number;
	/** 가장 비슷한 비교 사진 번호(1부터) */
	readonly best_index: number;
	readonly base_face: FaceSimilarityFace;
	readonly results: readonly FaceSimilarityItem[];
	readonly success?: number;
}

export interface MaskResidentNumberOptions extends OcrOptions {
	type: 1 | 2 | 3 | 4;
}

export const AUTH_PROVIDERS: readonly [
	'kakao', 'naver', 'toss', 'pass', 'samsung', 'kb', 'shinhan', 'hana', 'woori', 'ibk', 'nh', 'kakaobank', 'banksalad'
];
/** 민원서류 통합 조회에서 고를 수 있는 상품 키. */
export const GOV24_BUNDLE_PRODUCTS: readonly [
	'resident_registration', 'resident_registration_cho', 'driving_license', 'health_checkup',
	'police_penalty', 'parking_fine_target', 'mortgage_loan', 'housing_refund_balance',
	'housing_pension_balance', 'housing_loan_stage', 'mortgage_application', 'confirm_verify', 'power_bill',
	'military_service_cert', 'vehicle_register_doc', 'driver_career_cert', 'local_tax_clearance_cert'
];
/** 국민연금 통합 조회에 담긴 상품 키. 한 번의 인증으로 세 조회를 모두 받는다. */
export const NPS_BUNDLE_PRODUCTS: readonly ['nps_join_history', 'nps_deduction_cert', 'nps_career_history'];
/** 개인 국세 통합 조회에서 고를 수 있는 상품 키. */
export const HOMETAX_BUNDLE_PRODUCTS: readonly [
	'personal_income', 'cash_receipt_deduction', 'income_by_payer', 'income_data_check',
	'tax_return_history', 'tax_payment_history',
	'income_amount_cert', 'pension_credit_cert', 'fact_cert'
];
/** 사업자 국세 통합 조회에서 고를 수 있는 상품 키. */
export const HOMETAX_BIZ_BUNDLE_PRODUCTS: readonly [
	'business_sales', 'business_purchase',
	'business_registration_cert', 'vat_tax_base_cert', 'financial_statement_cert',
	'closure_cert', 'tax_clearance_cert',
	'etax_sales_list', 'etax_purchase_list', 'etax_sales_summary', 'etax_purchase_summary',
	'etax_stats', 'etax_client_list', 'etax_item_list', 'etax_status'
];
export type AuthProvider = typeof AUTH_PROVIDERS[number];

/** 간편인증 기반 조회 상품(재직·소득·연금·면허·건강검진 등)의 공통 입력. */
/** 경찰청 교통민원 통합조회에서 고를 수 있는 상품 키. 상품당 60P, 승인 한 번으로 고른 만큼 읽는다. */
export const EFINE_BUNDLE_PRODUCTS: readonly [
	'efine_license_info', 'efine_penalty_points', 'efine_license_suspension', 'efine_license_incapacity',
	'efine_international_license', 'efine_muin_list', 'efine_fine_unpaid', 'efine_fine_paid',
	'efine_penalty_unpaid', 'efine_penalty_paid', 'efine_violation_check', 'efine_accident_confirm'
];
export type EfineBundleProduct = typeof EFINE_BUNDLE_PRODUCTS[number];
/** 경찰청 교통민원 조회 입력. 간편인증에도 본인 주민등록번호(13자리 또는 뒤 7자리)가 필요하다. */
export interface RequestEfineInput extends DataRequestInput {
	rrn: string;
}
/** 교통민원 통합조회 입력. `products` 로 조회할 상품 키를 고른다. */
export interface RequestEfineBundleInput extends RequestEfineInput {
	products: EfineBundleProduct[] | string;
}
/** 교통민원 조회 결과 본문. 목록 상품은 `총건수`·`내역`(과태료·범칙금·단속은 `사업자차량` 포함), 면허 상품은 항목별 값을 담는다. 통합조회는 고른 상품의 섹션만 온다. */
export type EfineResultPayload = Record<string, unknown>;
/** 상품별 요청 값. 개발가이드의 요청 필드 이름을 그대로 쓴다. */
export type ApickParams = Record<string, unknown>;

/** 중고차 시세·차종별 시세 추이의 조회 조건 / Used car price filters */
export interface UsedCarFilterParams extends ApickParams {
	/** 차종 이름. 예: 그랜저, 아반떼 CN7, BMW 5시리즈, 포터2 / Car model name (required by the API) */
	keyword?: string;
	/** 연식 시작. 2020 또는 2020-05 / First model year or year-month */
	year_from?: string | number;
	/** 연식 끝. 2022 또는 2022-12 / Last model year or year-month */
	year_to?: string | number;
	/** 등급·트림에 들어 있는 낱말. 예: 캘리그래피 / Trim word */
	grade?: string;
	/** 최소 주행거리(km) / Minimum mileage in km */
	mileage_min?: number;
	/** 최대 주행거리(km) / Maximum mileage in km */
	mileage_max?: number;
	/** 최저 가격(만원) / Minimum asking price in 10,000 KRW */
	price_min?: number;
	/** 최고 가격(만원) / Maximum asking price in 10,000 KRW */
	price_max?: number;
	/** 가솔린·디젤·LPG·하이브리드·전기·수소 / Fuel type */
	fuel?: string;
	/** 시도 이름. 예: 서울, 경기 / Province or city */
	region?: string;
	/** all(기본)·passenger(승용·승합)·truck(화물·버스·특장) / Vehicle group */
	vehicle_type?: 'all' | 'passenger' | 'truck';
}

export interface UsedCarPriceParams extends UsedCarFilterParams {
	/** 목록 순서. 기본 recent / List order */
	sort?: 'recent' | 'price_asc' | 'price_desc' | 'mileage_asc' | 'year_desc';
	/** 매물 목록 수 1~100, 기본 20 / Number of listings to return */
	limit?: number;
}
/** 호출별 옵션. */
export interface ApickCallOptions {
	/** 이번 호출의 시간 제한(ms). */
	timeoutMs?: number;
	/** 같은 요청의 중복 과금을 막는 키(128자 이하). */
	idempotencyKey?: string;
}
/** 승인형 상품 입력: 간편인증 또는 공동인증서 입력에 상품별 추가 입력(개발가이드 필드 이름)을 더한다. 인증이 없는 상품은 추가 입력만 보낸다. */
/** 은행 계좌·법인카드 조회 접수 입력. 계좌 거래내역·상세·통장사본은 accountNumber 가, 카드별 조회는 cardNumber 가 필요하고, 통합조회는 products 를 함께 보냅니다. */
export type BankLookupRequestInput = ApprovalRequestInput & {
	accountNumber?: string;
	startDate?: string;
	endDate?: string;
	productCode?: string;
	accountSeqNo?: string;
	products?: string;
	cardNumber?: string;
	approvalNo?: string;
	merchantNo?: string;
	month?: string;
	business_type?: string;
	certificate_id?: string;
	auth_type?: string;
};

export type ApprovalRequestInput = Record<string, unknown> & (Partial<DataRequestInput> | CertificateAuthInput);
export interface DataRequestInput {
	name: string;
	birthDate: string;
	phone: string;
	authProvider: AuthProvider;
}
export interface RequestEmploymentInput extends DataRequestInput { insuranceYears?: number; }
/**
 * 등록 없이 요청에 실어 보내는 공동인증서. 국세청(홈택스) 상품만 받는다.
 * 서버는 이번 인증에만 쓰고 보관하지 않는다.
 */
export interface ApickCertificate {
	/** 인증서 파일(signCert.der). Buffer·Uint8Array·ArrayBuffer 또는 base64 문자열, 64KB 이하. */
	certFile: Uint8Array | ArrayBuffer | string;
	/** 개인키 파일(signPri.key). Buffer·Uint8Array·ArrayBuffer 또는 base64 문자열, 64KB 이하. */
	keyFile: Uint8Array | ArrayBuffer | string;
	/** 인증서 비밀번호(64자 이하). */
	password: string;
	/** 법인 인증서면 corporate. 없으면 personal. */
	businessType?: 'personal' | 'corporate';
}
/** 공동인증서로 인증할 때의 입력. 휴대폰 승인이 없고 이름·생년월일·휴대전화·인증방식은 보내지 않는다. */
export interface CertificateAuthInput {
	certificate: ApickCertificate;
	name?: never;
	birthDate?: never;
	phone?: never;
	authProvider?: never;
}
/** 국세청 상품의 인증 입력. 간편인증 또는 공동인증서 중 하나. */
export type HometaxAuthInput = DataRequestInput | CertificateAuthInput;
export type RequestPersonalIncomeInput = HometaxAuthInput & { incomeYears?: number };
export interface RequestNpsJoinHistoryInput extends DataRequestInput { from?: string; to?: string; }
export interface RequestNpsDeductionCertInput extends DataRequestInput { years?: number; }
export interface RequestNpsCareerHistoryInput extends DataRequestInput { from?: string; to?: string; }
/**
 * 국민연금 증명서 발급 9종의 공통 입력. 기본은 조회값만 받고,
 * `pdf: true` 또는 `format: 'pdf' | 'both'` 이면 증명서 PDF 를 발급해 `발급.발급문서`(base64)로 받는다.
 */
export interface NpsCertificateInput extends DataRequestInput {
	/** 발급 용도. 01 개인 확인용(기본) · 02 공공기관 제출용 · 03 금융기관 제출용 · 04 기타 */
	purpose?: '01' | '02' | '03' | '04';
	/** true 이면 PDF 를 함께 발급한다. 기본 false(조회만). */
	pdf?: boolean;
	/** 응답 형식. json 조회값만(기본) · pdf PDF 만 · both 둘 다 */
	format?: 'json' | 'pdf' | 'both';
}
/** 국문·영문 발급이 되는 증명서의 언어. K 국문(기본) · E 영문 */
export interface NpsLangInput { lang?: 'K' | 'E'; }
export type RequestNpsJoinCertInput = NpsCertificateInput & NpsLangInput;
export type RequestNpsCareerCertInput = NpsCertificateInput & NpsLangInput;
export type RequestNpsLumpSumCertInput = NpsCertificateInput & NpsLangInput;
export type RequestNpsRehabilitationCertInput = NpsCertificateInput;
export type RequestNpsPensionTaxCertInput = NpsCertificateInput & { year?: string };
export type RequestNpsPensionPaymentCertInput = NpsCertificateInput & NpsLangInput;
export type RequestNpsMemberCertInput = NpsCertificateInput & { maskRrn?: boolean };
export type RequestNpsPaidCertInput = NpsCertificateInput & { workplaceNo?: string; fromYear?: string; toYear?: string };
export type RequestNpsContributionUnpaidCertInput = NpsCertificateInput;
export interface RequestDrivingLicenseInput extends DataRequestInput {}
export interface RequestHealthCheckupInput extends DataRequestInput {}
export type RequestCashReceiptDeductionInput = HometaxAuthInput & { incomeYears?: number };
export type RequestTaxReturnHistoryInput = HometaxAuthInput & { years?: number };
/** 주민등록표 발급 공통 입력. `sido`·`sigungu` 는 주민등록 주소지다. */
export interface ResidentRegistrationOptions {
	sido: string;
	sigungu: string;
	purposeCd?: string;
	submitTarget?: string;
	includeAddressHistory?: 'Y' | 'N';
	includeHousehold?: 'Y' | 'N';
}
export interface RequestResidentRegistrationInput extends DataRequestInput, ResidentRegistrationOptions {}
export interface RequestResidentRegistrationChoInput extends DataRequestInput, ResidentRegistrationOptions {}
/**
 * 민원서류 통합 조회 입력. `products` 로 조회할 상품 키를 고른다.
 * 등본·초본을 고르면 `sido`·`sigungu` 가 필요하다.
 */
export interface RequestGov24BundleInput extends DataRequestInput, Partial<Omit<VehicleRegisterDocInput, keyof DataRequestInput>> {
	products: string[] | string;
	sido?: string;
	sigungu?: string;
	purposeCd?: string;
	submitTarget?: string;
	includeAddressHistory?: 'Y' | 'N';
	includeHousehold?: 'Y' | 'N';
}
/** 국민연금 통합 조회 입력. 세 조회가 모두 실행되고 기간 입력을 함께 쓴다. */
export interface RequestNpsBundleInput extends DataRequestInput {
	from?: string;
	to?: string;
	years?: number;
}
/** 개인 국세 통합 조회 입력. `products` 로 조회할 상품 키를 고른다. */
export type RequestHometaxBundleInput = HometaxAuthInput & RequestHometaxBundleOptions;
export interface RequestHometaxBundleOptions {
	products: string[] | string;
	incomeYears?: number;
	years?: number;
	year?: string;
	use_purpose?: string;
	submit_to?: string;
	delivery?: string;
	format?: 'pdf' | 'json' | 'both';
	amount_open_yn?: 'Y' | 'N';
	income_source_open_yn?: 'Y' | 'N';
	withholding_all_print_yn?: 'Y' | 'N';
	address_open_yn?: 'Y' | 'N';
	resno_open_yn?: 'Y' | 'N';
	quantity?: number;
	email?: string;
	fax_no?: string;
	wallet_address?: string;
	start_month?: string;
	end_month?: string;
	itrf_cd?: string;
	issuance?: string;
	engl_yn?: 'Y' | 'N';
}
/**
 * 사업자 국세 통합 조회 입력. 사업자 조회라 대표자 본인 확인이 필요하다.
 * `bind_id` 가 없으면 `agreed` 를 true 로 보내야 한다.
 */
export type RequestHometaxBizBundleInput = HometaxAuthInput & RequestHometaxBizBundleOptions;
export interface RequestHometaxBizBundleOptions {
	products: string[] | string;
	business_no?: string;
	businessNo?: string;
	businessYear?: string;
	businessMonths?: number;
	year?: string;
	period?: string;
	cert_type?: string;
	engl_yn?: 'Y' | 'N';
	use_purpose?: string;
	submit_to?: string;
	delivery?: string;
	format?: 'pdf' | 'json' | 'both';
	quantity?: number;
	email?: string;
	fax_no?: string;
	wallet_address?: string;
	start_month?: string;
	end_month?: string;
	itrf_cd?: string;
	issuance?: string;
	from?: string;
	to?: string;
	keyword?: string;
	approval_nos?: string;
	bind_id?: string;
	agreed?: boolean;
}
/** 고용·산재보험 사업장별 보험료 부담 조회 입력. 사업자관리번호가 필요하다. */
export interface RequestEmploymentInsuranceBurdenInput extends DataRequestInput {
	bizRegNo: string;
	insuranceYear?: string;
	rounding?: 'Y' | 'N';
	repRrno?: string;
}
/** 광주 상수도 요금 조회 입력. 민원접수번호가 필요하다. */
export interface RequestGwangjuWaterBillInput extends DataRequestInput { receiptNo: string; }
/** 자격증 진위확인 입력. 자격증번호가 필요하다. */
export interface RequestTechCertVerifyInput extends DataRequestInput { certNo: string; instCd?: string; }
/** 4대보험 사업장 가입 현황 조회 입력. 통합납부번호가 필요하다. */
export interface RequestSocialInsuranceWorkplaceInput extends DataRequestInput { unifiedNo: string; }
/** 건보료 납부 현황 조회 입력. 조회 기간(YYYYMM)을 선택할 수 있다. */
export interface RequestNhisPremiumStatusInput extends DataRequestInput { se?: string; fromYm?: string; toYm?: string; }
/** 7년 무사고 운전 경력 확인 입력. */
export interface RequestAccidentFree7yInput extends DataRequestInput {}
/** 프랜차이즈 총매출 조회 입력. 사업자등록번호 10자리가 필요하다. */
export interface RequestFranchiseSalesTotalInput extends DataRequestInput { bizNo: string; year?: string; }
/** 기업 총구매액 조회 입력. 사업자등록번호 10자리가 필요하다. */
export interface RequestBizPurchaseTotalInput extends DataRequestInput { bizNo: string; year?: string; }
/** 소비자 총사용액 조회 입력. */
export interface RequestConsumerUsageTotalInput extends DataRequestInput { year?: string; }
/** 기준급여 이력 조회 입력. 사업장명·대표자명·대표자 주민등록번호 13자리가 필요하다. */
export interface RequestStandardPayHistoryInput extends DataRequestInput {
	insrncSe?: string;
	workplaceName: string;
	ownerName: string;
	ownerRrno: string;
	insuranceYear?: string;
}
/** 여권 발급 상태 조회 입력. 통합접수번호가 필요하다. */
export interface RequestPassportStatusInput extends DataRequestInput { unityRcptNo: string; }
/** 여권 발급 이력 조회 입력. */
export interface RequestPassportHistoryInput extends DataRequestInput {}

/**
 * 세무 민원증명 발급 조건. 신청인 본인명의 발급이고 발급 1건 60P 정액이다.
 * `format` 은 응답 형식이고, `json`·`both` 이면 발급된 PDF를 파싱한 `PDF데이터` 가 함께 온다.
 * 코드 값(`use_purpose`·`submit_to`·`itrf_cd`)은 정부 공통코드다.
 */
export interface HometaxCertificateOptions {
	year?: string;
	use_purpose?: string;
	submit_to?: string;
	delivery?: '06' | '10' | '04' | '12';
	format?: 'pdf' | 'json' | 'both';
	engl_yn?: 'Y' | 'N';
	quantity?: number;
	email?: string;
	fax_no?: string;
	wallet_address?: string;
}
export type RequestIncomeAmountCertInput = HometaxAuthInput & HometaxCertificateOptions;
export type RequestPensionCreditCertInput = HometaxAuthInput & PensionCreditCertOptions;
export interface PensionCreditCertOptions extends HometaxCertificateOptions {
	address_open_yn?: 'Y' | 'N';
	resno_open_yn?: 'Y' | 'N';
}
export type RequestFactCertInput = HometaxAuthInput & FactCertOptions;
export interface FactCertOptions extends HometaxCertificateOptions {
	start_month?: string;
	end_month?: string;
	itrf_cd?: string;
	issuance?: '1' | '2';
}
/** 소득 증빙서류 통합발급 입력. `year`·`use_purpose`·`submit_to`·`delivery` 가 필수다. */
export type RequestIncomeCertBundleInput = HometaxAuthInput & IncomeCertBundleOptions;
export interface IncomeCertBundleOptions extends HometaxCertificateOptions {
	year: string;
	use_purpose: string;
	submit_to: string;
	delivery: '06' | '10' | '04' | '12';
	amount_open_yn?: 'Y' | 'N';
	income_source_open_yn?: 'Y' | 'N';
	withholding_all_print_yn?: 'Y' | 'N';
	address_open_yn?: 'Y' | 'N';
	resno_open_yn?: 'Y' | 'N';
}
/**
 * 사업자 증빙서류 통합발급 입력. `business_no` 와 발급 입력이 필수이고,
 * `bind_id` 가 없으면 대표자 본인 확인 동의 `agreed: true` 가 있어야 접수된다.
 */
export type RequestBusinessCertBundleInput = HometaxAuthInput & BusinessCertBundleOptions;
export interface BusinessCertBundleOptions extends HometaxCertificateOptions {
	business_no: string;
	year: string;
	use_purpose: string;
	submit_to: string;
	delivery: '06' | '10' | '04' | '12';
	period?: '1' | '2' | 'all';
	agreed?: boolean;
	bind_id?: string;
}
export type RequestTaxClearanceCertInput = HometaxAuthInput & TaxClearanceCertOptions;
export interface TaxClearanceCertOptions extends FactCertOptions {
	cert_type?: 'B0006' | 'B0010';
}
/** 발급 PDF를 열어 글자를 뽑고 라벨 기준으로 만든 값. 필드는 비어 있을 수 있다. */
export interface HometaxPdfData {
	사용가능: boolean;
	페이지수: number;
	필드: Record<string, string | number>;
	텍스트: string;
	사유?: string;
}
/** 세무 민원증명 결과. `format` 이 json·both 이면 `발급문서`(base64)와 `PDF데이터` 가 함께 온다. */
export interface HometaxCertificateResultPayload {
	문서확인번호: string;
	귀속연도?: string;
	소득금액?: string;
	응답형식?: 'pdf' | 'json' | 'both';
	발급문서?: string;
	문서파일명?: string;
	문서해시?: string;
	문서크기?: number;
	PDF데이터?: HometaxPdfData;
	[key: string]: unknown;
}

export type DataRequestStatus =
	| 'AUTH_REQUESTED' | 'AUTH_WAITING' | 'AUTH_COMPLETED' | 'AUTH_REJECTED' | 'AUTH_EXPIRED'
	| 'COLLECTING' | 'COLLECTED' | 'PARTIAL_SUCCESS' | 'SUCCESS' | 'FAILED';
export type DataRequestErrorCode = 'RESULT_EXPIRED' | 'AUTH_EXPIRED' | 'AUTH_REJECTED' | 'COLLECT_FAILED';
export interface DataRequestSource { source: string; type: string; status: string; }

/** `request*()` (POST /rest/req_*) 응답의 `data`. */
export interface DataRequestAcceptedData {
	schemaVersion: string;
	transactionId: string;
	product: string;
	status: DataRequestStatus;
	resultAvailable: boolean;
	charged: boolean;
	sources: DataRequestSource[];
	message: string;
	expiresAt: string;
	success: number;
	approvals?: number;
}

/** `get*()` (POST /rest/get_*) 응답의 `data`. `result`는 결과가 있을 때만 온다. */
export interface DataRequestResult<T> {
	schemaVersion: string;
	transactionId: string;
	product: string;
	status: DataRequestStatus;
	resultAvailable: boolean;
	charged: boolean;
	sources: DataRequestSource[];
	message: string;
	expiresAt?: string;
	success: number;
	progress?: { total: number; completed: number };
	checkedAt?: string;
	resultExpiresAt?: string;
	result?: T;
	errorCode?: DataRequestErrorCode;
}

export interface EmploymentHistoryEntry { 사업장: string; 취득일: string; 상실일: string; 자격구분: string; }
export interface VehicleRegisterDocInput extends DataRequestInput {
	carNumber: string;
	privacy?: string;
	scope?: string;
	ownerName?: string;
	ownerRrno?: string;
	admdstCd?: string;
}
export interface VehicleRegisterContent {
	추출상태: '추출됨' | '텍스트없음' | '추출실패';
	본문: string;
	차대번호?: string;
	자동차등록번호?: string;
	제원관리번호?: string;
	말소등록일?: string;
	차명?: string;
	차종?: string;
	원동기형식?: string;
	용도?: string;
	'연식(모델연도)'?: string;
	색상?: string;
}
/** 추천 타이어 규격. 등급이 확정되면 그 등급의 순정 규격, 아니면 같은 연식·엔진의 선택 규격 중 상위 사양(가장 큰 휠) 기준 추정값이다. Recommended tire size: the factory size of the confirmed trim, otherwise an estimate from the top specification among the sizes for the same year and engine. */
export interface TireRecommendation { 전륜: string; 후륜: string; 기준: string; }
/** 등급별 순정 타이어 규격. Factory tire size per trim. */
export interface TireGradeSize { 등급: string; 전륜: string; 후륜: string; }
/** 차량 제원. 값이 있는 항목만 오며 항목 이름은 한글이다. 타이어 관련 항목은 아래와 같다. Vehicle specifications (only filled keys, Korean names); tire-related keys are typed below. */
export type VehicleSpecResult = Record<string, unknown> & {
	추천타이어?: TireRecommendation;
	등급별타이어?: TireGradeSize[];
	타이어옵션?: string[];
	타이어기준?: string;
	타이어안내?: string;
	전륜타이어?: string;
	후륜타이어?: string;
};
export interface VehicleRegisterDocResult {
	문서내용?: VehicleRegisterContent;
	/** 등록원부의 차명·연식으로 찾은 차량 제원(배기량·연료·치수·타이어·휠 등). 항상 함께 오며 추가 단가가 없다. 해당 차종 제원이 없으면 빠진다. Vehicle specifications always returned with the register at no extra charge; omitted when the model is not found. */
	제원?: VehicleSpecResult;
	발급문서?: string;
	문서확인번호?: string;
	발급일자?: string;
	성명?: string;
	차량번호?: string;
	문서파일명?: string;
	문서해시?: string;
	문서크기?: number;
	조회결과?: string;
}
export interface EmploymentPremiumEntry {
	사업장: string; 고지년월: string; 보수월액: number;
	'건강보험 산정보험료': number; '건강보험 정산보험료': number; '건강보험 고지보험료': number; '건강보험 연말정산보험료': number;
	'장기요양 산정보험료': number; '장기요양 정산보험료': number; '장기요양 고지보험료': number; '장기요양 연말정산보험료': number;
	가입자부담금: number;
}
export interface EmploymentInfo {
	재직상태: 'EMPLOYED' | 'UNEMPLOYED' | 'UNKNOWN';
	현재사업장?: string;
	취득일?: string;
	이력: EmploymentHistoryEntry[];
	보험료연도: string[];
	보험료: EmploymentPremiumEntry[];
}
export interface EmploymentResultPayload { employment: EmploymentInfo; }

export interface PersonalIncomeAmount { 건수: number; 소득금액: number; 소득세: number; 지방소득세: number; 농어촌특별세: number; 세액합계: number; }
export interface PersonalIncomeYear {
	귀속연도: string;
	소득종류별: { 이자소득?: PersonalIncomeAmount; 배당소득?: PersonalIncomeAmount };
	합계: PersonalIncomeAmount;
}
export interface PersonalIncomeInfo { 조회연도: string[]; 연도별: PersonalIncomeYear[]; }
export interface PersonalIncomeResultPayload { personalIncome: PersonalIncomeInfo; }

export interface NpsJoinHistoryEntry {
	시작: string; 종료: string; 기준소득월액: number;
	납부개월: number; 납부금액: number; 미납개월: number; 미납금액: number;
	가입자구분: string; 사업장: string;
}
export interface NpsJoinHistoryInfo {
	조회기간: { 시작: string; 종료: string };
	합계: { 납부개월: number; 납부금액: number; 미납개월: number; 미납금액: number };
	가입내역: NpsJoinHistoryEntry[];
}
export interface NpsJoinHistoryResultPayload { npsJoinHistory: NpsJoinHistoryInfo; }

/** 국민연금 증명서 발급 결과의 공통 "발급" 절. PDF 를 요청했을 때만 온다. */
export interface NpsCertificateIssued {
	발급번호: string;
	발급용도: string;
	PDF: '발급됨' | '발급하지 못함';
	/** format 이 pdf·both 이고 발급됐을 때만 온다. */
	문서파일명?: string;
	/** PDF 원본의 base64. format 이 pdf·both 이고 발급됐을 때만 온다. */
	발급문서?: string;
	/** 발급하지 못했을 때의 오류 코드 */
	발급오류?: string;
}
/** 증명서별 조회값(개발가이드 응답 표 참고)과 선택적 발급 절. */
export type NpsCertificateInfo = Record<string, unknown> & { 발급?: NpsCertificateIssued };
export interface NpsJoinCertResultPayload { npsJoinCert: NpsCertificateInfo; }
export interface NpsCareerCertResultPayload { npsCareerCert: NpsCertificateInfo; }
export interface NpsLumpSumCertResultPayload { npsLumpSumCert: NpsCertificateInfo; }
export interface NpsRehabilitationCertResultPayload { npsRehabilitationCert: NpsCertificateInfo; }
export interface NpsPensionTaxCertResultPayload { npsPensionTaxCert: NpsCertificateInfo; }
export interface NpsPensionPaymentCertResultPayload { npsPensionPaymentCert: NpsCertificateInfo; }
export interface NpsMemberCertResultPayload { npsMemberCert: NpsCertificateInfo; }
export interface NpsPaidCertResultPayload { npsPaidCert: NpsCertificateInfo; }
export interface NpsContributionUnpaidCertResultPayload { npsContributionUnpaidCert: NpsCertificateInfo; }

export interface NpsDeductionCertYearEntry {
	발급연도: string; 사업장가입자고지금액: number; 지역가입자등납부금액: number;
	사업장가입자소급금액: number; 추납보험료납부금액: number; 실업크레딧납부금액: number; 총합계: number;
}
export interface NpsDeductionCertInfo {
	조회기간: { 시작: string; 끝: string };
	신청인: string;
	생년월일: string;
	연도별내역: NpsDeductionCertYearEntry[];
}
export interface NpsDeductionCertResultPayload { npsDeductionCert: NpsDeductionCertInfo; }

export interface NpsCareerHistoryEntry {
	사업장: string; 시작: string; 종료: string;
	기준소득월액: number; 납부개월: number; 미납개월: number; 납부금액: number;
}
export interface NpsCareerHistoryOtherEntry {
	시작: string; 종료: string; 가입자구분: string; 납부개월: number; 납부금액: number;
}
export interface NpsCareerHistoryInfo {
	조회기간: { 시작: string; 끝: string };
	합계: { 사업장수: number; 경력건수: number; 사업장납부개월: number; 사업장납부금액: number; 사업장외납부개월: number };
	경력: NpsCareerHistoryEntry[];
	사업장외가입: NpsCareerHistoryOtherEntry[];
}
export interface NpsCareerHistoryResultPayload { npsCareerHistory: NpsCareerHistoryInfo; }

export interface DrivingLicenseAcquisition {
	면허종류코드: string; 발급일자: string; 합격일자: string; 발급지역: string; 발급일련번호: string;
	학원명: string; 졸업일자: string; 공고시험장: string; 등록일자: string; 면허조건: string;
}
export interface DrivingLicenseInfo {
	이름?: string; 주소?: string; 면허번호?: string; 관할경찰서?: string; 국적?: string; 면허상태?: string;
	취소일자?: string; 적성검사일자?: string; 적성검사기관?: string; 적성검사유효기간?: string;
	적성검사시작?: string; 적성검사종료?: string; 정지기간?: string; 정지사유?: string;
	재교부일자?: string; 재교부사유?: string;
	subList?: unknown[];
	취득이력?: DrivingLicenseAcquisition[];
	조회결과?: string;
}
export interface DrivingLicenseResultPayload { drivingLicense: DrivingLicenseInfo; }

export interface HealthCheckupEntry { 검진연도: string; 검진종류: string; 검진일자: string; 검진기관: string; }
export interface HealthCheckupInfo { 이름: string; 건수: number; 검진내역: HealthCheckupEntry[]; }
export interface HealthCheckupResultPayload { healthCheckup: HealthCheckupInfo; }

export interface CashReceiptTotals { 건수: number; 사용금액: number; 소득공제건수: number; 소득공제금액: number; }
export interface CashReceiptEntry {
	거래일시: string; 가맹점: string; 금액: number; 승인번호: string;
	거래구분: string; 거래상태: string; 소득공제대상: boolean; 소득공제반영: boolean;
}
export interface CashReceiptYear { 귀속연도: string; 합계: CashReceiptTotals; 사용내역: CashReceiptEntry[]; }
export interface CashReceiptDeductionInfo { 조회연도: string[]; 전체합계: CashReceiptTotals; 연도별: CashReceiptYear[]; }
export interface CashReceiptDeductionResultPayload { cashReceiptDeduction: CashReceiptDeductionInfo; }

export interface TaxReturnEntry {
	신고일: string; 과세기간: string; 신고서: string; 신고구분: string; 신고상세: string;
	세목: string; 작성방법: string; 납부년월: string; 납부금액: number; 고지금액: number;
}
export interface TaxReturnHistoryInfo {
	조회기간: { 시작: string; 끝: string };
	합계: { 건수: number; 납부금액: number; 고지금액: number };
	신고내역: TaxReturnEntry[];
}
export interface TaxReturnHistoryResultPayload { taxReturnHistory: TaxReturnHistoryInfo; }

/** 주민등록표 등본·초본 발급 결과. `발급문서` 는 PDF 원본의 base64 다. */
export interface ResidentRegistrationInfo {
	문서확인번호: string;
	발급일자: string;
	성명: string;
	발급문서: string;
	문서파일명: string;
	문서해시?: string;
	문서크기?: number;
	조회결과?: string;
}
export interface ResidentRegistrationResultPayload { residentRegistration: ResidentRegistrationInfo; }
export interface ResidentRegistrationChoResultPayload { residentRegistrationCho: ResidentRegistrationInfo; }
/** 통합 조회는 고른 상품의 섹션만 담는다. 섹션 키는 상품 키의 camelCase 다. */
/** 소득 증빙서류 통합발급 결과. 증명마다 섹션이 따로 오며 일부만 발급되면 status 가 PARTIAL_SUCCESS 다. */
export type IncomeCertBundleResultPayload = Record<string, unknown> & {
	incomeAmountCert?: HometaxCertificateResultPayload;
	pensionCreditCert?: HometaxCertificateResultPayload;
};
/** 사업자 증빙서류 통합발급 결과. 성공 응답에 다음 조회에 쓸 `bind_id` 가 함께 올 수 있다. */
export type BusinessCertBundleResultPayload = Record<string, unknown> & {
	businessRegistrationCert?: HometaxCertificateResultPayload;
	vatTaxBaseCert?: HometaxCertificateResultPayload;
	financialStatementCert?: HometaxCertificateResultPayload;
};
export type Gov24BundleResultPayload = Record<string, unknown> & {
	vehicleRegisterDoc?: VehicleRegisterDocResult;
	residentRegistration?: ResidentRegistrationInfo;
	residentRegistrationCho?: ResidentRegistrationInfo;
};
/** 국민연금 통합 조회 결과. 세 조회가 섹션으로 함께 온다. */
export type NpsBundleResultPayload = Record<string, unknown> & {
	npsJoinHistory?: Record<string, unknown>;
	npsDeductionCert?: Record<string, unknown>;
	npsCareerHistory?: Record<string, unknown>;
};
/** 개인 국세 통합 조회 결과. 접수 때 고른 상품의 섹션만 온다. */
export type HometaxBundleResultPayload = Record<string, unknown>;
/** 사업자 국세 통합 조회 결과. 접수 때 고른 상품의 섹션만 온다. */
export type HometaxBizBundleResultPayload = Record<string, unknown>;

export interface YoutubeThumbnail { url: string; width: number; height: number; }
export interface YoutubeChapter { title: string; start_time: number | null; end_time: number | null; }
export interface YoutubeMetadata {
	video_id: string; url: string; title: string | null; description: string;
	channel: { id: string | null; name: string | null; url: string | null; handle: string | null; follower_count: number | null; is_verified: boolean };
	upload_date: string | null; duration: number | null; view_count: number | null; like_count: number | null; comment_count: number | null;
	categories: string[]; tags: string[]; language: string | null; live_status: string | null; availability: string | null;
	age_limit: number | null; chapters: YoutubeChapter[]; thumbnail: string | null; thumbnails: YoutubeThumbnail[];
	subtitle_languages: string[]; automatic_caption_count: number;
}
/** translated=true 인 자동 번역 자막은 유튜브 제한으로 받지 못할 수 있다. 수동 자막이나 원어 자동 자막을 권장한다. */
export interface YoutubeSubtitleTrack { lang: string; name: string | null; auto: boolean; formats: string[]; translated?: boolean; }
export interface YoutubeSubtitleList {
	video_id: string; title: string | null; original_language: string | null;
	subtitle_count: number; automatic_caption_count: number;
	subtitles: YoutubeSubtitleTrack[]; automatic_captions: YoutubeSubtitleTrack[];
}
export interface YoutubeSubtitleOptions { format?: 'vtt' | 'srt' | 'txt'; type?: 'any' | 'manual' | 'auto'; }
export interface YoutubeChannelRef { id: string | null; name: string | null; url: string | null; handle: string | null; }
export interface YoutubeListItem {
	type: 'video' | 'short' | 'channel' | 'playlist'; id: string; url: string; title: string | null; thumbnail: string | null;
	description?: string | null; duration?: number | null; view_count?: number | null; live_status?: string | null; published_at?: string | null;
	channel?: YoutubeChannelRef | null; handle?: string | null; follower_count?: number | null; is_verified?: boolean; video_count?: number | null;
}
export interface YoutubeSearchOptions {
	count?: number; sort?: 'relevance' | 'date' | 'views' | 'rating'; type?: 'any' | 'video' | 'channel' | 'playlist' | 'movie';
	uploadDate?: 'any' | 'hour' | 'today' | 'week' | 'month' | 'year'; duration?: 'any' | 'short' | 'medium' | 'long';
}
export interface YoutubeSearchResult { query: string; count: number; results: YoutubeListItem[]; }
export interface YoutubeChannelResult {
	channel: YoutubeChannelRef & { description: string; follower_count: number | null; is_verified: boolean; tags: string[]; thumbnail: string | null };
	tab: 'videos' | 'shorts' | 'streams' | 'playlists'; count: number; items: YoutubeListItem[];
}
export interface YoutubePlaylistResult {
	playlist_id: string; url: string; title: string | null; description: string; channel: YoutubeChannelRef | null;
	video_count: number | null; view_count: number | null; modified_date: string | null; count: number; videos: YoutubeListItem[];
}
export interface YoutubeHashtagResult { hashtag: string; count: number; videos: YoutubeListItem[]; }
export interface YoutubeComment {
	id: string; parent_id: string | null; text: string; author: string | null; author_channel_id: string | null; author_url: string | null; author_thumbnail: string | null;
	author_is_uploader: boolean; author_is_verified: boolean; like_count: number | null; is_pinned: boolean; is_hearted: boolean; published_at: string | null;
}
export interface YoutubeComments { video_id: string; title: string | null; sort: 'top' | 'new'; include_replies: boolean; count: number; comments: YoutubeComment[]; }
export interface YoutubeCommentsOptions { count?: number; sort?: 'top' | 'new'; replies?: boolean; }
/** @deprecated Retired APICK voice IDs. Query listGeminiTtsVoices or listOpenAiTtsVoices. */
export const TTS_VOICE_IDS: readonly [
	'v2_ann_m_30s_01', 'v2_ann_m_30s_02', 'v2_ann_m_30s_04', 'v2_ann_m_30s_05', 'v2_ann_f_30s_02', 'v2_ann_f_30s_03', 'v2_ann_f_30s_04', 'v2_ann_f_30s_05', 'v2_m_teen_01', 'v2_m_young_01', 'v2_m_mid_01', 'v2_m_senior_01', 'v2_f_young_01', 'v2_f_senior_01'
];
export type TtsVoiceId = string;
/** @deprecated Automatic fallback is no longer supported. */
export type TtsFallbackPolicy = 'never' | 'queue_full' | 'busy';
export interface TtsFallbackOptions { voice_id?: string; style?: string; }
/** @deprecated Retired APICK request shape. Use GeminiTtsInput or OpenAiTtsInput. */
export interface ApickTtsInput { voice_id: TtsVoiceId; text?: string; utterances?: Array<{text:string;emotion?:string;speed?:number;pause_after_ms?:number}>; normalize_text?:boolean; fallback_policy?:TtsFallbackPolicy; fallback_options?:TtsFallbackOptions; }
export interface TtsStyleOptions { style?:string; emotion?:'neutral'|'calm'|'cheerful'|'excited'|'sad'|'serious'|'friendly'|'empathetic'|'confident'|'gentle'|'whisper'|'narration'; tone?:'narration'|'news'|'audiobook'|'documentary'|'ad'|'conversation'|'announcement'|'tutorial'|'storytelling'; accent?:'standard'|'seoul'|'gyeongsang'|'jeolla'|'chungcheong'; pace?:number; pitch?:number; volume_gain_db?:number; }
export interface TtsSpeakerOptions extends TtsStyleOptions { voice_id?:string; }
export interface TtsUtterance extends TtsSpeakerOptions { text:string; speaker?:string; }
export interface GeminiTtsInput extends TtsStyleOptions { voice_id?:string; text?:string; utterances?:TtsUtterance[]; speakers?:Record<string,TtsSpeakerOptions>; multi_speaker?:boolean; normalize_text?:boolean; language_code?:'ko'|'ko-KR'; }
export interface OpenAiTtsInput extends GeminiTtsInput {}
export interface TtsOptions { voiceId?:TtsVoiceId; normalizeText?:boolean; idempotencyKey?:string; }
export interface GeminiTtsVoice { voice_id:string; name:string; gender:string|null; tone:string; age_band:string|null; age_years?:number|null; age_verified?:boolean; age_basis?:'catalog_description'|'reviewed'; age_source?:string; description?:string; language_code?:string|null; reviewed_at?:string; library:string; }
export interface TtsQuote { synthesis:number; normalization:number; estimated_total:number; maximum:number; synthesis_maximum:number; normalization_maximum:number; estimated_only:true; currency:'POINT'; fallback_price_may_change:boolean; }

export interface TtsJobData {
	job_id: string;
	status: 'waiting' | 'processing' | 'completed' | 'cancelled' | 'failed';
	voice_id?: string;
	synthesis?: {engine:'apick'|'gemini'|'openai';model:string;voice_id:string;fallback_reason:string|null;age_verified:boolean;notice:string|null};
	normalization?: {enabled:boolean;run_id:string|null;status:string;skill_id:string|null};
	billing?: {status:string;synthesis:number;skill:number;total:number;reserved:number;refunded:number;released:number;currency:'POINT'};
	expires_at?:string|null;
	character_count?: number;
	result_available?: boolean;
	subtitles_available?: boolean;
	resume_revision?: number;
	operation_revision?: number;
	quality?: TtsQualityData | null;
}

export interface TtsQualityData {
	job_id?: string;
	resume_revision?: number;
	phase?: string;
	accepted_utterances?: number;
	failed_utterances?: number;
	total_utterances?: number;
	utterances?: Array<{ id: string; status: string; attempt?: number; reasons?: string[];
		speech_rate?: { chars: number; duration_sec: number; cps: number; expected_sec: number; duration_ratio: number | null; status: string } }>;
	candidates?: Array<{ candidate_id: string; utterance_id: string; status: string; attempt: number; audio_available?: boolean }>;
}

/**
 * 서식 제공 상태. '서비스' 는 만들 수 있는 서식, '준비중' 은 실제로 통용되는 양식을 확인하는 중이라 아직 만들 수 없는 서식이다.
 * 준비중 서식으로 formDocument 를 부르면 ApickApiError(serviceCode 'FORM_PREPARING', 무과금)가 나고, formBundle 은 그 서식을 _index.txt 에 실패로 적는다.
 * Form availability: '서비스' (in service) can be generated; '준비중' (preparing) cannot be generated yet; formDocument rejects it with serviceCode 'FORM_PREPARING' at no charge.
 */
export type FormStatus = '서비스' | '준비중';

/** formList 의 서식 1건 / One form in formList */
export interface FormListItem {
	readonly key: string;
	readonly title: string;
	readonly category: string;
	readonly group?: string;
	readonly agency?: string;
	readonly basis?: string;
	readonly purpose: string;
	readonly is_new: boolean;
	/** 제공 상태 / availability status */
	readonly status: FormStatus;
	/** false 면 준비중 — 문서를 만들 수 없다 / false while preparing */
	readonly available: boolean;
	readonly field_count: number;
	readonly required_count: number;
}

/** formList 결과(data.result) / formList result */
export interface FormListResult {
	readonly ok: boolean;
	readonly count: number;
	readonly categories: readonly string[];
	readonly forms: readonly FormListItem[];
}

/** formFields 의 입력 항목 1건 / One input field in formFields */
export interface FormFieldDefinition {
	readonly key: string;
	readonly label: string;
	readonly type: string;
	readonly required: boolean;
	readonly hint?: string;
	readonly example?: string;
	readonly options?: readonly string[] | null;
	readonly aliases?: readonly string[];
}

/** formFields 결과(data.result) / formFields result */
export interface FormFieldsResult {
	readonly ok: boolean;
	readonly key: string;
	readonly title: string;
	readonly purpose: string;
	readonly basis?: string;
	readonly agency?: string;
	readonly status: FormStatus;
	readonly available: boolean;
	readonly fields: readonly FormFieldDefinition[];
	readonly formats?: readonly string[];
}

export class ApickApiError extends Error {
	readonly status: number;
	readonly code: string;
	readonly serviceCode?: string;
	/** Skills 오류의 부가 정보. 예: INVALID_INPUT 의 `errors` 목록 */
	readonly details?: Record<string, unknown>;
	/** 등기 열람·발급: 접수된 작업 번호. 대기 시간 초과·실패 때 담긴다. */
	readonly jobId?: string;
	/** 등기 발급 실패: 이번 결과 조회에서 환급한 포인트(0이면 환급 없음 — 이미 환급했거나 24시간이 지났거나 결제가 나간 경우) */
	readonly refunded?: number;
	/** 등기 발급 실패: 접수 후 환급을 받을 수 있는 시간(시간 단위, 24) */
	readonly refundWindowHours?: number;
	/** 등기 점검(serviceCode REGISTRY_MAINTENANCE): 점검 시간. window 예: '11월 19일(목) 21:00 ~ 11월 20일(금) 06:00', startAt·endAt 은 ISO 시각 */
	readonly maintenance?: { readonly window: string; readonly startAt: string | null; readonly endAt: string | null };
	/** 과다등기(serviceCode REGISTRY_OVERLOADED): false 로 보내 항목을 뺄 수 있는 옵션의 API 이름. 예: ['include_cancelled', 'include_branches', 'include_managers'] */
	readonly retryOptions?: readonly string[];
	/** 등기 발급 실패의 환급 여부. 예: 'refunded', 'not_refundable_after_payment' */
	readonly refundPolicy?: string;
	/** 다시 시도하기까지 기다릴 초(Retry-After). 등기 점검이면 점검 종료까지 남은 초 */
	readonly retryAfter?: number;
	toJSON(): {
		name: string;
		message: string;
		status: number;
		code: string;
		serviceCode?: string;
		jobId?: string;
		refunded?: number;
		maintenance?: { window: string; startAt: string | null; endAt: string | null };
		retryOptions?: readonly string[];
		refundPolicy?: string;
		retryAfter?: number;
	};
}

export class ApickBinaryResult {
	readonly bytes: Uint8Array;
	readonly contentType: string;
	readonly filename: string;
	readonly meta: ApickMeta;
	/** 등기 PDF 발급 응답의 X-Apick-Job-Id. 다른 바이너리 결과에는 없습니다. */
	readonly jobId?: string;
	readonly size: number;
	toArrayBuffer(): ArrayBuffer;
	toBlob(): Blob;
	save(filePath: string): Promise<string>;
}

export const DEFAULT_BASE_URL: 'https://apick.app';
export const SERVICES: Readonly<Record<string, Readonly<{
	endpoint: string;
	output: 'json' | 'binary';
}>>>;

/** Brand, model name, model year and trim — all optional. With no `model` the call returns the brand/model list and is free. */
export interface VehicleModelInfoOptions {
	maker?: string;
	/** 차명과 등급·연식·좌석을 함께 입력할 수 있습니다. Free text, e.g. PANAMERA GTS 19년. */
	model?: string;
	/** 2자리 또는 4자리 연식. Two or four digits; must agree with the year in model. */
	modelYear?: string;
	trim?: string;
}

/** Vehicle catalog filters — all optional. Leave everything empty to page through every vehicle. */
export interface VehicleCatalogOptions {
	/** 제조사(브랜드). Brand, e.g. 현대, Tesla. */
	maker?: string;
	/** 차명. Model name; if no exact match, models containing this text are returned with a notice. */
	model?: string;
	/** 연식(2026·26·26년식). Model year. */
	modelYear?: string;
	/** 등급. Trim. */
	trim?: string;
	/** true 이면 타이어 규격이 있는 차량만. Only vehicles with tire sizes. */
	tireOnly?: boolean;
	/** 1~10,000, 기본 1,000. Default 1,000, max 10,000. */
	limit?: number;
	/** 응답의 다음오프셋을 넣어 이어 조회. Pass the previous response's 다음오프셋. */
	offset?: number;
	/** 제원관리번호. 넣으면 그 한 건만 data.차량 으로 돌려준다(다른 조건 무시). Spec ID from a list row; returns only that vehicle in data.차량. */
	specId?: number;
}

export interface VehicleCatalogItem {
	/** 제원관리번호. specId 로 다시 넣으면 이 한 건만 조회한다. */
	제원관리번호: number;
	제조사: string;
	차명: string;
	연식: number | null;
	등급: string | null;
	항목수: number;
	타이어있음: boolean;
	전륜타이어?: string;
	후륜타이어?: string;
	휠크기?: string;
}

export interface VehicleCatalogData {
	차량목록: VehicleCatalogItem[];
	총건수: number;
	다음오프셋?: number;
	안내?: string;
}

/** specId(제원관리번호) 조회 결과. 없는 번호면 차량이 빠지고 안내가 온다. Result of a specId lookup. */
export interface VehicleCatalogSpecData {
	차량?: VehicleCatalogItem;
	안내?: string;
}

/** Firecrawl actions: 페이지를 연 뒤 차례로 실행한다. */
export type WebAction =
	| { type: 'wait'; milliseconds?: number; selector?: string; timeout?: number }
	| { type: 'click'; selector: string }
	| { type: 'write'; text: string; selector?: string }
	| { type: 'press'; key: string }
	| { type: 'scroll'; direction?: 'up' | 'down'; amount?: number };

/** 웹 데이터 공통 옵션. 모든 응답은 `data`(결과)와 `api`(과금·성공 여부)로 나뉜다. */
export interface WebCommonOptions {
	formats?: string[];
	format?: 'markdown' | 'text' | 'html';
	onlyMainContent?: boolean;
	maxChars?: number;
	maxAgeMs?: number;
	includeTags?: string[];
	excludeTags?: string[];
	javascript?: boolean;
	waitMs?: number;
	waitFor?: number | string;
	actions?: WebAction[];
	mobile?: boolean;
	removeBase64Images?: boolean;
	jsonOptions?: { prompt?: string; schema?: Record<string, unknown> };
	storeInCache?: boolean;
	limit?: number;
	search?: string;
	maxLinks?: number;
	sameOrigin?: boolean;
	timeoutMs?: number;
	previousText?: string;
	previousUrl?: string;
	currentText?: string;
	previousPrice?: number;
	selector?: string;
	prompt?: string;
	maxDepth?: number;
	includePaths?: string[];
	excludePaths?: string[];
	ignoreQueryParameters?: boolean;
	allowExternalLinks?: boolean;
	delay?: number;
	enableWebSearch?: boolean;
	/** 광고 네트워크 영역을 지운다(기본 true). */
	blockAds?: boolean;
	/** 같은 사이트 iframe 본문을 펼쳐 붙인다. */
	withIframe?: boolean;
	/** 지울 CSS 선택자(쉼표 문자열 또는 배열). */
	removeSelector?: string | string[];
	/** 대상 사이트로 넘길 헤더(cookie·user-agent·accept-language·referer 만). */
	headers?: Record<string, string>;
	/** webSearch: 결과 페이지 본문도 함께 받는다(1건당 추가 차감). */
	withContent?: boolean;
	/** webSearch: 본문을 읽을 결과 수(1~10). */
	scrapeLimit?: number;
	/** webLlmstxt·webResearch: 읽을 페이지 수. */
	maxUrls?: number;
	/** webLlmstxt: llms-full.txt 도 받는다. */
	showFullText?: boolean;
	/** webResearch: 종합 답변 작성 지시. */
	analysisPrompt?: string;
}
/** url 또는 html 중 하나가 필요하다. */
export interface WebScrapeOptions extends WebCommonOptions { url?: string; html?: string }
export interface WebExtractOptions extends WebCommonOptions {
	url?: string;
	urls?: string[];
	schema?: Record<string, unknown>;
	prompt?: string;
}
export interface WebDiffOptions extends WebCommonOptions { url: string }
export interface WebSearchOptions extends WebCommonOptions { query: string; sources?: Array<'naver' | 'daum' | 'google'> }
export interface WebCrawlOptions extends WebCommonOptions { url: string }
export interface WebBatchScrapeOptions extends WebCommonOptions { urls: string[] }
export interface FirecrawlSearchOptions extends WebCommonOptions { query: string }
export interface FirecrawlExtractOptions extends WebCommonOptions {
	url?: string;
	urls?: string[];
	schema?: Record<string, unknown>;
	prompt?: string;
}

export type ApickFileInput = string | Blob | ArrayBuffer | ArrayBufferView;

export class ApickClient {
	/** 1원 인증 필수 입력: account_num */
	transfer1won(input: Record<string, unknown>): Promise<ApickResult>;
	/** 계좌 예금주 실명 조회 필수 입력: account_num */
	accountRealname(input: Record<string, unknown>): Promise<ApickResult>;
	/** 은행코드 조회 */
	bankCode(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 대출금리 조회 */
	loanInterestRate(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 국제금리 조회 */
	intlInterestRate(input?: Record<string, unknown>): Promise<ApickResult>;
	/** [Text] 주민등록증 진위 확인 필수 입력: name, rrn1, rrn2, date */
	identiCard1(input: Record<string, unknown>): Promise<ApickResult>;
	/** [Text] 운전면허증 진위 확인 필수 입력: birth_y, birth_m, birth_d, name, licen_no0, licen_no1, licen_no2, licen_no3 */
	identiCard2(input: Record<string, unknown>): Promise<ApickResult>;
	/** [Text] 여권 진위 확인 필수 입력: name, pass_num, made_date, exp_date, birth_date */
	identiCard3(input: Record<string, unknown>): Promise<ApickResult>;
	/** [Text] 주민등록등본 진위 확인 필수 입력: doc_num1, doc_num2, doc_num3, doc_num4, type */
	identiCard4(input: Record<string, unknown>): Promise<ApickResult>;
	/** [Text] 외국인등록증 진위 확인 필수 입력: rrn, made_date */
	identiCard5(input: Record<string, unknown>): Promise<ApickResult>;
	/** [Image/PDF] 주민등록증 진위 확인 파일 입력: image */
	identiCardImage1(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** [Image/PDF] 운전면허증 진위 확인 파일 입력: image */
	identiCardImage2(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** [Image/PDF] 여권 진위 확인 파일 입력: image */
	identiCardImage3(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** [Image/PDF] 주민등록등본 진위 확인 파일 입력: image */
	identiCardImage4(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** [Image/PDF] 외국인등록증 진위 확인 파일 입력: image */
	identiCardImage5(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 성명/주민등록번호 실명확인 필수 입력: name, rrn1, rrn2 */
	nameRrnAuth(input: Record<string, unknown>): Promise<ApickResult>;
	/** 결제카드 판독(OCR) 파일 입력: image */
	paymentCardOcr(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 주민등록증 텍스트 추출(OCR) 파일 입력: image */
	ocrIdenti1(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 운전면허증 텍스트 추출(OCR) 파일 입력: image */
	ocrIdenti2(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 여권 텍스트 추출(OCR) 파일 입력: image */
	ocrIdenti3(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 주민등록등본 텍스트 추출(OCR) 파일 입력: image */
	ocrIdenti4(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 외국인등록증 텍스트 추출(OCR) 파일 입력: image */
	ocrIdenti5(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 부동산 실거래가 조회 필수 입력: addr1, addr2, type, year */
	landRtPrice(input: Record<string, unknown>): Promise<ApickResult>;
	/** 개인통관고유부호 인증 요청 필수 입력: name, birthday, phone, provider */
	requestPccc(input: Record<string, unknown>): Promise<ApickResult<{ tx_id: string; status: string; message?: string; [key: string]: unknown }>>;
	getPccc(txId: string): Promise<ApickResult<Record<string, unknown>>>;
	/** 차량 침수차 여부 조회 필수 입력: type, value */
	getCarFlooding(input: Record<string, unknown>): Promise<ApickResult>;
	/** 차량 폐차사고처리 여부 조회 필수 입력: type, value */
	getCarScrap(input: Record<string, unknown>): Promise<ApickResult>;
	/** 차량 적용부품 조회 필수 입력: model */
	vehicleParts(input: Record<string, unknown>): Promise<ApickResult>;
	/** 부품 품번 조회 필수 입력: partNo */
	vehiclePart(input: Record<string, unknown>): Promise<ApickResult>;
	/** 차량 부품 적용성 확인 필수 입력: partNo, model */
	vehiclePartFit(input: Record<string, unknown>): Promise<ApickResult>;
	/** 이메일 위험도 일괄 검사 필수 입력: emails */
	emailRiskBatch(input: Record<string, unknown>): Promise<ApickResult>;
	/** 스팸/광고/범죄 전화번호 조회 필수 입력: number */
	checkSpamNumber(input: Record<string, unknown>): Promise<ApickResult>;
	/** 계정 정보 조회 */
	info(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 부정당제재 업체 조회 필수 입력: bizno */
	debarredCompany(input: Record<string, unknown>): Promise<ApickResult>;
	/** 토지 종합 분석 */
	landInfo(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 국세 증명서 원본 확인 필수 입력: cert_no, txpr_no */
	taxCertVerify(input: Record<string, unknown>): Promise<ApickResult>;
	/** 전자세금계산서 발급사실 확인 필수 입력: splr_no, dmnr_no, etan, wrt_dt, sum_amt */
	taxInvoiceThirdPartyCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상가·오피스텔 기준시가 */
	stdPriceCommercial(input?: Record<string, unknown>): Promise<ApickResult>;
	/**
	 * 건축물 시가표준액 조회. address 또는 pnu(19자리) 중 하나 필수.
	 * dong 은 `101동`·`A동`·`7층`, ho 는 `1401`·`B-87호`·`지하101호` 처럼 건물에 적힌 표기로도 보낼 수 있습니다.
	 * 금액의 상태는 `data.value_status` 로 확인합니다: confirmed(고시된 금액) · calculated(빠진 줄을 계산) · provisional(고시 전 금액) · partial(섞임) · unchecked · yearly_list(지난 연도).
	 * 금액은 `data.items[]` 에 나눠 담깁니다: std_value(실제로 쓸 금액) · original_std_value(원래 금액, 종류는 original_type) · calculated_std_value(계산된 금액, 계산하지 않은 줄은 null) · listed_value(고시 전 금액, 참고용).
	 * 고시된 금액에는 가감산율이 이미 들어 있으므로 층별 감산율을 다시 적용하지 않습니다.
	 * page_size 는 1~5000(기본 200)이며 합계는 늘 전체 기준입니다.
	 */
	buildingStdValue(input: { address?: string; pnu?: string; dong?: string; ho?: string; year?: number | string; land_area?: number; page?: number; page_size?: number }): Promise<ApickResult>;
	/** 주택 시가인정액 조회. base_date(YYYY-MM-DD)와 address 또는 pnu 필수 */
	houseMarketValue(input: { base_date: string; address?: string; pnu?: string; dong?: string; ho?: string; area_within_5pct?: string; price_within_5pct?: string; outside_period?: string }): Promise<ApickResult>;
	propertyTradeCases(input: { property_type: 'apartment' | 'rowhouse' | 'detached' | 'officetel' | 'presale' | 'commercial' | 'land' | 'factory'; address?: string; pnu?: string; base_date?: string; period_months?: number | string; area_sqm?: number | string; limit?: number | string }): Promise<ApickResult>;
	/** 입지 종합 점수 */
	geoSiteScore(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 주소록 중복·권역 정비 필수 입력: addresses */
	geoAddressCleanup(input: Record<string, unknown>): Promise<ApickResult>;
	/** 건축물대장 등본 발급 접수 필수 입력: address, ledgerSe */
	requestBuildingRegister(input: Record<string, unknown>): Promise<ApickResult<DataRequestAcceptedData>>;
	getBuildingRegister(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 현금영수증 발급 인증 요청 */
	requestCashReceiptIssue(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getCashReceiptIssue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 현금영수증 취소 인증 요청 */
	requestCashReceiptCancel(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getCashReceiptCancel(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 현금영수증 정정 인증 요청 */
	requestCashReceiptAmend(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getCashReceiptAmend(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 현금영수증 발급내역 조회 인증 요청 */
	requestCashReceiptList(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getCashReceiptList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 일용·간이·용역 소득내역 인증 요청 */
	requestIncomeByPayer(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIncomeByPayer(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 소득자료 확인 인증 요청 */
	requestIncomeDataCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIncomeDataCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 국세 납부·환급·체납조회 인증 요청 */
	requestTaxPaymentHistory(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTaxPaymentHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhBizTransferLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizTransferLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestBccardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBccardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhancardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanacardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestLottecardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestLottecardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestLottecardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestSamsungcardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getSamsungcardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestSamsungcardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getSamsungcardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestSamsungcardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getSamsungcardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooricardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooricardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooricardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhcardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhcardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhcardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestHyundaicardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getHyundaicardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestHyundaicardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getHyundaicardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	requestHyundaicardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** @deprecated 2026-12-27부터 제공하지 않는 상품입니다. Not available since 2026-12-27. */
	getHyundaicardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhBizAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizCardDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizCardDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestKbcardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getKbcardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 이용대금명세서조회 인증 요청 */
	requestHanacardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 결제예정내역조회 인증 요청 */
	requestHanacardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 연체현황조회 인증 요청 */
	requestHanacardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 월별사용액조회 인증 요청 */
	requestHanacardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 매입전표조회 인증 요청 */
	requestHanacardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 이용대금명세서조회 인증 요청 */
	requestShinhancardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 결제예정내역조회 인증 요청 */
	requestShinhancardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 연체현황조회 인증 요청 */
	requestShinhancardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 월별사용액조회 인증 요청 */
	requestShinhancardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 매입전표조회 인증 요청 */
	requestShinhancardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 이용대금명세서조회 인증 요청 */
	requestLottecardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 결제예정내역조회 인증 요청 */
	requestLottecardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 연체현황조회 인증 요청 */
	requestLottecardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 월별사용액조회 인증 요청 */
	requestLottecardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 매입전표조회 인증 요청 */
	requestLottecardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 이용대금명세서조회 인증 요청 */
	requestWooricardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 결제예정내역조회 인증 요청 */
	requestWooricardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 연체현황조회 인증 요청 */
	requestWooricardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 월별사용액조회 인증 요청 */
	requestWooricardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 매입전표조회 인증 요청 */
	requestWooricardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 이용대금명세서조회 인증 요청 */
	requestNhcardBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 결제예정내역조회 인증 요청 */
	requestNhcardBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 연체현황조회 인증 요청 */
	requestNhcardBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 월별사용액조회 인증 요청 */
	requestNhcardBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 매입전표조회 인증 요청 */
	requestNhcardBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 하나카드 법인카드 이용내역상세조회 인증 요청 */
	requestHanacardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 이용내역상세조회 인증 요청 */
	requestShinhancardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 롯데카드 법인카드 이용내역상세조회 인증 요청 */
	requestLottecardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLottecardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리카드 법인카드 이용내역상세조회 인증 요청 */
	requestWooricardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooricardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협카드 법인카드 이용내역상세조회 인증 요청 */
	requestNhcardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhcardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** BC카드 법인카드 이용내역상세조회 인증 요청 */
	requestBccardBizTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBccardBizTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지방세 내역조회 인증 요청 */
	requestWetaxHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWetaxHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협은행 기업 계좌상세 조회 인증 요청 */
	requestNhBizAccountDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizAccountDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협은행 기업 통장사본 조회 인증 요청 */
	requestNhBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리은행 기업 통장사본 조회 인증 요청 */
	requestWooriBizPassbookCopy(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizPassbookCopy(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협은행 기업 외화계좌 조회 인증 요청 */
	requestNhBizForeignAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizForeignAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협은행 기업 대출계좌 조회 인증 요청 */
	requestNhBizLoanAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizLoanAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리은행 기업 외화계좌 조회 인증 요청 */
	requestWooriBizForeignAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizForeignAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리은행 기업 대출계좌 조회 인증 요청 */
	requestWooriBizLoanAccountList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizLoanAccountList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** NH농협은행 기업 계좌·거래내역 통합조회 인증 요청 */
	requestNhBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 우리은행 기업 계좌·거래내역 통합조회 인증 요청 */
	requestWooriBizBankBundle(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizBankBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** BC카드 법인카드 목록조회 인증 요청 */
	requestBccardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBccardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** BC카드 법인카드 이용내역조회 인증 요청 */
	requestBccardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBccardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 목록조회 인증 요청 */
	requestShinhancardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 신한카드 법인카드 이용내역조회 인증 요청 */
	requestShinhancardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhancardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 법인 대출·정책자금 패키지 인증 요청 */
	requestPkgCorporateLoanCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgCorporateLoanCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 휴대폰 판매 고객확인 패키지 인증 요청 */
	requestPkgPhoneSaleCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgPhoneSaleCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 중고폰 매입·거래 검증 패키지 인증 요청 */
	requestPkgPhoneRecycleCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgPhoneRecycleCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 렌탈 고객 확인 패키지 인증 요청 */
	requestPkgRentalCustomerCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgRentalCustomerCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 렌탈 설치지·계약지 확인 패키지 인증 요청 */
	requestPkgRentalInstallCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgRentalInstallCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 온라인 판매업자 온보딩 패키지 인증 요청 */
	requestPkgSellerOnboardingCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgSellerOnboardingCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 렌탈 법인·사업자 계약 검증 패키지 인증 요청 */
	requestPkgRentalBizCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPkgRentalBizCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 법원 사건 조회(일반내용·기일·제출서류·송달·진행내역). 사건이 없으면 과금되지 않습니다. */
	scourtCase(input: { court: string; case_no: string; party_name: string }, options?: ApickCallOptions): Promise<ApickResult>;
	requestHanaBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanaBizCardTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanaBizCardTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanacardBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestHanacardBizTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHanacardBizTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestShinhanBizCardTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getShinhanBizCardTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestWooriBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getWooriBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizCardList(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizCardList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizCardLimit(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizCardLimit(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizCardTransactionHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizCardTransactionHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizCardTransactionDetail(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizCardTransactionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizMonthlyUsage(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizMonthlyUsage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizNextPayment(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizNextPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizStatement(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizOverdue(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizOverdue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizSlipHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizSlipHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestIbkBizTransitHistory(input: BankLookupRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIbkBizTransitHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지방세 납부·환급조회 인증 요청 */
	requestLocalTaxPayment(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLocalTaxPayment(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 기납 과태료·범칙금 조회 인증 요청 */
	requestPolicePenalty(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPolicePenalty(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주택담보대출 조회 인증 요청 */
	requestMortgageLoan(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getMortgageLoan(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주택자금대출 보증료 미환급금 조회 인증 요청 */
	requestHousingRefundBalance(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHousingRefundBalance(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주택연금 보증잔액 조회 인증 요청 */
	requestHousingPensionBalance(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHousingPensionBalance(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주택금융 대출진행단계 조회 인증 요청 */
	requestHousingLoanStage(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHousingLoanStage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 모기지론 신청결과 조회 인증 요청 */
	requestMortgageApplication(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getMortgageApplication(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주정차 과태료 납부 대상 확인 인증 요청 */
	requestParkingFineTarget(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getParkingFineTarget(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 자격 확인서 진위확인 인증 요청 */
	requestConfirmVerify(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getConfirmVerify(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전기요금 납부내역 조회 인증 요청 */
	requestPowerBill(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPowerBill(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 병적증명서 발급 인증 요청 */
	requestMilitaryServiceCert(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getMilitaryServiceCert(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 운전경력증명서 발급 인증 요청 */
	requestDriverCareerCert(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getDriverCareerCert(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지방세 납세증명서 발급 인증 요청 */
	requestLocalTaxClearanceCert(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLocalTaxClearanceCert(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 건축물대장 초본 발급 접수 필수 입력: address, ledgerSe */
	requestBuildingRegisterCho(input: Record<string, unknown>): Promise<ApickResult<DataRequestAcceptedData>>;
	getBuildingRegisterCho(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 토지(임야)대장 등본 발급 접수 필수 입력: address */
	requestLandRegister(input: Record<string, unknown>): Promise<ApickResult<DataRequestAcceptedData>>;
	getLandRegister(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지적도 등본 발급 접수. address 또는 pnu(19자리) 중 하나 필수 */
	requestCadastralMap(input: { address?: string; pnu?: string; bungi?: string; san?: '0' | '1'; ledger?: '토지' | '임야'; scale?: string; zipcode?: string; admdstCd?: string; lctnCd?: string }): Promise<ApickResult<DataRequestAcceptedData>>;
	getCadastralMap(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 임야도 등본 발급 접수. address 또는 pnu(19자리) 중 하나 필수 */
	requestForestMap(input: { address?: string; pnu?: string; bungi?: string; san?: '0' | '1'; ledger?: '토지' | '임야'; scale?: string; zipcode?: string; admdstCd?: string; lctnCd?: string }): Promise<ApickResult<DataRequestAcceptedData>>;
	getForestMap(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 국세 신고서 원본 PDF 인증 요청 */
	requestTaxReturnPdf(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTaxReturnPdf(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 사업자 매출조회 인증 요청 */
	requestBusinessSales(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBusinessSales(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 사업자 매입조회 인증 요청 */
	requestBusinessPurchase(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBusinessPurchase(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 매출내역 조회 인증 요청 */
	requestEtaxSalesList(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxSalesList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 매입내역 조회 인증 요청 */
	requestEtaxPurchaseList(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxPurchaseList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 매출 합계표 조회 인증 요청 */
	requestEtaxSalesSummary(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxSalesSummary(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 매입 합계표 조회 인증 요청 */
	requestEtaxPurchaseSummary(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxPurchaseSummary(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 매입·매출 통계 조회 인증 요청 */
	requestEtaxStats(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxStats(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 거래처 목록 조회 인증 요청 */
	requestEtaxClientList(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxClientList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 내품목 목록 조회 인증 요청 */
	requestEtaxItemList(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxItemList(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 발급 인증 요청 */
	requestEtaxIssue(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxIssue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 수정세금계산서 발급 인증 요청 */
	requestEtaxAmend(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxAmend(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전자세금계산서 전송 상태 조회 인증 요청 */
	requestEtaxStatus(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEtaxStatus(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 통합이력조회 인증 요청 */
	requestVehicleHistory(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 소득 통합조회 인증 요청 */
	requestIncomeBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIncomeBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 국세 신고·납부 통합조회 인증 요청 */
	requestTaxBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTaxBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 주택금융 통합조회 인증 요청 */
	requestHousingBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHousingBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 운전·차량 행정 통합조회 인증 요청 */
	requestLicenseBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLicenseBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 부동산종합보고서 접수 필수 입력: bjd_code, bonbun */
	krasReportJobsCreate(input: Record<string, unknown>): Promise<ApickResult>;
	/** 부동산종합보고서 결과 조회 필수 입력: job_id */
	krasReportJobsStatus(input: Record<string, unknown>): Promise<ApickResult>;
	/** 부동산종합보고서 PDF 다운로드 필수 입력: job_id */
	krasReportJobsPdf(input: Record<string, unknown>): Promise<ApickBinaryResult>;
	/** 등기 변동 모니터링 등록 필수 입력: target_type. 부동산은 lot_no(고유번호 14자리)·owner_name·login_id·login_pw(본인의 등기소 회원 계정)도 필수 */
	irosMonitorRegister(input: Record<string, unknown>): Promise<ApickResult>;
	/** 등기 변동 모니터링 상태 필수 입력: target_id */
	irosMonitorStatus(input: Record<string, unknown>): Promise<ApickResult>;
	/** 등기 변동 감지 대상 목록 */
	irosMonitorChanged(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 등기 변동 모니터링 목록 */
	irosMonitorList(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 사업자 통합 검색 */
	bizSearch(input?: Record<string, unknown>): Promise<ApickResult>;
	/** IP로 도메인 조회 필수 입력: ip */
	reverseIp(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 변경 이력 조회 필수 입력: domain */
	ipHistory(input: Record<string, unknown>): Promise<ApickResult>;
	/** URL HTML 추출 필수 입력: url */
	urlHtml(input: Record<string, unknown>): Promise<ApickResult>;
	/** URL 유사도 비교 필수 입력: url1, url2 */
	urlSimilarity(input: Record<string, unknown>): Promise<ApickResult>;
	/** 구글 렌즈 검색(이미지로 검색) 파일 입력: image */
	googleLensSearch(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	crawlYoutube(input: Record<string, unknown>): Promise<ApickResult>;
	/** URL을 Markdown·JSON으로 변환 필수 입력: url */
	urlToMarkdown(input: Record<string, unknown>): Promise<ApickResult>;
	/** 웹페이지 캡처+텍스트 좌표 필수 입력: url */
	webCaptureExtract(input: Record<string, unknown>): Promise<ApickResult>;
	/** 오디오 텍스트 변환(STT) 파일 입력: audio */
	stt(input: Record<string, unknown> & { audio?: ApickFileInput }): Promise<ApickResult>;
	/** 음성 변조 필수 입력: type 파일 입력: media */
	voiceChange(input: Record<string, unknown> & { media?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 얼굴 모자이크 처리 파일 입력: image */
	faceBlur(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** PDF 파일 DOCX 변환 파일 입력: pdf */
	pdfToDocx(input: Record<string, unknown> & { pdf?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** PDF 파일 이미지 변환 파일 입력: pdf */
	pdfToImage(input: Record<string, unknown> & { pdf?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** PDF 파일 합치기 파일 입력: pdf1, pdf2 */
	pdfMerge(input: Record<string, unknown> & { pdf1?: ApickFileInput; pdf2?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 문서를 PDF 파일로 변환(DOCX·DOC·XLSX·PPTX·HWP 등) 파일 입력: docx */
	docxToPdf(input: Record<string, unknown> & { docx?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 파일 형식 변환 필수 입력: file, to(바꿀 확장자). 내용만 보낼 때는 filename 도 넣는다. 결과가 여러 개면 ZIP */
	fileConvert(input: { file: ApickFileInput; to: string; filename?: string }): Promise<ApickBinaryResult>;
	/** 한글(HWP·HWPX) 파일을 PDF로 변환 필수 입력: file */
	hwpToPdf(input: { file: ApickFileInput; filename?: string }): Promise<ApickBinaryResult>;
	/** 문서 파일을 Markdown으로 변환 필수 입력: file */
	fileToMarkdown(input: { file: ApickFileInput; filename?: string }): Promise<ApickResult>;
	/** 파일 형식 변환이 지원하는 형식 목록(무료) */
	fileConvertFormats(): Promise<ApickResult>;
	/** base64 이미지 변환 필수 입력: base64 */
	base64ToImage(input: Record<string, unknown>): Promise<ApickBinaryResult>;
	/** 비가시성 워터마크 삽입 필수 입력: code 파일 입력: image */
	setWatermark(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 비가시성 워터마크 조회 파일 입력: image */
	getWatermark(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** PDF 워터마크 삽입 필수 입력: wm 파일 입력: pdf */
	drawWatermarkPdf(input: Record<string, unknown> & { pdf?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** Image 워터마크 삽입 필수 입력: wm 파일 입력: image */
	drawWatermarkImage(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 이미지 워터마크 제거. 편집 권한이 있는 파일만, 확인했으면 rights_confirmed 를 '1' 로 보낸다 */
	removeWatermarkImage(input: { image: ApickFileInput; rights_confirmed: '1'; mode?: 'region' | 'box' | 'mask' | 'logo' | 'document'; regions?: string; sensitivity?: number; logo?: ApickFileInput; mask?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** PDF 배경 글자·도장 워터마크 제거. 편집 권한이 있는 파일만 */
	removeWatermarkPdf(input: { pdf: ApickFileInput; rights_confirmed: '1'; text?: string; scan?: '0' | '1' }): Promise<ApickBinaryResult>;
	/** 동영상의 고정 워터마크 제거(2분, 1920×1080 이하). 편집 권한이 있는 파일만 */
	removeWatermarkVideo(input: { video: ApickFileInput; rights_confirmed: '1'; regions: string; mode?: 'region' | 'box' }): Promise<ApickBinaryResult>;
	/** 선정적인 컨텐츠(NSFW) 탐지 파일 입력: image */
	nsfwDetection(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** 이미지 유사도 비교 파일 입력: image, compare_image1 */
	imageSimilarity(input: Record<string, unknown> & { image?: ApickFileInput; compare_image1?: ApickFileInput }): Promise<ApickResult>;
	/** 동영상 MP3 추출 파일 입력: video */
	videoToMp3(input: Record<string, unknown> & { video?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 동영상 미리보기 이미지 추출 파일 입력: video */
	extractVideoThumbnail(input: Record<string, unknown> & { video?: ApickFileInput }): Promise<ApickBinaryResult>;
	/** 워드클라우드 생성 필수 입력: text */
	wordCloud(input: Record<string, unknown>): Promise<ApickBinaryResult>;
	/** 이미지 얼굴 인식 파일 입력: image */
	faceDetection(input: Record<string, unknown> & { image?: ApickFileInput }): Promise<ApickResult>;
	/** eKYC 본인확인 필수 입력: session 파일 입력: document_image, face_video, face_image */
	kycVerify(input: Record<string, unknown> & { document_image?: ApickFileInput; face_video?: ApickFileInput; face_image?: ApickFileInput }): Promise<ApickResult>;
	/** LLM 모델 카탈로그 */
	llmModels(input?: Record<string, unknown>): Promise<ApickResult>;
	/** LLM 채팅 필수 입력: model */
	llmChat(input: Record<string, unknown>): Promise<ApickResult>;
	/** 이미지 대량 작업 상태 필수 입력: job_id */
	imageBatchStatus(jobId: string): Promise<ApickResult>;
	/** 이미지 대량 작업 결과 필수 입력: job_id, index */
	imageBatchResult(jobId: string, index: number): Promise<ApickBinaryResult>;
	/** LLM 대화 세션 관리 필수 입력: action */
	llmSessions(input: Record<string, unknown>): Promise<ApickResult>;
	/** 한글 표기 정규화 필수 입력: text */
	textPronunciation(input: Record<string, unknown>): Promise<ApickResult>;
	/** 건강·연금보험료 체납 확인 인증 요청 */
	requestNhisPremiumArrearsCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhisPremiumArrearsCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 말소·검사유효 여부 확인 접수 */
	requestVehicleStatusCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleStatusCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 영업용 여부 확인 접수 */
	requestVehicleCommercialCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleCommercialCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 차대번호 일치 확인 접수 */
	requestVehicleVinMatch(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleVinMatch(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 정기검사 만료 확인 접수 */
	requestVehicleInspectionDue(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleInspectionDue(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 압류·저당 여부 확인 인증 요청 */
	requestVehicleLienCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleLienCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 자동차세 체납 여부 확인 인증 요청 */
	requestVehicleTaxCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleTaxCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 의무보험 가입 여부 확인 인증 요청 */
	requestVehicleInsuranceCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleInsuranceCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 튜닝 이력 확인 인증 요청 */
	requestVehicleTuningCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleTuningCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 전손 처리 이력 확인 인증 요청 */
	requestVehicleTotalLossCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleTotalLossCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지방세 체납 확인 접수 */
	requestLocalTaxArrearsCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLocalTaxArrearsCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 임대인 국세 체납 확인 접수 */
	requestLandlordTaxArrearsCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getLandlordTaxArrearsCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 건축물 소유자 일치 확인 접수 */
	requestBuildingOwnerMatch(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBuildingOwnerMatch(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 등기신청사건 처리현황 필수 입력: target_type. 부동산은 lot_no(고유번호 14자리)·owner_name·login_id·login_pw(본인의 등기소 회원 계정)도 필수. 같은 등기소 계정은 5초에 한 번만 조회할 수 있다(429) 저장 결과를 쓰지 않고 새로 조회하려면 no_cache: true. */
	registryCaseStatus(input: Record<string, unknown>): Promise<ApickResult>;
	/** 제재명단 조회(AML 스크리닝) 필수 입력: name */
	sanctionsScreening(input: Record<string, unknown>): Promise<ApickResult>;
	/** 행정동 인구 통계 필수 입력: admCd */
	geoIntelPopulation(input: Record<string, unknown>): Promise<ApickResult>;
	/** 행정동 가구 통계 필수 입력: admCd */
	geoIntelHousehold(input: Record<string, unknown>): Promise<ApickResult>;
	/** 행정동 사업체 통계 필수 입력: admCd */
	geoIntelCompany(input: Record<string, unknown>): Promise<ApickResult>;
	/** 행정동 경계 GeoJSON 필수 입력: admCd */
	geoIntelBoundary(input: Record<string, unknown>): Promise<ApickResult>;
	/** 좌표계 변환 (WGS84·UTM-K) 필수 입력: src, dst, x, y */
	geoIntelTranscoord(input: Record<string, unknown>): Promise<ApickResult>;
	/** 좌표 → 행정동·도로명 주소 */
	geoIntelReverse(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 서울 생활인구 (행정동) 필수 입력: admCd */
	geoIntelLivingPop(input: Record<string, unknown>): Promise<ApickResult>;
	/** 서울 생활인구 (자치구 일별) */
	geoIntelLivingPopDistrict(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 서울 골목상권 추정매출 필수 입력: quarter */
	geoIntelEstSales(input: Record<string, unknown>): Promise<ApickResult>;
	/** 지하철역 승하차 유동 필수 입력: lineNum, station, startDate, endDate */
	geoIntelSubwayFlow(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 사업체 밀도 */
	bizDensity(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 업종 구성비 */
	bizIndustryMix(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 개폐업 추이 */
	bizOpenClose(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 경쟁 사업체 목록 */
	bizCompetitors(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 빈 점포·폐업 스캔 */
	bizVacancyScan(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 사업체 영업상태 조회 */
	bizStatusLookup(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 업종 생존 통계 */
	bizSurvivalStats(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 두 상권 비교 필수 입력: a, b */
	bizCompare(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 밀도 격자 */
	bizHeatGrid(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 최근 신규 점포 스캔 */
	bizNewStores(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 경매 입지 브리핑 */
	auctionLocationBrief(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 건물 전유면적 확인(기준 면적 이상 여부) */
	buildingAreaCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 지역지구 지정 확인(용도지역·지구·구역) */
	landZoningCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 건물 내진설계 적용 확인 */
	buildingSeismicCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 건물 주차·승강기 확인 */
	buildingParkingElevatorCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 계좌 예금주 일치 확인 필수 입력: account_num, holder_name */
	accountHolderMatch(input: Record<string, unknown>): Promise<ApickResult>;
	/** 매물 정보 자동완성 */
	buildingProfileAutofill(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 세금계산서 발행 가능 판정 필수 입력: bizno */
	bizInvoiceReady(input: Record<string, unknown>): Promise<ApickResult>;
	/** 법인등기 요약 필수 입력: job_id */
	bizRegistrySummary(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 월매출 추정 필수 입력: quarter */
	bizMonthlySalesEstimate(input: Record<string, unknown>): Promise<ApickResult>;
	/** 웹 페이지 변경 확인 필수 입력: previous_text */
	webPageDiffCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 전세가율 확인 필수 입력: lawdCd, dealYmd */
	jeonseRatioCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 밀도 확인 */
	bizDensityCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 차대번호 해독 확인 필수 입력: vin */
	vinDecodeCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 타이어 규격 일치 확인 필수 입력: model, tire_size */
	tireSizeMatch(input: Record<string, unknown>): Promise<ApickResult>;
	/** 웹훅 서명 확인 필수 입력: secret, timestamp, body, signature */
	webhookSignatureVerify(input: Record<string, unknown>): Promise<ApickResult>;
	/** 사업자 서류 유효 확인 필수 입력: text */
	businessDocValid(input: Record<string, unknown>): Promise<ApickResult>;
	/** 문서 구조화 준비 확인 필수 입력: text */
	docStructReady(input: Record<string, unknown>): Promise<ApickResult>;
	/** 문서 스키마 값 추출 필수 입력: text, fields */
	docSchemaExtract(input: Record<string, unknown>): Promise<ApickResult>;
	/** 계약 핵심 조항 추출 필수 입력: text */
	contractClauseExtract(input: Record<string, unknown>): Promise<ApickResult>;
	/** 텍스트 번역 필수 입력: text */
	textTranslate(input: Record<string, unknown>): Promise<ApickResult>;
	/** 텍스트 임베딩 벡터 필수 입력: texts */
	textEmbedding(input: Record<string, unknown>): Promise<ApickResult>;
	/** 아파트 시세 추이 필수 입력: lawdCd, dealYmd */
	aptPriceTrend(input: Record<string, unknown>): Promise<ApickResult>;
	/** 골목상권 피크타임 리포트 필수 입력: admCd */
	seoulPoptimeReport(input: Record<string, unknown>): Promise<ApickResult>;
	/** 입지 A/B 비교 필수 입력: admCdA, admCdB */
	seoulPopCompare(input: Record<string, unknown>): Promise<ApickResult>;
	/** 유동인구 시계열 필수 입력: admCd */
	seoulPopTrend(input: Record<string, unknown>): Promise<ApickResult>;
	/** 연령구조·고령화 필수 입력: admCd */
	geoAgeStructure(input: Record<string, unknown>): Promise<ApickResult>;
	/** 소멸위험 진단 필수 입력: admCd */
	geoExtinctionIndex(input: Record<string, unknown>): Promise<ApickResult>;
	/** 지하철역 혼잡도 확인 필수 입력: lineNum, station, startDate, endDate */
	seoulSubwayCrowdCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 저녁 유동인구 확인 필수 입력: admCd */
	seoulPopEveningCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 개폐업 추이 확인 */
	bizOpenCloseCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 업종 생존율 확인 필수 입력: industry */
	bizSurvivalCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 공실 위험 확인 */
	bizVacancyCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 가게 영업상태 확인 필수 입력: name */
	bizStatusCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 상권 A/B 비교 필수 입력: addressA, addressB */
	bizAreaCompare(input: Record<string, unknown>): Promise<ApickResult>;
	/** 신규 개업 확인 */
	bizNewStoresCheck(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 고속도로 통행료 조회 필수 입력: from, to */
	tollFare(input: Record<string, unknown>): Promise<ApickResult>;
	/** 전기차 충전소 조회 */
	chargingStation(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 기업 개황 조회 */
	corpOutlineLookup(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 사업자 인허가 조회 필수 입력: name */
	bizLicenseLookup(input: Record<string, unknown>): Promise<ApickResult>;
	/** 조달청 계약 현황 조회 필수 입력: institution, item, date_from, date_to */
	bidContractLookup(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위치 기본 조회 필수 입력: ip */
	ipGeoBasic(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위치·네트워크 상세 조회 필수 입력: ip */
	ipGeoDetail(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP ASN 조회 필수 입력: ip */
	ipAsn(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP ISP 조회 필수 입력: ip */
	ipIsp(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 도메인 조회 필수 입력: ip */
	ipDomain(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 연결 유형 조회 필수 입력: ip */
	ipConnectionType(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 네트워크 대역 조회 필수 입력: ip */
	ipNetwork(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위치 정확도 조회 필수 입력: ip */
	ipGeoConfidence(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP EU 국가 여부 조회 필수 입력: ip */
	ipEuCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 기업·조직 정보 조회 필수 입력: ip */
	ipCompany(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP VPN 여부 판정 필수 입력: ip */
	ipVpnCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 프록시 여부 판정 필수 입력: ip */
	ipProxyCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 호스팅 여부 판정 필수 입력: ip */
	ipHostingCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP Tor 출구 여부 판정 필수 입력: ip */
	ipTorCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 익명 네트워크 종합 판정 필수 입력: ip */
	ipAnonymous(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위험도 점수 필수 입력: ip */
	ipRiskScore(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 지역 정책 판정 필수 입력: ip */
	ipRegionPolicy(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 봇 가능성 점수 필수 입력: ip */
	ipBotLikelihood(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위치·위험 일괄 조회 필수 입력: ips */
	ipGeoBatch(input: Record<string, unknown>): Promise<ApickResult>;
	/** 자동차 종합 조회 패키지 필수 입력: car_no */
	vehicleTotalCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 부동산 통합 조회 패키지 address 또는 pnu 중 하나 */
	realestateTotalCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** IP 위협 이력 조회 필수 입력: ip */
	threatIpCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 가상자산 지갑 위협 이력 조회 필수 입력: address */
	threatWalletCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 해외 발신번호 신고 이력 조회 필수 입력: phone */
	threatPhoneCheck(input: Record<string, unknown>): Promise<ApickResult>;
	/** 악성 IP 목록 조회. page·limit(최대 100)·category 는 선택 */
	threatIpList(input?: { page?: number; limit?: number; category?: string }): Promise<ApickResult>;
	/** IP 위협·악성 행위 조회 */
	ipThreat(input: { ip: string }): Promise<ApickResult>;
	/** IP 대량 위협 조회. 한 번에 최대 1,000개 */
	ipThreatBulk(input: { ips: string[] }): Promise<ApickResult>;
	/** IP 위협 피드. since 를 보내면 그 버전 이후 변경분만 받습니다 */
	ipThreatFeed(input?: { since?: number | string; level?: 'critical' | 'high' | 'medium' }): Promise<ApickResult>;
	/** 이미지 견적 조회 필수 입력: model */
	imageQuote(input: Record<string, unknown>): Promise<ApickResult>;
	/** 문서 정형화 추출 */
	docStruct(input?: Record<string, unknown>): Promise<ApickResult>;
	createVideoJob(model: VideoModel, prompt: string, options?: VideoJobOptions): Promise<ApickResult<VideoJobData>>;
	getVideoJob(model: VideoModel, jobId: string): Promise<ApickResult<VideoJobData>>;
	downloadVideoResult(model: VideoModel, jobId: string): Promise<ApickBinaryResult>;
	constructor(apiKeyOrOptions: string | ApickClientOptions);
	businessDetails(businessNumber: string): Promise<ApickResult>;
	/** 웹 페이지를 Markdown·링크·메타데이터로 수집한다. */
	webScrape(options: WebScrapeOptions): Promise<ApickResult>;
	/** URL 하나를 본문 Markdown 으로 바꾼다(Jina Reader 호환). */
	webReader(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 사이트의 URL 지도를 만든다. */
	webMap(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 페이지 안의 링크를 추출한다. */
	webLinks(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 제목·설명·OG 이미지·JSON-LD 를 읽는다. */
	webMetadata(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** sitemap.xml 의 URL 목록을 읽는다. */
	webSitemap(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** PDF 텍스트를 추출한다. */
	webParsePdf(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 이전 본문과 현재 페이지를 비교한다. */
	webDiff(options: WebDiffOptions): Promise<ApickResult>;
	/** CSS 선택자 또는 AI 프롬프트로 필드를 추출한다. */
	webExtract(options: WebExtractOptions): Promise<ApickResult>;
	/** 사이트 안에서 키워드가 걸린 페이지를 찾는다. */
	webSiteSearch(url: string, search: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 네이버·다음·구글 검색 결과를 요청 안에서 돌려준다. */
	webSearch(options: WebSearchOptions): Promise<ApickResult>;
	/** 여러 페이지를 요청 안에서 크롤한다(성공 페이지당 5P). */
	webCrawl(options: WebCrawlOptions): Promise<ApickResult>;
	/** URL 목록을 한 번에 수집한다(성공 페이지당 10P). */
	webBatchScrape(options: WebBatchScrapeOptions): Promise<ApickResult>;
	/** 상품 페이지 가격과 변동을 확인한다. */
	priceWatch(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 정부 지원사업 공고를 검색한다. */
	subsidyProgram(keyword: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 기업 뉴스를 검색한다. */
	companyNews(keyword: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 부동산 뉴스를 검색한다. */
	realestateNews(keyword: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 사이트를 llms.txt 형식으로 요약한다(읽은 페이지당 과금). */
	webLlmstxt(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 질문 하나로 검색·읽기·종합한 답변(finalAnalysis·sources)을 받는다. */
	webResearch(query: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** 옛 접수형 작업의 상태·결과를 조회한다(async:true 로 접수한 작업만). */
	getWebJob(jobId: string): Promise<ApickResult>;
	/** Firecrawl `/v1/scrape` 호환. body·응답 필드는 Firecrawl 과 같다. */
	firecrawlScrape(options: WebScrapeOptions): Promise<ApickResult>;
	/** Firecrawl `/v1/map` 호환. */
	firecrawlMap(url: string, options?: WebCommonOptions): Promise<ApickResult>;
	/** Firecrawl `/v1/crawl` 호환(동기 기본). */
	firecrawlCrawl(options: WebCrawlOptions): Promise<ApickResult>;
	/** Firecrawl `/v1/search` 호환(동기 기본). */
	firecrawlSearch(options: FirecrawlSearchOptions): Promise<ApickResult>;
	/** Firecrawl `/v1/batch/scrape` 호환(동기 기본). */
	firecrawlBatchScrape(options: WebBatchScrapeOptions): Promise<ApickResult>;
	/** Firecrawl `/v1/extract` 호환. */
	firecrawlExtract(options: FirecrawlExtractOptions): Promise<ApickResult>;
	/** Jina Reader 호환. `r.jina.ai/<url>` 처럼 GET 한다. */
	jinaReader(url: string, options?: { format?: 'markdown' | 'text' | 'html' | 'screenshot' }): Promise<ApickResult>;
	/** Jina Reader POST 호환(url 또는 html 본문). */
	jinaReaderPost(options: { url?: string; html?: string }): Promise<ApickResult>;
	/** Firecrawl `/v2/llmstxt` 호환. */
	firecrawlLlmstxt(options: { url: string; maxUrls?: number; showFullText?: boolean }): Promise<ApickResult>;
	/** Firecrawl `/v2/deep-research` 호환. */
	firecrawlDeepResearch(options: { query: string; maxUrls?: number; maxDepth?: number; timeLimit?: number; analysisPrompt?: string }): Promise<ApickResult>;
	/** Jina DeepSearch 호환(OpenAI chat.completions 모양 응답). */
	jinaDeepSearch(queryOrMessages: string | Array<{ role: 'user' | 'assistant' | 'system'; content: string }>, options?: Record<string, unknown>): Promise<ApickResult>;
	/** Jina Search 호환. */
	jinaSearch(query: string, options?: { limit?: number }): Promise<ApickResult>;
	ventureBusiness(businessNumber: string): Promise<ApickResult>;
	/** 통신판매업 신고 이력 전부(건당 10P, 결제 이력 필요, 이력 0건은 차감 없음). */
	ecommerceRegistration(businessNumber: string): Promise<ApickResult<EcommerceRegistration>>;
	trackParcel(carrier: string, trackingNumber: string): Promise<ApickResult>;
	trackParcelAuto(trackingNumber: string): Promise<ApickResult>;
	validateEmail(email: string): Promise<ApickResult>;
	validatePhone(number: string): Promise<ApickResult>;
	holidays(year: number | string, month: number | string): Promise<ApickResult>;
	searchAddress(query: string, options?: { page?: number }): Promise<ApickResult>;
	/** Look up Korean-market vehicle specifications. Values use fixed standard notation (fuel, drive type, transmission, body type, efficiency grade; multiple values joined with `+`). */
	vehicleModelInfo(options?: VehicleModelInfoOptions): Promise<ApickResult>;
	/** 차량목록 조회(무료, 최대 10,000건). Flat vehicle list by brand/model/year/trim; free of charge, no points are deducted. */
	vehicleCatalog(options: VehicleCatalogOptions & { specId: number }): Promise<ApickResult<VehicleCatalogSpecData>>;
	vehicleCatalog(options?: VehicleCatalogOptions): Promise<ApickResult<VehicleCatalogData>>;
	ocr(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: OcrOptions): Promise<ApickResult>;
	/** Read a Korean business registration or e-commerce registration certificate field by field. No charge when nothing is read. */
	readBusinessDocument(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: ReadBusinessDocumentOptions): Promise<ApickResult<BusinessDocument>>;
	/** Compare the main face in `image` with one or up to 10 other images. No charge when no face is found. */
	faceSimilarity(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, compareImages: string | BinaryInput | ArrayBuffer | ArrayBufferView | ReadonlyArray<string | BinaryInput | ArrayBuffer | ArrayBufferView>, options?: FaceSimilarityOptions): Promise<ApickResult<FaceSimilarity>>;
	maskResidentNumber(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options: MaskResidentNumberOptions): Promise<ApickBinaryResult>;
	maskResidenceCard(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: OcrOptions): Promise<ApickResult>;
	maskPassport(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: OcrOptions): Promise<ApickResult>;
	maskIdCard(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: OcrOptions): Promise<ApickResult>;
	maskDriverLicense(image: string | BinaryInput | ArrayBuffer | ArrayBufferView, options?: OcrOptions): Promise<ApickResult>;
	dnsLookup(domain: string): Promise<ApickResult>;
	geolocate(address: string): Promise<ApickResult>;
	whois(address: string): Promise<ApickResult>;
	googleSearch(keyword: string, options?: { page?: number }): Promise<ApickResult>;
	googleImageSearch(keyword: string, options?: { page?: number }): Promise<ApickResult>;
	googleNewsSearch(keyword: string, options?: { page?: number }): Promise<ApickResult<SearchList<NewsItem>>>;
	googleShoppingSearch(keyword: string, options?: { page?: number }): Promise<ApickResult<SearchList<ShoppingItem>>>;
	googleMapsSearch(keyword: string): Promise<ApickResult<SearchList<PlaceItem>>>;
	googleRankCheck(keyword: string, domain: string): Promise<ApickResult<RankCheck>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	instagramProfile(usernameOrUrl: string): Promise<ApickResult<InstagramProfile>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	instagramPost(url: string): Promise<ApickResult<InstagramPost>>;
	/** @deprecated 2026-11-12 종료된 상품입니다. 호출하면 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 다음 메이저 버전에서 제거됩니다. Retired on 2026-11-12; calls return HTTP 410 (`PRODUCT_RETIRED`) without charge and the method will be removed in the next major version. */
	tiktokProfile(usernameOrUrl: string): Promise<ApickResult<TiktokProfile>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	amazonProduct(urlOrAsin: string): Promise<ApickResult<AmazonProduct>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	xProfile(usernameOrUrl: string): Promise<ApickResult<XProfile>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	xPost(url: string): Promise<ApickResult<XPost>>;
	coupangProduct(urlOrProductId: string): Promise<ApickResult<CoupangProduct>>;
	/** @deprecated 2026-11-12 종료된 상품입니다. 호출하면 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 다음 메이저 버전에서 제거됩니다. Retired on 2026-11-12; calls return HTTP 410 (`PRODUCT_RETIRED`) without charge and the method will be removed in the next major version. */
	naverShoppingProduct(url: string): Promise<ApickResult<NaverShoppingProduct>>;
	/** @deprecated 2026-11-12 종료된 상품입니다. 호출하면 과금 없이 HTTP 410(`PRODUCT_RETIRED`)을 받습니다. 다음 메이저 버전에서 제거됩니다. Retired on 2026-11-12; calls return HTTP 410 (`PRODUCT_RETIRED`) without charge and the method will be removed in the next major version. */
	linkedinProfile(url: string): Promise<ApickResult<LinkedinProfile>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	linkedinCompany(url: string): Promise<ApickResult<LinkedinCompany>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	linkedinJob(url: string): Promise<ApickResult<LinkedinJob>>;
	courtAuction(caseNo: string, court: string, options?: CourtAuctionLookupOptions): Promise<ApickResult<CourtAuction>>;
	courtAuctionSearch(options?: CourtAuctionSearchOptions): Promise<ApickResult<CourtAuctionSearch>>;
	courtAuctionChanges(options?: CourtAuctionChangesOptions): Promise<ApickResult<CourtAuctionChanges>>;
	courtAuctionPhotos(options: CourtAuctionFileOptions): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionDocs(options: CourtAuctionDocsOptions): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionDocsStatus(jobId: string): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionAppraisal(options: CourtAuctionFileOptions): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionAppraisalStatus(jobId: string): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionJob(jobId: string): Promise<ApickResult<CourtAuctionFileJob>>;
	courtAuctionJobFile(jobId: string, options?: CourtAuctionFileDownloadOptions): Promise<ApickBinaryResult>;
	/** 등기부등본 PDF 분석 필수 입력: pdf. type 을 생략하면 문서 내용으로 부동산·법인을 판별한다 */
	registryPdfParse(input: { pdf: ApickFileInput; type?: 'realestate' | 'corporate' }): Promise<ApickResult>;
	registryDocVerify(issueNo: string, options?: { readonly kind?: 'realestate' | 'corporate' | 'movable' }): Promise<ApickResult<RegistryDocVerify>>;
	bidNotice(options: BidQueryOptions): Promise<ApickResult<BidNotice>>;
	bidAward(options: BidQueryOptions): Promise<ApickResult<BidAward>>;
	rtmsTrade(lawdCd: string, dealYmd: string, options?: RtmsQueryOptions): Promise<ApickResult<RtmsTrade>>;
	rtmsRent(lawdCd: string, dealYmd: string, options?: RtmsQueryOptions): Promise<ApickResult<RtmsRent>>;
	corpFinance(crno: string, options?: CorpFinanceOptions): Promise<ApickResult<CorpFinance>>;
	dartDisclosure(options?: DartDisclosureOptions): Promise<ApickResult>;
	dartCompany(corpCode: string): Promise<ApickResult>;
	dartFinancials(corpCode: string, bsnsYear: string, options?: DartFinancialsOptions): Promise<ApickResult>;
	buildingRegister(options: BuildingRegisterOptions): Promise<ApickResult>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	appReviews(appId: string | number, options?: { readonly country?: string; readonly page?: number }): Promise<ApickResult>;
	vehicleEmission(certNo: string): Promise<ApickResult>;
	exchangeRate(options?: ExchangeRateOptions): Promise<ApickResult<ExchangeRate>>;
	vehicleRecall(input: { readonly carNo: string; readonly vin?: undefined } | { readonly vin: string; readonly carNo?: undefined }): Promise<ApickResult<VehicleRecall>>;
	hipassUnpaid(carNo: string): Promise<ApickResult<HipassUnpaid>>;
	buildingUseCheck(options: { readonly pnu?: string; readonly sigunguCd?: string; readonly bjdongCd?: string; readonly bun?: string; readonly ji?: string; readonly dongNm?: string; readonly hoNm?: string }): Promise<ApickResult<Judgment>>;
	registryOwnerMatch(jobId: string, ownerName: string): Promise<ApickResult<Judgment>>;
	registrySecuredRights(jobId: string): Promise<ApickResult<Judgment>>;
	registryRestrictions(jobId: string): Promise<ApickResult<Judgment>>;
	jeonseRegistryCheck(jobId: string, ownerName: string): Promise<ApickResult<JudgmentPackage>>;
	debarredCheck(businessNumber: string): Promise<ApickResult<Judgment>>;
	vehicleFloodCheck(input: VehicleTarget): Promise<ApickResult<Judgment>>;
	vehicleRecallCheck(input: VehicleTarget): Promise<ApickResult<Judgment>>;
	usedCarCheck(input: VehicleTarget): Promise<ApickResult<JudgmentPackage>>;
	registryTrustCheck(jobId: string): Promise<ApickResult<Judgment>>;
	registrySharedOwnership(jobId: string): Promise<ApickResult<Judgment>>;
	buildingAgeCheck(options: { readonly pnu?: string; readonly sigunguCd?: string; readonly bjdongCd?: string; readonly bun?: string; readonly ji?: string; readonly dongNm?: string; readonly years?: number }): Promise<ApickResult<Judgment>>;
	bizActiveCheck(businessNumber: string): Promise<ApickResult<Judgment>>;
	bizCeoMatch(businessNumber: string, ceoName: string): Promise<ApickResult<Judgment>>;
	partnerOnboardingCheck(businessNumber: string, ceoName: string): Promise<ApickResult<JudgmentPackage>>;
	saleRegistryCheck(jobId: string, ownerName: string): Promise<ApickResult<JudgmentPackage>>;
	vehicleTaxCalc(cc: number, options?: { readonly carAgeYears?: number; readonly year?: number }): Promise<ApickResult<VehicleTaxCalc>>;
	geoStandardize(input: string | GeoTarget): Promise<ApickResult>;
	geoBatchGeocode(addresses: readonly string[], options?: { readonly addrType?: GeoAddrType; readonly dedupe?: boolean }): Promise<ApickResult>;
	geoReverse(input: { readonly x: number; readonly y: number } | { readonly point: string }): Promise<ApickResult>;
	geoAddressSearch(query: string, options?: { readonly category?: GeoAddrType; readonly page?: number; readonly size?: number }): Promise<ApickResult>;
	geoPlaceSearch(query: string, options?: { readonly origin?: string; readonly x?: number; readonly y?: number; readonly radius?: number; readonly sort?: 'distance' | 'relevance'; readonly page?: number; readonly size?: number }): Promise<ApickResult>;
	geoAdminCode(input: string | GeoTarget): Promise<ApickResult>;
	geoCompareAddress(addressA: string, addressB: string, options?: { readonly addrType?: GeoAddrType }): Promise<ApickResult>;
	geoMeasure(coordinates: readonly GeoCoordinate[], options?: { readonly mode?: 'path' | 'polygon'; readonly unit?: 'm' | 'km'; readonly matrix?: boolean }): Promise<ApickResult>;
	geoGeojsonAnalyze(geojson: Readonly<Record<string, unknown>> | string, options?: { readonly simplify?: number; readonly point?: string; readonly x?: number; readonly y?: number; readonly includeGeometry?: boolean }): Promise<ApickResult>;
	geoAddressQuality(addresses: readonly string[], options?: { readonly addrType?: GeoAddrType }): Promise<ApickResult>;
	geoAddressAutocomplete(query: string, options?: { readonly category?: GeoAddrType; readonly size?: number }): Promise<ApickResult>;
	geoDistrictBoundary(query: string | number, options?: { readonly level?: 'L1' | 'L2' | 'L3' | 'L4'; readonly simplify?: number; readonly includeGeometry?: boolean }): Promise<ApickResult>;
	geoNeighborhood(input: string | GeoNeighborhoodInput): Promise<ApickResult>;
	registryRealestateSearch(query: string, options?: RegistrySearchPageOptions): Promise<ApickResult>;
	registryCorporateSearch(input: RegistryCorporateSearchTarget & RegistrySearchPageOptions): Promise<ApickResult>;
	/** 접수 후 완료될 때까지 결과 조회를 반복해 PDF 를 돌려준다(jobId 포함). 실패면 jobId·refunded 를 담은 ApickApiError. */
	createRegistryRealestateJob(options: RegistryRealestateJobOptions & RegistryIssueWaitOptions): Promise<ApickBinaryResult>;
	createRegistryCorporateJob(options: RegistryCorporateJobOptions & RegistryIssueWaitOptions): Promise<ApickBinaryResult>;
	/** 접수만 한다. 접수 때 열람·발급 금액이 차감되며 jobId 를 돌려준다. */
	submitRegistryRealestateJob(options: RegistryRealestateJobOptions): Promise<RegistryJobResult>;
	submitRegistryCorporateJob(options: RegistryCorporateJobOptions): Promise<RegistryJobResult>;
	/** 결과 조회 1회(POST /rest/registry_jobs/:job_id/download). 대기 중 0P, 완료 첫 조회 0P, 재조회 30P. 실패면 이때 환급한다(접수 후 24시간 이내). */
	getRegistryResult(jobId: string, options?: { readonly format?: 'pdf' | 'json' }): Promise<RegistryJobResult>;
	/** 완료·실패까지 결과 조회를 반복한다. */
	waitRegistryResult(jobId: string, options?: RegistryWaitOptions): Promise<RegistryJobResult>;
	screenshot(url: string): Promise<ApickBinaryResult>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeMetadata(url: string): Promise<ApickResult<YoutubeMetadata>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeThumbnail(url: string): Promise<ApickBinaryResult>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeSubtitleList(url: string): Promise<ApickResult<YoutubeSubtitleList>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeSubtitle(url: string, lang: string, options?: YoutubeSubtitleOptions): Promise<ApickBinaryResult>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeSearch(query: string, options?: YoutubeSearchOptions): Promise<ApickResult<YoutubeSearchResult>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeChannel(channel: string, options?: { tab?: 'videos' | 'shorts' | 'streams' | 'playlists'; count?: number }): Promise<ApickResult<YoutubeChannelResult>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubePlaylist(url: string, options?: { count?: number }): Promise<ApickResult<YoutubePlaylistResult>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeHashtag(hashtag: string, options?: { count?: number }): Promise<ApickResult<YoutubeHashtagResult>>;
	/** @deprecated 2026-12-30부터 제공하지 않는 상품입니다. Not available since 2026-12-30. */
	youtubeComments(url: string, options?: YoutubeCommentsOptions): Promise<ApickResult<YoutubeComments>>;
	createTtsJob(text: string | GeminiTtsInput, options?: TtsOptions): Promise<ApickResult<TtsJobData>>;
	createGeminiTtsJob(input:GeminiTtsInput, options?:{idempotencyKey?:string}):Promise<ApickResult<TtsJobData>>;
	listGeminiTtsVoices():Promise<ApickResult<{voices:GeminiTtsVoice[];complete:boolean;checked_at:string|null}>>;
	createOpenAiTtsJob(input:OpenAiTtsInput, options?:{idempotencyKey?:string}):Promise<ApickResult<TtsJobData>>;
	listOpenAiTtsVoices():Promise<ApickResult<{voices:GeminiTtsVoice[];complete:boolean;checked_at:string|null}>>;
	getTtsOptions():Promise<ApickResult<{engines:Record<'gemini'|'openai',Record<string,unknown>>}>>;
	quoteTts(input:GeminiTtsInput&{engine?:'gemini'|'openai'}):Promise<ApickResult<TtsQuote>>;
	getTtsJob(jobId: string): Promise<ApickResult<TtsJobData>>;
	cancelTtsJob(jobId: string): Promise<ApickResult<TtsJobData>>;
	downloadTtsResult(jobId: string): Promise<ApickBinaryResult>;
	downloadTtsSubtitles(jobId: string): Promise<ApickBinaryResult>;
	/** @deprecated Retired endpoint; the service returns HTTP 409. */
	getTtsQuality(jobId: string): Promise<ApickResult<TtsQualityData>>;
	/** @deprecated Retired endpoint; the service returns HTTP 409. */
	retryTtsJob(jobId: string, utteranceIds: string[], idempotencyKey: string): Promise<ApickResult<TtsJobData>>;
	/** @deprecated Retired endpoint; the service returns HTTP 409. */
	downloadTtsCandidate(jobId: string, candidateId: string): Promise<ApickBinaryResult>;
	htmlToPdf(html: string, options?: { pagination?: boolean }): Promise<ApickBinaryResult>;
	/** 서식 자동작성 — 계약서·증명서·신고서 338종을 PDF·DOCX·HWPX·RTF·HTML·MD·TXT·JSON·XLSX 로 만든다. */
	documentCreate(options: DocumentCreateInput): Promise<ApickResult<SavedDocument>>;
	documentList(options?: Record<string, never>): Promise<ApickResult<{ documents: Array<Pick<SavedDocument, 'document_id' | 'title' | 'form' | 'version' | 'updated_at' | 'expires_at'>> }>>;
	documentGet(options: DocumentReference): Promise<ApickResult<SavedDocument>>;
	documentUpdate(options: DocumentUpdateInput): Promise<ApickResult<SavedDocument>>;
	documentDelete(options: DocumentReference): Promise<ApickResult<{ deleted: boolean }>>;
	documentAiWrite(options: DocumentAiInput): Promise<ApickResult<DocumentAiResult>>;
	documentQuote(options: DocumentVersion): Promise<ApickResult<DocumentQuote>>;
	documentDownload(options: DocumentDownloadInput): Promise<ApickBinaryResult>;
	/** 서식 자동작성 — 계약서·증명서·신고서 338종을 PDF·DOCX·HWPX·RTF·HTML·MD·TXT·JSON·XLSX 로 만든다. */
	documentQuota(options?: Record<string, never>): Promise<ApickResult<Record<string, unknown>>>;
	documentTemplate(options: { form: string; edition?: string }): Promise<ApickResult<DocumentBody>>;
	documentTemplates(options?: { query?: string }): Promise<ApickResult<Record<string, unknown>>>;
	/** 작성 보조. `history`에 같은 대화의 앞선 말을 넣으면 이미 말한 값을 다시 묻지 않는다. 열린 서식과 다른 서식을 이름으로 요청하면 `switch: true` 응답으로 전환 여부를 먼저 묻고 차감하지 않는다. */
	documentAssist(options: { text: string; document?: DocumentBody; selection?: string; history?: DocumentAssistTurn[]; request_id: string }): Promise<ApickResult<Record<string, unknown>>>;
	documentReview(options: { document: DocumentBody; request_id: string }): Promise<ApickResult<Record<string, unknown>>>;
	documentAttachmentList(options: DocumentReference): Promise<ApickResult<Record<string, unknown>>>;
	documentAttachmentAdd(options: DocumentReference & { name: string; base64: string; request_id: string }): Promise<ApickResult<Record<string, unknown>>>;
	documentAttachmentRemove(options: DocumentReference & { attachment_id: string }): Promise<ApickResult<Record<string, unknown>>>;
	documentDownloadBundle(options: DocumentDownloadInput): Promise<ApickBinaryResult>;
	documentDownloadPdf(options: DocumentDownloadInput): Promise<ApickBinaryResult>;
	documentWorkflowQuote(options?: { action?: 'attachment_review'; document_id?: string; version?: number }): Promise<ApickResult<DocumentWorkflowQuote>>;
	documentWorkflowStart(options: DocumentWorkflowInput): Promise<ApickResult<DocumentWorkflowJob>>;
	documentWorkflowGet(options: DocumentJobReference): Promise<ApickResult<DocumentWorkflowJob>>;
	documentWorkflowAnswer(options: DocumentJobReference & DocumentWorkflowAnswerInput): Promise<ApickResult<DocumentWorkflowJob>>;
	documentWorkflowApply(options: DocumentJobReference & { request_id: string }): Promise<ApickResult<SavedDocument>>;
	documentWorkflowCancel(options: DocumentJobReference): Promise<ApickResult<DocumentWorkflowJob>>;
	documentVerify(options: DocumentVersion): Promise<ApickResult<DocumentVerification>>;
	documentFinalize(options: DocumentVersion & { verification_hash: string }): Promise<ApickResult<DocumentVerification>>;
	formDocument(form: string, options?: { text?: string; data?: Record<string, unknown>; format?: 'pdf' | 'docx' | 'hwpx' | 'rtf' | 'html' | 'md' | 'txt' | 'json' | 'xlsx'; signature_image?: string; stamp_image?: string }): Promise<ApickBinaryResult>;
	/** 서식 묶음 — 최대 10건을 한 번에 만들어 ZIP 하나로 받는다(성공한 건만 합계 과금). */
	formBundle(forms: Array<{ form: string; text?: string; data?: Record<string, unknown>; format?: 'pdf' | 'docx' | 'hwpx' | 'rtf' | 'html' | 'md' | 'txt' | 'json' | 'xlsx'; signature_image?: string; stamp_image?: string }>): Promise<ApickBinaryResult>;
	/** 무료 — 만들 수 있는 서식 목록(키·이름·분류·필드 수·제공 상태)을 돌려준다. available 이 false 인 준비중 서식은 formDocument 가 FORM_PREPARING 으로 거절한다(무과금, formBundle 은 _index.txt 에 실패로 적는다). */
	formList(options?: { category?: string; keyword?: string }): Promise<ApickResult<{ result: FormListResult }>>;
	/** 무료 — 서식 1종의 입력 항목(키·라벨·형식·필수 여부·예시)과 제공 상태를 돌려준다. */
	formFields(form: string): Promise<ApickResult<{ result: FormFieldsResult }>>;
	/** 무료 — 문서를 만들지 않고 인식 결과와 비어 있는 필수 항목만 돌려준다. */
	formPreview(form: string, options?: { text?: string; data?: Record<string, unknown> }): Promise<ApickResult>;
	/** AI 채우기 — 상황 설명(최대 3,000자)에서 서식 항목 값만 골라 돌려준다. data 로 준 값은 바꾸지 않고, 글에 없는 사실은 빈칸으로 둔다. */
	formAiFill(form: string, text: string, options?: { data?: Record<string, unknown> }): Promise<ApickResult<{ form: string; values: Record<string, string>; ai_filled: string[]; notes: string; missing: Array<{ key: string; label: string; type: string }>; filled: number; total: number }>>;
	jsonToExcel(data: unknown[], options?: { sheetName?: string }): Promise<ApickBinaryResult>;
	summarize(text: string): Promise<ApickResult>;
	polish(text: string): Promise<ApickResult>;
	generateImages(prompt:string, options?:ImageAiGenerateOptions): Promise<ApickResult<ImageAiResultData|ImageAiPendingData>>;
	editImages(image:string|BinaryInput|ArrayBuffer|ArrayBufferView, prompt:string, options?:ImageAiEditOptions): Promise<ApickResult<ImageAiResultData|ImageAiPendingData>>;
	createImageGenerationJob(prompt:string, options?:ImageAiGenerateOptions): Promise<ApickResult<ImageAiJobData>>;
	createImageEditJob(image:string|BinaryInput|ArrayBuffer|ArrayBufferView, prompt:string, options?:ImageAiEditOptions): Promise<ApickResult<ImageAiJobData>>;
	getImageJob(jobId:string): Promise<ApickResult<ImageAiJobData>>;
	downloadImageJobImage(jobId:string,index:number): Promise<ApickBinaryResult>;
	downloadImageJobArchive(jobId:string): Promise<ApickBinaryResult>;
	requestEmployment(input: RequestEmploymentInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEmployment(transactionId: string): Promise<ApickResult<DataRequestResult<EmploymentResultPayload>>>;
	requestPersonalIncome(input: RequestPersonalIncomeInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPersonalIncome(transactionId: string): Promise<ApickResult<DataRequestResult<PersonalIncomeResultPayload>>>;
	requestNpsJoinHistory(input: RequestNpsJoinHistoryInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsJoinHistory(transactionId: string): Promise<ApickResult<DataRequestResult<NpsJoinHistoryResultPayload>>>;
	requestNpsDeductionCert(input: RequestNpsDeductionCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsDeductionCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsDeductionCertResultPayload>>>;
	requestNpsCareerHistory(input: RequestNpsCareerHistoryInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsCareerHistory(transactionId: string): Promise<ApickResult<DataRequestResult<NpsCareerHistoryResultPayload>>>;
	requestNpsJoinCert(input: RequestNpsJoinCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsJoinCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsJoinCertResultPayload>>>;
	requestNpsCareerCert(input: RequestNpsCareerCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsCareerCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsCareerCertResultPayload>>>;
	requestNpsLumpSumCert(input: RequestNpsLumpSumCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsLumpSumCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsLumpSumCertResultPayload>>>;
	requestNpsRehabilitationCert(input: RequestNpsRehabilitationCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsRehabilitationCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsRehabilitationCertResultPayload>>>;
	requestNpsPensionTaxCert(input: RequestNpsPensionTaxCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsPensionTaxCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsPensionTaxCertResultPayload>>>;
	requestNpsPensionPaymentCert(input: RequestNpsPensionPaymentCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsPensionPaymentCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsPensionPaymentCertResultPayload>>>;
	requestNpsMemberCert(input: RequestNpsMemberCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsMemberCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsMemberCertResultPayload>>>;
	requestNpsPaidCert(input: RequestNpsPaidCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsPaidCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsPaidCertResultPayload>>>;
	requestNpsContributionUnpaidCert(input: RequestNpsContributionUnpaidCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsContributionUnpaidCert(transactionId: string): Promise<ApickResult<DataRequestResult<NpsContributionUnpaidCertResultPayload>>>;
	requestDrivingLicense(input: RequestDrivingLicenseInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getDrivingLicense(transactionId: string): Promise<ApickResult<DataRequestResult<DrivingLicenseResultPayload>>>;
	requestDrivingLicenseValid(input: RequestDrivingLicenseInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getDrivingLicenseValid(transactionId: string): Promise<ApickResult<DataRequestResult<Judgment>>>;
	requestHealthCheckup(input: RequestHealthCheckupInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHealthCheckup(transactionId: string): Promise<ApickResult<DataRequestResult<HealthCheckupResultPayload>>>;
	requestCashReceiptDeduction(input: RequestCashReceiptDeductionInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getCashReceiptDeduction(transactionId: string): Promise<ApickResult<DataRequestResult<CashReceiptDeductionResultPayload>>>;
	requestTaxReturnHistory(input: RequestTaxReturnHistoryInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTaxReturnHistory(transactionId: string): Promise<ApickResult<DataRequestResult<TaxReturnHistoryResultPayload>>>;
	requestIncomeAmountCert(input: RequestIncomeAmountCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIncomeAmountCert(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxCertificateResultPayload>>>;
	requestPensionCreditCert(input: RequestPensionCreditCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPensionCreditCert(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxCertificateResultPayload>>>;
	requestFactCert(input: RequestFactCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getFactCert(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxCertificateResultPayload>>>;
	requestTaxClearanceCert(input: RequestTaxClearanceCertInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTaxClearanceCert(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxCertificateResultPayload>>>;
	requestIncomeCertBundle(input: RequestIncomeCertBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getIncomeCertBundle(transactionId: string): Promise<ApickResult<DataRequestResult<IncomeCertBundleResultPayload>>>;
	requestBusinessCertBundle(input: RequestBusinessCertBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBusinessCertBundle(transactionId: string): Promise<ApickResult<DataRequestResult<BusinessCertBundleResultPayload>>>;
	requestResidentRegistration(input: RequestResidentRegistrationInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getResidentRegistration(transactionId: string): Promise<ApickResult<DataRequestResult<ResidentRegistrationResultPayload>>>;
	requestResidentRegistrationCho(input: RequestResidentRegistrationChoInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getResidentRegistrationCho(transactionId: string): Promise<ApickResult<DataRequestResult<ResidentRegistrationChoResultPayload>>>;
	requestGov24Bundle(input: RequestGov24BundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	requestVehicleRegisterDoc(input: VehicleRegisterDocInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getVehicleRegisterDoc(transactionId: string): Promise<ApickResult<DataRequestResult<{ vehicleRegisterDoc: VehicleRegisterDocResult }>>>;
	getGov24Bundle(transactionId: string): Promise<ApickResult<DataRequestResult<Gov24BundleResultPayload>>>;
	requestNpsBundle(input: RequestNpsBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNpsBundle(transactionId: string): Promise<ApickResult<DataRequestResult<NpsBundleResultPayload>>>;
	requestHometaxBundle(input: RequestHometaxBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHometaxBundle(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxBundleResultPayload>>>;
	requestEfineLicenseInfo(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineLicenseInfo(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfinePenaltyPoints(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfinePenaltyPoints(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineLicenseSuspension(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineLicenseSuspension(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineLicenseIncapacity(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineLicenseIncapacity(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineInternationalLicense(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineInternationalLicense(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineMuinList(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineMuinList(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineFineUnpaid(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineFineUnpaid(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineFinePaid(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineFinePaid(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfinePenaltyUnpaid(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfinePenaltyUnpaid(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfinePenaltyPaid(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfinePenaltyPaid(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineViolationCheck(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineViolationCheck(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineAccidentConfirm(input: RequestEfineInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineAccidentConfirm(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestEfineBundle(input: RequestEfineBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEfineBundle(transactionId: string): Promise<ApickResult<DataRequestResult<EfineResultPayload>>>;
	requestHometaxBizBundle(input: RequestHometaxBizBundleInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getHometaxBizBundle(transactionId: string): Promise<ApickResult<DataRequestResult<HometaxBizBundleResultPayload>>>;
	requestEmploymentInsuranceBurden(input: RequestEmploymentInsuranceBurdenInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getEmploymentInsuranceBurden(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestGwangjuWaterBill(input: RequestGwangjuWaterBillInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getGwangjuWaterBill(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestTechCertVerify(input: RequestTechCertVerifyInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getTechCertVerify(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestSocialInsuranceWorkplace(input: RequestSocialInsuranceWorkplaceInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getSocialInsuranceWorkplace(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestNhisPremiumStatus(input: RequestNhisPremiumStatusInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getNhisPremiumStatus(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestAccidentFree7y(input: RequestAccidentFree7yInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getAccidentFree7y(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestFranchiseSalesTotal(input: RequestFranchiseSalesTotalInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getFranchiseSalesTotal(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestBizPurchaseTotal(input: RequestBizPurchaseTotalInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getBizPurchaseTotal(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestConsumerUsageTotal(input: RequestConsumerUsageTotalInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getConsumerUsageTotal(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestStandardPayHistory(input: RequestStandardPayHistoryInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getStandardPayHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestPassportStatus(input: RequestPassportStatusInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPassportStatus(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	requestPassportHistory(input: RequestPassportHistoryInput): Promise<ApickResult<DataRequestAcceptedData>>;
	getPassportHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 모든 공개 상품을 상품 키로 부른다(예: 'court_auction_rights'). 응답이 파일이면 ApickBinaryResult. */
	callApi(serviceType: string, params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 공시가격 추이 분석 */
	publicPrice(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 주소 역조회 */
	courtAuctionAddress(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 예상 낙찰가 */
	courtAuctionEstimate(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 지역·용도 통계 */
	courtAuctionStats(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 시세 비교 */
	courtAuctionMarket(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 권리관계 요약 */
	courtAuctionRights(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 종합 보고서 */
	courtAuctionReport(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 AI 분석 */
	courtAuctionAi(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 입찰가 계산 */
	courtAuctionBidCalc(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 대량 일괄 분석 */
	courtAuctionBatch(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 고객 브리핑 */
	courtAuctionBrief(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 조건 맞춤 추천 */
	courtAuctionRecommend(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 물건 비교 분석 */
	courtAuctionCompare(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 수익형 투자·대출 분석 */
	courtAuctionInvestment(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 법원 경매 시장 리포트 */
	courtAuctionMarketReport(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 주소·필지 입지 분석 */
	geocode(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 사업자 통합 검색 Pro */
	/** @deprecated 2026-12-16 폐지. bizSearch 또는 조건별 사업자 검색 메서드를 쓰세요. */
	bizSearchPro(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 마케팅 채널 사업자 검색 */
	bizSearchMarketing(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 휴대폰 번호 보유 사업자 검색 */
	bizSearchMobile(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 이메일 보유 사업자 검색 */
	bizSearchEmail(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 온라인 셀러·쇼핑몰 사업자 검색 */
	bizSearchSeller(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 신설 사업자·법인 검색 */
	bizSearchFresh(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 휴·폐업 변동 사업자 검색 */
	bizSearchClosed(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 외식·요식업 사업자 검색 */
	bizSearchFood(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 카페·디저트 사업자 검색 */
	bizSearchCafe(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 병원·약국·의료기관 검색 */
	bizSearchMedical(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 뷰티·미용·헬스 사업자 검색 */
	bizSearchBeauty(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 교육·학원·교습소 검색 */
	bizSearchAcademy(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 전국 등록공장·제조업 검색 */
	bizSearchFactory(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** IT·소프트웨어·스타트업 검색 */
	bizSearchIt(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 건설·건축·인테리어 사업자 검색 */
	bizSearchConstruction(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 부동산·공인중개사 검색 */
	bizSearchRealty(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 지역별 사업자 검색 */
	bizSearchRegion(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 위치 반경 기반 사업자 검색 */
	bizSearchNearby(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 근로자수·기업 규모별 검색 */
	bizSearchScale(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 기업 재무·상장사 검색 */
	bizSearchFinance(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 벤처기업·투자유치 기업 검색 */
	bizSearchVenture(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 공공 입찰 참여 기업 검색 */
	bizSearchProcurement(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 사업자 통계·시장 분석 API */
	bizSearchStats(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** B2B 영업 리드 패키지 API */
	bizPackageLead(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 기업 종합 분석 패키지 API */
	bizPackageCompany(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 상권·지역 분석 패키지 API */
	bizPackageRegion(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 거래처 목록 일괄 정제 — 매칭 1건 10P(전화번호·이메일이 담긴 건 20P), 매칭 없는 건 0P */
	bizBulkMatch(input: { items: Array<{ biz_no?: string; name?: string; ceo_name?: string; address?: string }> | string; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 주소 영업 이력 — 1회 40P(전화번호·이메일 포함 60P), 결과 없음 0P */
	bizAddressHistory(input: { address: string; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 사업장 인원 지표 — 1회 30P(전화번호·이메일 포함 40P), 자료 없음 0P */
	bizWorkforce(input: { biz_no: string; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 조달 실적 프로필 — 1회 40P(전화번호·이메일 포함 50P), 자료 없음 0P */
	bizBidProfile(input: { biz_no: string; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 개업·폐업 업체 조회 — 1건 20P(전화번호·이메일이 담긴 건 30P), 새 항목 없음 0P */
	bizChangeFeed(input: { type: 'open' | 'close'; from: string; sido?: string; sigungu?: string; industry?: string; limit?: number | string; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 사업자 데이터 파일 — 1건 5P(전화번호·이메일이 담긴 건 10P), 1,000~10,000건, 7일 안 다시 받기·묶음 목록 0P */
	bizDataFile(input: { sido?: string; sigungu?: string; industry?: string; limit?: number | string; batch_id?: string; list_batches?: boolean; include_contact?: boolean }, options?: ApickCallOptions): Promise<ApickResult>;
	/** 차량 차대번호 해석 */
	vehicleVin(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 차량 정비 소모품 키트 */
	vehicleMaintenanceKit(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** IP 평판 통합 조회 */
	ipIntel(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 기본증명서 — 인증 요청(transactionId 반환). */
	requestFamilyCertBasic(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 기본증명서 — 인증 뒤 결과 받기. */
	getFamilyCertBasic(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 가족관계증명서 — 인증 요청(transactionId 반환). */
	requestFamilyCertFamily(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 가족관계증명서 — 인증 뒤 결과 받기. */
	getFamilyCertFamily(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 혼인관계증명서 — 인증 요청(transactionId 반환). */
	requestFamilyCertMarriage(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 혼인관계증명서 — 인증 뒤 결과 받기. */
	getFamilyCertMarriage(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 기본증명서 상세 — 인증 요청(transactionId 반환). */
	requestFamilyCertBasicDetail(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 기본증명서 상세 — 인증 뒤 결과 받기. */
	getFamilyCertBasicDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 가족관계증명서 상세 — 인증 요청(transactionId 반환). */
	requestFamilyCertFamilyDetail(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 가족관계증명서 상세 — 인증 뒤 결과 받기. */
	getFamilyCertFamilyDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 혼인관계증명서 상세 — 인증 요청(transactionId 반환). */
	requestFamilyCertMarriageDetail(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 혼인관계증명서 상세 — 인증 뒤 결과 받기. */
	getFamilyCertMarriageDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 입양관계증명서 — 인증 요청(transactionId 반환). */
	requestFamilyCertAdoption(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 입양관계증명서 — 인증 뒤 결과 받기. */
	getFamilyCertAdoption(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 입양관계증명서 상세 — 인증 요청(transactionId 반환). */
	requestFamilyCertAdoptionDetail(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 입양관계증명서 상세 — 인증 뒤 결과 받기. */
	getFamilyCertAdoptionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 친양자입양관계증명서 — 인증 요청(transactionId 반환). */
	requestFamilyCertFullAdoption(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 친양자입양관계증명서 — 인증 뒤 결과 받기. */
	getFamilyCertFullAdoption(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 친양자입양관계증명서 상세 — 인증 요청(transactionId 반환). */
	requestFamilyCertFullAdoptionDetail(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 친양자입양관계증명서 상세 — 인증 뒤 결과 받기. */
	getFamilyCertFullAdoptionDetail(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 건강보험료 납부확인서 — 인증 요청(transactionId 반환). */
	requestNhisPaymentCertificate(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 건강보험료 납부확인서 — 인증 뒤 결과 받기. */
	getNhisPaymentCertificate(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 지급명세서 제출내역 — 인증 요청(transactionId 반환). */
	requestWithholdingSubmitHistory(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 지급명세서 제출내역 — 인증 뒤 결과 받기. */
	getWithholdingSubmitHistory(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 근로소득지급명세서 — 인증 요청(transactionId 반환). */
	requestWageIncomeStatement(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 근로소득지급명세서 — 인증 뒤 결과 받기. */
	getWageIncomeStatement(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 차량 소유자 확인 — 인증 요청(transactionId 반환). */
	requestVehicleOwnerVerify(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 차량 소유자 확인 — 인증 뒤 결과 받기. */
	getVehicleOwnerVerify(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 출입국에 관한 사실증명 — 인증 요청(transactionId 반환). */
	requestImmigrationFactCert(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 출입국에 관한 사실증명 — 인증 뒤 결과 받기. */
	getImmigrationFactCert(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 건강보험 통합조회· — 인증 요청(transactionId 반환). */
	requestNhisBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 건강보험 통합조회· — 인증 뒤 결과 받기. */
	getNhisBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 가족관계 증명서 통합 — 인증 요청(transactionId 반환). */
	requestFamilyCertBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 가족관계 증명서 통합 — 인증 뒤 결과 받기. */
	getFamilyCertBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 국민연금 증명서 통합 — 인증 요청(transactionId 반환). */
	requestNpsCertBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 국민연금 증명서 통합 — 인증 뒤 결과 받기. */
	getNpsCertBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 개인회생 국민연금 증빙 통합 — 인증 요청(transactionId 반환). */
	requestNpsInsolvencyBundle(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 개인회생 국민연금 증빙 통합 — 인증 뒤 결과 받기. */
	getNpsInsolvencyBundle(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 운전직 채용 패키지 — 인증 요청(transactionId 반환). */
	requestPkgDriverHiringCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 운전직 채용 패키지 — 인증 뒤 결과 받기. */
	getPkgDriverHiringCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 경력 검증 패키지 — 인증 요청(transactionId 반환). */
	requestPkgCareerVerification(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 경력 검증 패키지 — 인증 뒤 결과 받기. */
	getPkgCareerVerification(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 연말정산·종소세 패키지 — 인증 요청(transactionId 반환). */
	requestPkgYearEndTaxCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 연말정산·종소세 패키지 — 인증 뒤 결과 받기. */
	getPkgYearEndTaxCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 개인회생·파산 신청 패키지 — 인증 요청(transactionId 반환). */
	requestPkgPersonalRehabilitationCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 개인회생·파산 신청 패키지 — 인증 뒤 결과 받기. */
	getPkgPersonalRehabilitationCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 사업자 대출·정책자금 패키지 — 인증 요청(transactionId 반환). */
	requestPkgBusinessLoanCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 사업자 대출·정책자금 패키지 — 인증 뒤 결과 받기. */
	getPkgBusinessLoanCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 폐업 정리 패키지 — 인증 요청(transactionId 반환). */
	requestPkgBusinessClosureCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 폐업 정리 패키지 — 인증 뒤 결과 받기. */
	getPkgBusinessClosureCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 대여 자격 확인 패키지 — 인증 요청(transactionId 반환). */
	requestPkgRentalEligibilityCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 대여 자격 확인 패키지 — 인증 뒤 결과 받기. */
	getPkgRentalEligibilityCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 교통사고 처리 패키지 — 인증 요청(transactionId 반환). */
	requestPkgTrafficAccidentCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 교통사고 처리 패키지 — 인증 뒤 결과 받기. */
	getPkgTrafficAccidentCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 헬스케어 조회 패키지 인증 요청. */
	requestPkgHealthcareCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 헬스케어 조회 패키지 결과 */
	getPkgHealthcareCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 부가가치세 통합 조회 패키지 인증 요청. 추가 필수 입력: business_no, year */
	requestPkgVatFilingCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 부가가치세 통합 조회 패키지 결과 */
	getPkgVatFilingCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 가맹점 매출 정산 패키지 인증 요청. 추가 필수 입력: business_no */
	requestPkgFranchiseSalesCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 가맹점 매출 정산 패키지 결과 */
	getPkgFranchiseSalesCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 거래처 검증 서류 패키지 인증 요청. 추가 필수 입력: business_no, year */
	requestPkgCounterpartyDocsCheck(input: ApprovalRequestInput): Promise<ApickResult<DataRequestAcceptedData>>;
	/** 거래처 검증 서류 패키지 결과 */
	getPkgCounterpartyDocsCheck(transactionId: string): Promise<ApickResult<DataRequestResult<Record<string, unknown>>>>;
	/** 등기부등본 AI 권리분석 */
	registryAiAnalysis(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 부동산 등기 열람 + AI 권리분석 */
	registryRealestateAi(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 경매 물건 권리분석(등기 직접 입력) 접수 — 분석료 150~250P 결제, data.job_id */
	courtAuctionRightsAiRequest(params: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 경매 물건 권리분석 결과 — 준비 중 202·0P, 결과 1회 무료·2회부터 30P */
	courtAuctionRightsAiResult(jobId: string, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 경매 물건 권리분석 동기 호출(서버가 최대 9분 대기, 넘으면 202·job_id) */
	courtAuctionRightsAi(params: ApickParams, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 경매 물건 토탈 권리분석(등기 열람·발급 포함) 접수 — 등기 1장 열람 1300P·발급 1700P + 분석료 150~250P 결제 */
	courtAuctionTotalAiRequest(params: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 경매 물건 토탈 권리분석 결과 — 준비 중 202·0P, 결과 1회 무료·2회부터 30P */
	courtAuctionTotalAiResult(jobId: string, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 경매 물건 토탈 권리분석 동기 호출(서버가 최대 9분 대기, 넘으면 202·job_id) */
	courtAuctionTotalAi(params: ApickParams, options?: ApickCallOptions): Promise<ApickResult | ApickBinaryResult>;
	/** 재무 추이 분석(corpCode 또는 corpName) */
	dartFinancialTrend(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 주주·임원·자사주 현황(corpCode 또는 corpName) */
	dartOwnership(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 기업 종합 보고서(corpCode 또는 corpName) */
	dartCompanyReport(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 등기부등본 위험 분석 */
	registryRisk(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 전세·임대차 안전 점검 */
	leaseSafetyCheck(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 거래처 컴플라이언스 리포트 */
	counterpartyComplianceReport(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 네이버 검색 순위 */
	naverRank(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 채용공고 검색 */
	jobPostings(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 채용 증가 신호 */
	hiringSignal(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 중고차 시세(판매 희망가). 연식·등급 등으로 좁힐 수 있습니다 / Used car asking prices */
	usedCarPrice(params?: UsedCarPriceParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 차종별 시세 추이(가격대·연식별 분포) / Asking price distribution by model */
	carMarketTrend(params?: UsedCarFilterParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 학교 기본정보·위치 조회 */
	aptSchool(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 상권 업종 분석 */
	commercialZone(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** 경매 수익성 분석 */
	auctionInsight(params?: ApickParams, options?: ApickCallOptions): Promise<ApickResult>;
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	searchSkills(options?: SkillSearchOptions): Promise<ApickResult<SkillPage<SkillSummary>>>;
	/** Public measured results and methods; model scores are not accuracy guarantees. */
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	getSkillPerformance(): Promise<ApickResult<SkillPerformanceReport>>;
	subagentStatus(): Promise<ApickResult<Record<string, unknown>>>;
	subagentUsage(): Promise<ApickResult<Record<string, unknown>>>;
	createSubagentFile(input: {path:string;bytes:number;sha256:string;retention?:'seven_days'|'none'}): Promise<ApickResult<SubagentFile>>;
	getSubagentFile(fileId:string): Promise<ApickResult<SubagentFile>>;
	uploadSubagentPart(fileId:string,partNo:number,data:string): Promise<ApickResult<Record<string,unknown>>>;
	completeSubagentFile(fileId:string): Promise<ApickResult<SubagentFile>>;
	deleteSubagentFile(fileId:string): Promise<ApickResult<Record<string,unknown>>>;
	dispatchSubagent(input:SubagentTask,options:{idempotencyKey:string}): Promise<ApickResult<SubagentJob>>;
	collectSubagent(jobId:string,options?:{cursor?:string}): Promise<ApickResult<SubagentJob>>;
	subagentEvidence(jobId:string,evidenceIds:string[]): Promise<ApickResult<Record<string,unknown>>>;
	reviewSubagent(jobId:string,resultHash:string,decision:'accepted'|'rejected'): Promise<ApickResult<Record<string,unknown>>>;
	cancelSubagent(jobId:string): Promise<ApickResult<SubagentJob>>;
	deleteSubagentJob(jobId:string): Promise<ApickResult<Record<string,unknown>>>;
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	getSkill(skillId: string): Promise<ApickResult<SkillDetail>>;
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	quoteSkill(skillId: string, input: Record<string, unknown>, options?: { version?: string }): Promise<ApickResult<SkillQuote>>;
	runSkill<T = Record<string, unknown>>(skillId: string, input: Record<string, unknown>, options: SkillRunOptions): Promise<ApickResult<SkillRun<T>>>;
	getSkillRun<T = Record<string, unknown>>(runId: string): Promise<ApickResult<SkillRun<T>>>;
	getSkillRunResult<T = Record<string, unknown>>(runId: string): Promise<ApickResult<SkillRunResult<T>>>;
	/** 본인 실행의 결과 파일을 인증해 내려받습니다. / Download an artifact owned by this API key. */
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	getSkillArtifact(runId: string, fileId: string): Promise<ApickBinaryResult>;
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	cancelSkillRun(runId: string): Promise<ApickResult<SkillRun>>;
	/** @deprecated REQEO로 이전. 네트워크 요청 없이 SKILLS_MOVED(410)를 반환합니다. */

	skillUsage(options?: { cursor?: string; limit?: number }): Promise<ApickResult<SkillPage<SkillRun>>>;
	/** 서민금융상품 목록 */
	seominLoanProducts(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 펀드 상품 목록 */
	fundProducts(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 배당·증자 공시 정보 */
	disclosureInfo(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 주식 발행 공시 정보 */
	stockIssuance(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 지배구조 공시 정보 */
	governanceDisclosure(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 기타 금융시장 공시 정보 */
	marketOtherDisclosure(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 퇴직연금 상품 목록 */
	retirementPensionProducts(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 변액보험 상품 목록 */
	variableInsuranceProducts(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 금융투자 통계 조회 */
	marketStatistics(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 파생상품 통계 조회 */
	derivativeStatistics(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 무역 환율 조회 */
	tradeFxRate(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 전세자금대출 금리 조회 */
	rentLoanRate(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 전세자금대출 구간별 금리 조회 */
	rentLoanRateBySegment(input?: Record<string, unknown>): Promise<ApickResult>;
	/** u보금자리론 금리 조회 */
	uLoanRate(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 보금자리론 지역별 판매 현황 */
	mortgageSalesByRegion(input?: Record<string, unknown>): Promise<ApickResult>;
	/** 기업 재무제표 조회 */
	corpFinancialStatements(input?: Record<string, unknown>): Promise<ApickResult>;
}

export const SKILL_CATEGORIES: readonly ['data', 'ai', 'dev', 'document', 'marketing', 'finance', 'productivity', 'video', 'etc'];
export type SkillCategory = typeof SKILL_CATEGORIES[number];
/** 검색 순서. 생략하면 등록 순서 / search order; registration order when omitted */
export const SKILL_SORTS: readonly ['recommended', 'popular', 'used', 'likes', 'rating', 'new', 'mine', 'liked'];
export type SkillSort = typeof SKILL_SORTS[number];
export interface SkillPerformanceRate {
	passed: number; total: number; percent: number; interval95: [number, number];
}
export interface SkillPerformanceReport {
	schema_version: 1;
	updated_at: string;
	inventory_verified: boolean;
	method: { minimum_cases: number; min_score: number; mean_score: number; min_improvement: number; critical_failures: number; description: string; limitations: string[]; interval_note: string; split: { normal: number; boundary: number; adversarial: number } };
	calibration: { at: string; cases: number; true_positive: number; false_negative: number; false_positive: number; true_negative: number; automatic_release_allowed: boolean } | null;
	additional_calibrations: Array<{ label: string; at: string; cases: number; detected: number; missed: number; false_positive: number; uncertain: number; automatic_release_allowed: boolean; scope: string }>;
	skills: Array<{
		key: string; title: string; group: string; origin: 'new' | 'existing'; published: boolean | null; url: string | null;
		current: {
			state: 'not_tested' | 'partial' | 'held' | 'passed' | 'stale'; at?: string;
			cases: number; planned_cases: number; score: number | null; baseline_score: number | null;
			score_samples?: number; evaluation_errors?: number;
			delivery: SkillPerformanceRate | null; machine: SkillPerformanceRate | null;
			median_seconds: number | null; p95_seconds: number | null; timing_samples?: number;
			reasons: string[]; method?: string; sample_type?: string;
			baseline_format_valid?: boolean;
			evaluation_stage?: 'preliminary' | 'holdout';
			dataset_composition?: { normal: number; boundary: number; adversarial: number; misplaced_rejections: number; valid: boolean };
			min_score?: number | null; critical_cases?: number | null;
			case_split?: { standard: number; boundary: number; adversarial: number };
			extra_checks?: Array<{ name: string; passed: number; total: number }>;
			tool_calls?: Array<{ label: string; samples: number; total: number | null; median: number | null; p95: number | null }>;
			case_results?: Array<{ index: number; name: string; kind: 'standard' | 'boundary' | 'adversarial'; status: 'tested' | 'evaluation_error' | 'machine_only' | 'not_tested'; expected: 'success' | 'reject' | null; machine_pass: boolean; score: number | null; baseline_score: number | null; failed_checks: string[]; reason: string | null }>;
		};
		legacy: { cases: number; score: number; baseline_score: number; method: string; independent_holdout: false; at?: string } | null;
	}>;
}
export type SkillRunStatus = 'queued' | 'running' | 'completing' | 'succeeded' | 'failed' | 'timed_out' | 'cancelled';
export type SkillBillingStatus = 'reserved' | 'captured' | 'released' | 'partially_refunded' | 'refunded';
export type SkillFailureCode = 'EXECUTION_FAILED' | 'OUTPUT_INVALID' | 'TIMED_OUT' | 'CANCELLED' | 'UPSTREAM_UNAVAILABLE';
/** `ApickApiError.serviceCode` 로 돌아오는 Skills 오류 코드 */
export type SkillErrorCode =
	| 'SKILLS_MOVED'
	| 'INVALID_INPUT' | 'AUTH_REQUIRED' | 'NOT_ALLOWED' | 'PAYMENT_REQUIRED' | 'SKILL_OR_RUN_NOT_FOUND'
	| 'IDEMPOTENCY_KEY_REQUIRED' | 'IDEMPOTENCY_CONFLICT' | 'QUOTE_EXPIRED' | 'VERSION_UNAVAILABLE'
	| 'PRICE_EXCEEDS_LIMIT' | 'RUN_NOT_CANCELLABLE' | 'RESULT_NOT_READY' | 'RESULT_EXPIRED'
	| 'INSUFFICIENT_POINTS' | 'RATE_LIMITED' | 'BUDGET_EXCEEDED' | 'TEMPORARILY_UNAVAILABLE';
export interface SkillSearchOptions {
	query?: string; category?: SkillCategory;
	/** `mine`·`liked` 는 인증키의 계정 기준 / `mine` and `liked` are scoped to the API key's account */
	sort?: SkillSort;
	cursor?: string; limit?: number;
}
export interface SkillRunOptions {
	/** 이 실행을 구분하는 고유 값. 재시도할 때 같은 값을 씁니다. 영문·숫자와 `. _ : -` 1~128자 */
	idempotencyKey: string;
	version?: string;
	quoteId?: string;
	/** 가격이 이 값보다 높으면 실행하지 않습니다 */
	maxCostPoints?: number;
	/** 결과를 기다릴 시간(0~20초, 기본 20) */
	waitSeconds?: number;
}
export interface SkillPage<T> { items: T[]; next_cursor: string | null; }
export interface SkillLimits { max_input_chars: number; timeout_seconds: number; }
export interface SkillSummary {
	execution_info?: SkillExecutionInfo;
	price_label?: string;
	skill_id: string; slug: string; title: string; summary: string;
	category: SkillCategory; category_label: string; version: string;
	/** 실행마다 같은 기본 금액 / base amount charged on every run */
	price_points: number;
	/** 사용량까지 더한 예상 금액 / estimated amount including usage */
	estimated_points: number | null;
	/** true 면 실행마다 실제 사용량만큼 금액이 달라집니다 / amount varies per run with actual usage */
	usage_priced: boolean;
	seller: { name: string }; uses_generative_ai: boolean;
	/** 사용 건수 구간. 예: `1,000회 미만`, `1,000+`, `1만+` / usage tier label, not an exact count */
	usage_label: string;
	like_count: number;
	review_count: number;
	/** 평점(1~5, 소수 첫째 자리). 리뷰가 없으면 null / average rating, null without reviews */
	rating_average: number | null;
}
export interface SkillDetail extends SkillSummary {
	description: string; billing_rule: 'validated_result' | 'subagent_usage'; limits: SkillLimits | null;
	delivery?: 'installed_agent'; installation?: {package:string;command:string;api_key_env:string;guide:string;usage:string};
	billing?: {installation_points:number;base_points:number;complete_cache_points:number;quota:null};
	input_schema: Record<string, unknown>; output_schema: Record<string, unknown>;
	examples: unknown[]; stats: Record<string, unknown> | null; published_at: string | null;
}
export interface SkillQuote {
	execution_info?: SkillExecutionInfo;
	quote_id: string; skill_id: string; version: string; price_points: number;
	/** 이 입력의 예상 금액 / estimated amount for this input */
	estimated_points: number;
	/** 예약되는 최대 금액. 실제 차감액은 이 값을 넘지 않습니다 / maximum amount reserved; the charge never exceeds it */
	max_points: number;
	usage_priced: boolean;
	expires_at: string; limits: SkillLimits; billing_rule: 'validated_result';
}
export interface SkillBilling { status: SkillBillingStatus; reserved_points: number; charged_points: number; refunded_points: number; }
export interface SkillExecutionInfo {
	price_range: { min_points: number; max_points: number; variable: boolean };
	duration: { min_seconds: number; max_seconds: number; basis: string };
	tools: Array<{ name: string; typical_calls: number | string; max_calls: number | string; min_calls?: number }>;
	billing_note: string;
}
export interface SkillArtifact {
	id: string; name: string; mime_type: string; url: string; sha256: string; bytes: number;
	label?: string; width?: number; height?: number; seconds?: number;
}
export interface SkillRun<T = Record<string, unknown>> {
	run_id: string; status: SkillRunStatus;
	skill: { id: string; version: string; title?: string };
	billing: SkillBilling; created_at: string | null; completed_at: string | null;
	links: { self: string; result?: string };
	failure_code?: SkillFailureCode; result_expires_at?: string | null;
	/** status 가 succeeded 일 때만 */
	result?: T;
}
export interface SkillRunResult<T = Record<string, unknown>> {
	run_id: string; skill: { id: string; version: string; title?: string };
	result: T; result_expires_at: string | null;
}

export default ApickClient;

export type VideoModel = 'seedance' | 'veo' | 'kling' | 'gemini' | 'wan' | 'minimax' | 'grok' | 'vidu' | 'magi' | 'happywan' | 'happyhorse';
export interface VideoJobOptions {
	version?: string; tier?: string; mode?: 'text' | 'image' | 'reference'; duration?: number;
	aspectRatio?: string; resolution?: string; audio?: boolean; negativePrompt?: string;
	seed?: number; cfgScale?: number; idempotencyKey?: string;
	image?: string | BinaryInput | ArrayBuffer | ArrayBufferView;
	lastImage?: string | BinaryInput | ArrayBuffer | ArrayBufferView;
	referenceImages?: Array<string | BinaryInput | ArrayBuffer | ArrayBufferView>;
	referenceVideos?: Array<string | BinaryInput>;
	referenceAudios?: Array<string | BinaryInput>;
}
export interface VideoJobData {
	job_id: string; model: VideoModel; version: string; mode: string; tier: string;
	status: 'waiting' | 'processing' | 'completed' | 'failed' | 'cancelled';
	duration: number; resolution?: string; audio?: boolean; point_per_second?: number;
	charged_point?: number; result_available?: boolean; result_url?: string;
	result_expires_at?: string | null; idempotent_replay?: boolean;
	error?: { code: string; message: string };
}

export type SubagentKind = 'inventory'|'outline'|'extract'|'answer'|'locate'|'triage'|'scan'|'changes'|'summarize'|'compare';
export interface SubagentTask { kind:SubagentKind;goal:string;file_ids:string[];focus?:string[];acceptance?:string[];retention?:'seven_days'|'none'; }
export interface SubagentFile { file_id:string;path:string;sha256:string;bytes:number;state:string;expires_at:string;part_bytes?:number; }

/** 차량번호와 차대번호 중 하나만 보낸다. */
export type VehicleTarget = { readonly carNo: string; readonly vin?: undefined } | { readonly vin: string; readonly carNo?: undefined };

/** 예/아니오 판정 결과. */
export interface Judgment {
	readonly question: string;
	readonly answer: '예' | '아니오';
	readonly result: boolean;
	readonly evidence: readonly string[];
	readonly as_of: string;
	readonly source: string;
	readonly disclaimer: string;
	readonly detail: Readonly<Record<string, unknown>>;
}

/** 묶음 판정 결과. 실패한 항목은 error·error_code 만 있다. */
export interface JudgmentPackage {
	readonly package: string;
	readonly summary: { readonly total: number; readonly judged: number; readonly failed: number; readonly flagged: readonly string[] };
	readonly items: Readonly<Record<string, Judgment | { readonly error: string; readonly error_code: string }>>;
	readonly disclaimer: string;
}

export interface SubagentJob { job_id:string;kind:SubagentTask['kind'];state:string;billing_state:string;cache_hit:boolean;reserved_points:number;charged_points:number;accrued_points:string;result_hash?:string;result?:Record<string,unknown>; }


