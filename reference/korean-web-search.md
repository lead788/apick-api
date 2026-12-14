# 한국어 웹 검색 (Korean web search)

**네이버·다음·구글을 한 번에 검색하고 사이트 안 검색까지 하는 동기 API.**

**Search Naver, Daum and Google at once, then search inside a site — synchronously.**

이 문서는 [`apick-api`](https://www.npmjs.com/package/apick-api) 사용자를 위한 상품별 사용법입니다. SDK 메서드와 REST 호출, 입력값(한·영), 응답 샘플, 응답 필드, 오류를 한곳에 정리했습니다. / Per-product usage for [`apick-api`](https://www.npmjs.com/package/apick-api): the SDK method, the REST call, inputs (Korean and English), a sample response, response fields and errors.

> 샘플 응답은 개발가이드의 가상 예시이며 개인정보·인증키 모양은 가렸습니다. 실제 값은 조회 대상과 계정에 따라 다릅니다. / Sample responses are fictional examples from the developer guide with personal data and keys masked. Real values depend on the target and your account.

## SDK 메서드 / SDK methods

```js
import { ApickClient } from 'apick-api';
const apick = new ApickClient(process.env.APICK_API_KEY);
```

| 기능 Function | SDK 메서드 Method | REST |
| --- | --- | --- |
| 여러 검색엔진 통합 검색 / Multi-engine search | `apick.webSearch()` | `POST /rest/web_search` |
| 사이트 안 검색 / Search inside a site | `apick.webSiteSearch()` | `POST /rest/web_site_search` |
| Firecrawl 검색 호환 / Firecrawl-compatible search | `apick.firecrawlSearch()` | `POST /rest/v1/search` · `POST /rest/v2/search` |
| Jina Search 호환 / Jina Search compatible | `apick.jinaSearch()` | `GET /rest/s/<query>` · `GET /rest/jina/search?q=` |

메서드의 인자 형태는 [`apick-api` README](../README.md)의 해당 항목을 확인하세요. / See the matching entry in the [`apick-api` README](../README.md) for the exact argument shape.

## 사용법 / Usage

함수마다 호출 방법, 입력값(한국어·영어 설명), 응답 샘플, 응답 필드, 오류를 정리했습니다. / For each function: how to call it, inputs (Korean and English descriptions), a sample response, response fields and errors.

### 여러 검색엔진 통합 검색

- **하는 일 / Purpose**: 네이버·다음·구글을 한 번에 검색해 제목·링크·스니펫을 요청 안에서 돌려줍니다. REST `POST /rest/web_search`, 건당 20P, 결과가 없으면 0P / 20P per query, 0P when empty.
- **필수 입력 / Required input**: `query`.
- **동기 응답 / Synchronous**: 응답의 `data.total`·`data.data` 에 결과가 바로 담깁니다.

**REST 호출 예 / REST example**

```bash
curl -X POST https://apick.app/rest/web_search \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query":"에이픽","sources":["naver","google"],"limit":10}'
```

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `query` | string | 필수 / Required | 검색어(한글 가능, 1~200자). | Search query (Korean allowed, 1~200 chars). |
| `sources` | array | 선택 / Optional | `naver`·`daum`·`google` 중 선택(기본 셋 다). | One or more of `naver`, `daum`, `google` (default: all). |
| `limit` | integer | 선택 / Optional | 결과 수(1~30, 기본 10). | Result count (1~30, default 10). |
| `site` | string | 선택 / Optional | 특정 사이트로 좁히는 도메인(예: `gov.kr`). | Restrict results to a domain (e.g. `gov.kr`). |

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "query": "에이픽",
    "total": 1,
    "data": [
      {
        "url": "https://example.com/news/1",
        "title": "예시 뉴스 제목",
        "description": "검색 결과 설명 ...",
        "source": "naver",
        "source_label": "네이버"
      }
    ],
    "results": [
      {
        "url": "https://example.com/news/1",
        "title": "예시 뉴스 제목",
        "description": "검색 결과 설명 ...",
        "source": "naver",
        "source_label": "네이버"
      }
    ],
    "errors": []
  },
  "api": { "cost": 20, "success": true, "ms": 1240 }
}
```

**응답 필드 / Response fields**

| 필드 Field | 타입 Type | 설명 | Description |
| --- | --- | --- | --- |
| `data.query` | string | 요청한 검색어. | The query that was searched. |
| `data.total` | integer | 결과 수. 0이면 과금하지 않습니다. | Result count; 0 means no charge. |
| `data.data` · `data.results` | array | `url`·`title`·`description`·`source`·`source_label` 목록. | Result items. |
| `data.errors` | array | 일부 소스가 실패하거나 결과가 없을 때의 코드. | Codes for failed or empty sources. |

### 사이트 안 검색

- **하는 일 / Purpose**: 사이트 첫 화면에서 `search` 문자열이 있는 페이지를 찾아 본문을 가져옵니다. REST `POST /rest/web_site_search`, 건당 80P / 80P.
- **필수 입력 / Required input**: `url`, `search`.

**입력값 / Parameters**

| 이름 Name | 타입 Type | 필수 Required | 설명 | Description |
| --- | --- | --- | --- | --- |
| `url` | string | 필수 / Required | 사이트 첫 화면 주소. | Site start URL. |
| `search` | string | 필수 / Required | 찾을 문자열. | Text to search for. |
| `limit` | integer | 선택 / Optional | 본문을 가져올 페이지 수(1~10, 기본 3). | Pages to fetch (1~10, default 3). |

**응답 샘플 / Sample response**

```json
{
  "data": {
    "success": true,
    "title": "페이지 제목",
    "markdown": "# 본문 ...",
    "metadata": { "description": "설명", "lang": "ko" }
  },
  "api": { "cost": 80, "success": true, "ms": 1240 }
}
```

### Firecrawl · Jina 호환 / Compatibility

- `firecrawlSearch({ query, limit })` — `POST /rest/v1/search`·`/rest/v2/search`, 동기 응답. `sources`·`tbs`·`location` 등 Firecrawl 검색 옵션을 받습니다.
- `jinaSearch('질의', { limit })` — `GET /rest/s/<질의>` 또는 `GET /rest/jina/search?q=질의`. Jina Search 와 같은 결과 목록을 돌려줍니다.

**오류 / Errors**

| 코드 Code | 의미 | Meaning |
| --- | --- | --- |
| `WEB_SEARCH_EMPTY` | 모든 소스에서 결과가 0건(`errors` 에 남음, 0P). | No results from any source (in `errors`, 0P). |
| `WEB_INPUT_INVALID` | 검색어·인자 형식 오류. | Invalid query or parameter. |
| `INSUFFICIENT_POINTS` | 포인트 부족. | Not enough points. |
