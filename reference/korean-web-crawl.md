# 한국어 사이트 크롤링 (Korean site crawl and URL map)

**robots.txt·sitemap 을 따라 URL 지도를 만들고, 사이트를 크롤하거나 최대 50개 URL 을 배치로 긁는 동기 API.**

**Map a site from robots.txt/sitemap, crawl it, or scrape up to 50 URLs in one batch — synchronously.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 사이트 URL 지도 / Site URL map | `apick.webMap()` | `POST /rest/web_map` |
| 사이트맵 URL 목록 / Sitemap URL list | `apick.webSitemap()` | `POST /rest/web_sitemap` |
| 사이트 크롤(동기) / Site crawl (sync) | `apick.webCrawl()` | `POST /rest/web_crawl` |
| 여러 URL 배치 수집(동기) / Batch scrape (sync) | `apick.webBatchScrape()` | `POST /rest/web_batch_scrape` |
| Firecrawl 지도·크롤·배치 호환 / Firecrawl-compatible map, crawl, batch | `apick.firecrawlMap()` · `apick.firecrawlCrawl()` · `apick.firecrawlBatchScrape()` | `POST /rest/v1/map` · `/crawl` · `/batch/scrape` (`/v2/...` 동일) |
| 옛 접수형 작업 조회 / Legacy job lookup | `apick.getWebJob()` | `GET /rest/web_jobs/status?job_id=` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

모든 호출은 요청 안에서 결과를 돌려줍니다. 과금은 성공한 결과만 셉니다(크롤 5P/성공 페이지, 배치 10P/성공 URL). / Every call returns results in the same request. Billing counts only successful results (crawl 5P per page, batch 10P per URL).

### 사이트 URL 지도

- **하는 일 / Purpose**: robots.txt·sitemap·본문 링크를 따라 사이트 URL 목록을 만듭니다. REST `POST /rest/web_map`, 건당 30P / 30P.
- **필수 입력 / Required input**: `url`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/web_map \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","limit":500}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 사이트 첫 화면 주소. | Site start URL. |
| `limit` | integer | 선택 / Optional | 돌려받을 URL 수(1~5000, 기본 500). | Max URLs (1~5000, default 500). |
| `search` | string | 선택 / Optional | URL 에 포함될 문자열 필터. | Only keep URLs containing this text. |

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "origin": "https://example.com",
    "urls": ["https://example.com/", "https://example.com/news/1"],
    "total": 2,
    "source": "sitemap",
    "truncated": false,
    "warning": []
  },
  "api": { "cost": 30, "success": true, "ms": 1240 }
}
```

### 사이트맵 URL 목록

- **하는 일 / Purpose**: robots.txt·sitemap 에 공개된 URL 만 돌려줍니다. REST `POST /rest/web_sitemap`, 건당 20P / 20P.
- **필수 입력 / Required input**: `url`.

**입력값 / Parameters**: `url`(필수), `limit`(1~5000, 기본 500), `search`(선택).

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "origin": "https://example.com",
    "urls": ["https://example.com/", "https://example.com/news/1"],
    "total": 2,
    "source": "sitemap",
    "truncated": false,
    "warning": []
  },
  "api": { "cost": 20, "success": true, "ms": 940 }
}
```

### 사이트 크롤

- **하는 일 / Purpose**: 같은 사이트를 너비 우선으로 따라가며 본문을 모읍니다. REST `POST /rest/web_crawl`, 성공 페이지 1건당 5P / 5P per successful page (0P for failures).
- **필수 입력 / Required input**: `url`.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/web_crawl \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","limit":10,"max_depth":1,"include_paths":["/news/"]}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 탐색을 시작할 페이지 주소. | Start URL. |
| `limit` | integer | 선택 / Optional | 모을 페이지 수(1~100, 기본 20). | Max pages (1~100, default 20). |
| `max_depth` (`maxDepth`) | integer | 선택 / Optional | 따라갈 깊이(0~3, 기본 1). | Crawl depth (0~3, default 1). |
| `include_paths` (`includePaths`) | array | 선택 / Optional | 포함할 경로 패턴(문자열 또는 정규식). | Path patterns to include (text or regex). |
| `exclude_paths` (`excludePaths`) | array | 선택 / Optional | 제외할 경로 패턴. | Path patterns to exclude. |
| `ignore_query_parameters` (`ignoreQueryParameters`) | boolean | 선택 / Optional | 쿼리 문자열을 무시하고 같은 URL 로 봅니다. | Treat URLs with different queries as one. |
| `allow_external_links` (`allowExternalLinks`) | boolean | 선택 / Optional | 외부 도메인 링크도 따라갑니다(기본 false). | Follow external links (default false). |
| `delay` | integer | 선택 / Optional | 페이지 사이 대기(0~3000ms). | Delay between pages (0~3000ms). |
| `timeout` (`timeout_ms`) | integer | 선택 / Optional | 전체 시간 상한(5000~120000ms, 기본 60000). | Total deadline (5000~120000ms, default 60000). |
| `formats` · `only_main_content` · `max_age_ms` · `max_chars` · `actions` · `mobile` 등 | - | 선택 / Optional | `web_scrape` 와 같은 수집 옵션. | Same scrape options as `web_scrape`. |

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "start_url": "https://example.com/",
    "pages": [
      {
        "url": "https://example.com/",
        "title": "예시 사이트",
        "markdown": "# 본문 ...",
        "status_code": 200,
        "elapsed_ms": 420
      }
    ],
    "total": 1,
    "failed": [],
    "failed_count": 0,
    "truncated": false,
    "timed_out": false
  },
  "api": { "cost": 5, "success": true, "ms": 1840 }
}
```

**응답 필드 / Response fields**

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data.pages` | array | 성공한 페이지의 `url`·`title`·`markdown`·`status_code`·`elapsed_ms`. | Successful pages with content. |
| `data.total` | integer | 성공 페이지 수. 과금 단위입니다. | Successful page count; billing unit. |
| `data.failed` · `failed_count` | array · integer | 실패한 URL 과 오류 코드(과금 없음). | Failed URLs and codes (not billed). |
| `data.truncated` · `timed_out` | boolean | 페이지 수 상한 또는 시간 상한으로 끝났는지. | Whether stopped by limit or deadline. |

### 여러 URL 배치 수집

- **하는 일 / Purpose**: URL 목록을 한 번에 수집합니다. REST `POST /rest/web_batch_scrape`, 성공 URL 1건당 10P / 10P per successful URL.
- **필수 입력 / Required input**: `urls`(1~50개).

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/web_batch_scrape \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls":["https://example.com/a","https://example.com/b"],"formats":["markdown"]}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `urls` | array | 필수 / Required | 가져올 페이지 주소 배열(1~50개). | URLs to scrape (1~50). |
| `formats` · `only_main_content` · `max_age_ms` · `actions` · `mobile` 등 | - | 선택 / Optional | `web_scrape` 와 같은 수집 옵션. | Same scrape options as `web_scrape`. |

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "total": 2,
    "completed": 2,
    "pages": [
      { "success": true, "url": "https://example.com/a", "title": "A", "markdown": "# A ..." },
      { "success": true, "url": "https://example.com/b", "title": "B", "markdown": "# B ..." }
    ]
  },
  "api": { "cost": 20, "success": true, "ms": 2410 }
}
```

### Firecrawl · 옛 작업 호환 / Compatibility

- `firecrawlMap(url, options)` · `firecrawlCrawl(options)` · `firecrawlBatchScrape(options)` — `POST /rest/v1/*`(`/rest/v2/*`) 동기 응답. `async: true` 로 접수한 작업은 `getWebJob(job_id)` 로 조회합니다.
- `getWebJob(job_id)` — 과거 접수형(`web_jobs`) 작업의 상태·결과 조회(`GET /rest/web_jobs/status?job_id=`), 과금 없음.

**오류 / Errors**

| 코드 Code | 의미 | Meaning |
| --- | --- | --- |
| `WEB_INPUT_INVALID` | `url`·`urls` 등 입력 형식 오류. | Invalid `url` or `urls`. |
| `WEB_CRAWL_FAILED` | 크롤 전체 실패(0P). | Crawl failed (0P). |
| `INSUFFICIENT_POINTS` | 포인트 부족. | Not enough points. |
