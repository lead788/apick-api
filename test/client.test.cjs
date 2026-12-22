'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {
	ApickClient,
	ApickApiError,
	ApickBinaryResult,
	SERVICES,
	TTS_VOICE_IDS,
	AUTH_PROVIDERS,
	GOV24_BUNDLE_PRODUCTS,
	NPS_BUNDLE_PRODUCTS,
	HOMETAX_BUNDLE_PRODUCTS,
	HOMETAX_BIZ_BUNDLE_PRODUCTS,
	EFINE_BUNDLE_PRODUCTS
} = require('../src/index.cjs');

function jsonResponse(body, options) {
	return new Response(JSON.stringify(body), {
		status: options && options.status || 200,
		headers: { 'content-type': 'application/json' }
	});
}

for (const [method, endpoint] of [['bidNotice', '/rest/bid_notice'], ['bidAward', '/rest/bid_award']]) {
	test(`${method} preserves bid notice numbers in the outgoing form`, async () => {
		const requests = [];
		const client = new ApickClient({
			apiKey: 'test-key', baseUrl: 'https://api.example.test',
			fetch: async (url, options) => {
				requests.push({ url, method: options.method, body: Object.fromEntries(options.body) });
				return jsonResponse({ data: {}, api: { success: true } });
			}
		});
		const numbers = ['R26BK01469289', 'R25BK00932003', '20240112345', '00000123456',
			'aB00123', '0', '12345678901234567890', 'A1234567890123456789'];
		for (const bidNtceNo of numbers) {
			const options = Object.freeze({ bizType: '공사', bidNtceNo, pageNo: 2 });
			await client[method](options);
		}
		assert.deepEqual(requests, numbers.map(bidNtceNo => ({
			url: `https://api.example.test${endpoint}`, method: 'POST',
			body: { bizType: '공사', bidNtceNo, pageNo: '2' }
		})));
	});

	test(`${method} rejects invalid bid notice numbers before fetch`, () => {
		let calls = 0;
		const client = new ApickClient({
			apiKey: 'test-key', baseUrl: 'https://api.example.test',
			fetch: async () => {
				calls += 1;
				return jsonResponse({ data: {}, api: { success: true } });
			}
		});
		const invalid = ['', ' ', 'ABC', 'abc', '---', 'R26BK01469289-000', '20240112345-00',
			'2024-01-12345', 'R26 BK01469289', ' R26BK01469289', 'R26BK01469289 ',
			'R26BK01469289\n', 'R26BK\t01469289', 'R26BK01469289\u0000',
			'Ｒ26BK01469289', '공고20240112345', '１２３', 'R26BK01469289/1',
			'20240112345?x=1', null, 20240112345, false, [], {}, new String('20240112345')];
		for (const bidNtceNo of invalid) {
			assert.throws(() => client[method]({ bidNtceNo, startDate: '20261001', endDate: '20261022' }),
				{ name: 'TypeError', message: /bidNtceNo/ }, `input: ${JSON.stringify(bidNtceNo)}`);
			assert.equal(calls, 0);
		}
		for (const bidNtceNo of ['1'.repeat(21), 'A' + '1'.repeat(20)]) {
			assert.throws(() => client[method]({ bidNtceNo }),
				{ name: 'RangeError', message: /bidNtceNo.*20/ });
			assert.equal(calls, 0);
		}
	});

	test(`${method} omits absent bid notice numbers for date queries`, async () => {
		const bodies = [];
		const client = new ApickClient({
			apiKey: 'test-key', baseUrl: 'https://api.example.test',
			fetch: async (url, options) => {
				bodies.push(Object.fromEntries(options.body));
				return jsonResponse({ data: {}, api: { success: true } });
			}
		});
		const dates = { startDate: '20261001', endDate: '20261022' };
		await client[method](dates);
		await client[method]({ ...dates, bidNtceNo: undefined });
		assert.deepEqual(bodies, [dates, dates]);
	});
}

test('vehicle free-text queries preserve all supplied constraints and zero-cost results', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { 추천: { 자동선택: false, 대안: [] } }, api: { success: true, cost: 0 } });
	} });
	await client.vehicleModelInfo({ model: '파나메라 gts 4인승 19년식' });
	await client.vehicleModelInfo({ model: 'PANAMERA GTS 19년', modelYear: '19', trim: 'GTS' });
	assert.equal(requests[0].url, 'https://api.example.test/rest/vehicle_model_info');
	assert.deepEqual(requests[0].body, { model: '파나메라 gts 4인승 19년식' });
	assert.deepEqual(requests[1].body, { model: 'PANAMERA GTS 19년', modelYear: '19', trim: 'GTS' });
});

test('vehicleCatalog sends brand-only and paging filters and validates limits before calling', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { 차량목록: [], 총건수: 0 }, api: { success: true, cost: 0 } });
	} });
	await client.vehicleCatalog({ maker: '테슬라', limit: 10000 });
	await client.vehicleCatalog({ model: '그랜', tireOnly: true, offset: 1000 });
	assert.equal(requests[0].url, 'https://api.example.test/rest/vehicle_catalog');
	assert.deepEqual(requests[0].body, { maker: '테슬라', limit: '10000' });
	assert.deepEqual(requests[1].body, { model: '그랜', tireOnly: 'true', offset: '1000' });
	await client.vehicleCatalog({ specId: 13564 });
	assert.deepEqual(requests[2].body, { specId: '13564' });
	assert.throws(() => client.vehicleCatalog({ specId: 0 }), RangeError);
	assert.throws(() => client.vehicleCatalog({ specId: 1.5 }), RangeError);
	assert.throws(() => client.vehicleCatalog({ limit: 10001 }), RangeError);
	assert.throws(() => client.vehicleCatalog({ tireOnly: 'yes' }), TypeError);
	assert.equal(requests.length, 3);
});

test('exports a focused catalog of 563 named services', () => {
	assert.equal(Object.keys(SERVICES).length, 563);
	for (const name of Object.keys(SERVICES)) {
		assert.equal(typeof ApickClient.prototype[name], 'function');
		assert.match(SERVICES[name].endpoint, /^\/rest\//);
	}
});

test('web data services send JSON and map camelCase options to snake_case', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, method: options.method, type: options.headers['Content-Type'], body: options.body ? JSON.parse(options.body) : null });
		return jsonResponse({ data: { ok: true }, api: { success: true, cost: 30 } });
	} });
	await client.webScrape({ url: 'https://example.com/a', formats: ['markdown'], onlyMainContent: true, maxAgeMs: 0 });
	await client.webReader('https://example.com/b', { format: 'text' });
	await client.webDiff({ url: 'https://example.com/c', previousText: 'before', currentText: 'after' });
	await client.webExtract({ url: 'https://example.com/d', schema: { title: 'h1' }, prompt: '제목' });
	await client.webSearch({ query: '에이픽', sources: ['naver', 'google'], limit: 10 });
	await client.webBatchScrape({ urls: ['https://example.com/e', 'https://example.com/f'], formats: ['markdown'] });
	await client.getWebJob('job-123');
	assert.equal(requests[0].url, 'https://api.example.test/rest/web_scrape');
	assert.equal(requests[0].type, 'application/json');
	assert.deepEqual(requests[0].body, { url: 'https://example.com/a', formats: ['markdown'], only_main_content: true, max_age_ms: 0 });
	assert.deepEqual(requests[1].body, { url: 'https://example.com/b', format: 'text' });
	assert.deepEqual(requests[2].body, { url: 'https://example.com/c', previous_text: 'before', current_text: 'after' });
	assert.deepEqual(requests[3].body, { url: 'https://example.com/d', schema: { title: 'h1' }, prompt: '제목' });
	assert.deepEqual(requests[4].body, { query: '에이픽', sources: ['naver', 'google'], limit: 10 });
	assert.deepEqual(requests[5].body, { urls: ['https://example.com/e', 'https://example.com/f'], formats: ['markdown'] });
	assert.equal(requests[6].url, 'https://api.example.test/rest/web_jobs/status?job_id=job-123');
	assert.equal(requests[6].method, 'GET');
	assert.throws(() => client.webReader('ftp://example.com/a'), TypeError);
	assert.throws(() => client.webExtract({ url: 'https://example.com/a', schema: [] }), TypeError);
	assert.throws(() => client.webSearch({ query: 'x', sources: ['bing'] }), RangeError);
});

test('firecrawl and jina compatible methods call the compat endpoints synchronously', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, method: options.method, body: options.body ? JSON.parse(options.body) : null });
		return jsonResponse({ success: true, data: { markdown: '# ok' } });
	} });
	await client.firecrawlScrape({ url: 'https://example.com/a', formats: ['markdown'], actions: [{ type: 'click', selector: '#more' }], mobile: true });
	await client.firecrawlSearch({ query: '에이픽', limit: 5 });
	await client.firecrawlExtract({ urls: ['https://example.com/b'], prompt: '가격만' });
	await client.jinaReader('https://example.com/c', { format: 'text' });
	await client.jinaSearch('에이픽', { limit: 3 });
	assert.equal(requests[0].url, 'https://api.example.test/rest/v1/scrape');
	assert.deepEqual(requests[0].body, { url: 'https://example.com/a', formats: ['markdown'], actions: [{ type: 'click', selector: '#more' }], mobile: true });
	assert.equal(requests[1].url, 'https://api.example.test/rest/v1/search');
	assert.deepEqual(requests[1].body, { query: '에이픽', limit: 5 });
	assert.equal(requests[2].url, 'https://api.example.test/rest/v1/extract');
	assert.deepEqual(requests[2].body, { urls: ['https://example.com/b'], prompt: '가격만' });
	assert.equal(requests[3].url, 'https://api.example.test/rest/r/https://example.com/c?format=text');
	assert.equal(requests[3].method, 'GET');
	assert.equal(requests[4].url, 'https://api.example.test/rest/jina/search?q=' + encodeURIComponent('에이픽') + '&limit=3');
	assert.throws(() => client.firecrawlExtract({ url: 'https://example.com/d' }), TypeError);
});

test('llms.txt·deep research·html input and new compat endpoints', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, method: options.method, body: options.body ? JSON.parse(options.body) : null });
		return jsonResponse({ success: true, data: { markdown: '# ok' } });
	} });
	await client.webLlmstxt('https://example.com', { maxUrls: 3, showFullText: true });
	await client.webResearch('최저임금', { maxUrls: 4, maxDepth: 2, analysisPrompt: '표로' });
	await client.webScrape({ html: '<h1>안녕하세요 반갑습니다</h1>', blockAds: true, removeSelector: '.ad' });
	await client.webSearch({ query: '에이픽', withContent: true, scrapeLimit: 2 });
	await client.jinaReaderPost({ html: '<p>본문</p>' });
	await client.firecrawlLlmstxt({ url: 'https://example.com', maxUrls: 2 });
	await client.firecrawlDeepResearch({ query: '질문', maxDepth: 1 });
	await client.jinaDeepSearch('질문');
	assert.equal(requests[0].url, 'https://api.example.test/rest/web_llmstxt');
	assert.deepEqual(requests[0].body, { url: 'https://example.com', max_urls: 3, show_full_text: true });
	assert.equal(requests[1].url, 'https://api.example.test/rest/web_research');
	assert.deepEqual(requests[1].body, { query: '최저임금', max_urls: 4, max_depth: 2, analysis_prompt: '표로' });
	assert.deepEqual(requests[2].body, { html: '<h1>안녕하세요 반갑습니다</h1>', block_ads: true, remove_selector: '.ad' });
	assert.deepEqual(requests[3].body, { query: '에이픽', with_content: true, scrape_limit: 2 });
	assert.equal(requests[4].url, 'https://api.example.test/rest/r');
	assert.equal(requests[5].url, 'https://api.example.test/rest/v2/llmstxt');
	assert.equal(requests[6].url, 'https://api.example.test/rest/v2/deep-research');
	assert.equal(requests[7].url, 'https://api.example.test/rest/deepsearch/v1/chat/completions');
	assert.deepEqual(requests[7].body.messages, [{ role: 'user', content: '질문' }]);
	assert.throws(() => client.webScrape({}), TypeError);
	assert.throws(() => client.jinaReaderPost({}), TypeError);
});

test('keeps the API key out of enumerable client state', () => {
	const client = new ApickClient({ apiKey: 'private-test-key', fetch: async () => {} });
	assert.deepEqual(Object.keys(client), []);
	assert.doesNotMatch(JSON.stringify(client), /private-test-key/);
});

test('image quality is validated and repeated requests are never deduplicated', async () => {
	const bodies = [];
	const client = new ApickClient({ apiKey:'key', baseUrl:'https://api.example.test', fetch:async (url, options) => {
		bodies.push(Object.fromEntries(options.body));
		return jsonResponse({data:{request_id:'b'.repeat(32),image_count:1,images:[]},api:{success:true,cost:40}});
	}});
	for (const quality of ['basic','advanced','premium']) await client.generateImages('x', { quality });
	assert.deepEqual(bodies.map(body => body.quality), ['basic','advanced','premium']);
	await client.generateImages('x');
	assert.equal(Object.hasOwn(bodies.at(-1), 'quality'), false);
	await client.generateImages('x', { idempotencyKey:'short' });
	assert.equal(Object.hasOwn(bodies.at(-1), 'idempotency_key'), false);
	await assert.rejects(client.generateImages('x', { quality:'low' }), /quality must be one of/);
});

test('supports synchronous and batch image contracts without provider options', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey:'key', baseUrl:'https://api.example.test', fetch:async (url, options) => {
		requests.push({url,options});
		if (url.endsWith('/images/0')) return new Response(new Uint8Array([1,2,3]), {status:200,headers:{'content-type':'image/png'}});
		return jsonResponse({data:url.includes('/jobs/')?{job_id:'a'.repeat(32),status:'waiting',requested_count:20}:{request_id:'b'.repeat(32),image_count:1,images:[]},api:{success:true,cost:0}});
	}});
	await client.generateImages('제품 사진', { imageCount:1, outputFormat:'webp', quality:'advanced', idempotencyKey:'image-test-0001' });
	await client.createImageGenerationJob('커버 시안', { imageCount:20 });
	await client.getImageJob('a'.repeat(32));
	const binary=await client.downloadImageJobImage('a'.repeat(32),0);
	assert.equal(binary.contentType,'image/png');
	assert.equal(requests[0].url,'https://api.example.test/rest/image-generation/generate');
	assert.deepEqual(Object.fromEntries(requests[0].options.body),{prompt:'제품 사진',image_count:'1',size:'1024x1024',output_format:'webp',background:'auto',quality:'advanced'});
	assert.equal(requests[0].options.headers['Content-Type'], undefined);
	assert.equal(requests[1].url,'https://api.example.test/rest/image-generation/jobs/generate');
	assert.equal(requests[2].options.method,'GET');
	await assert.rejects(client.generateImages('x',{imageCount:5}),/imageCount must not exceed 4/);
	await assert.rejects(client.generateImages('x',{count:1}),/count is not a supported image option/);
	await assert.rejects(client.generateImages('x',{outputCompression:80}),/outputCompression is not a supported image option/);
	await assert.rejects(client.generateImages('x',{size:'2560x1440'}),/size must be one of/);
	await assert.rejects(client.generateImages('x',{model:'hidden'}),/not a supported image option/);
	await assert.rejects(client.generateImages('x',{quality:'high'}),/quality must be one of: basic, advanced, premium/);
	await client.generateImages('가'.repeat(28_000));
	await assert.rejects(client.generateImages('가'.repeat(28_001)),/28000/);
	assert.equal(typeof client.cancelImageJob, 'undefined');
	await client.editImages(Uint8Array.from([1]), '손잡이 색상 변경', {
		filename:'source.webp', contentType:'image/webp'
	});
	assert.equal(requests[5].url,'https://api.example.test/rest/image-generation/edit');
	assert.ok(requests[5].options.body instanceof FormData);
	assert.equal(requests[5].options.body.get('image').name,'source.webp');
	assert.equal(requests[5].options.body.has('mask'),false);
	await client.generateImages('구도를 유지하고 여름 분위기로', {
		referenceImage:Uint8Array.from([1]), referenceFilename:'reference.png', referenceContentType:'image/png'
	});
	assert.ok(requests[6].options.body instanceof FormData);
	assert.equal(requests[6].options.body.get('reference_image').name,'reference.png');
	await assert.rejects(client.editImages(Uint8Array.from([1]), '편집', {
		filename:'source.png', contentType:'image/png', mask:Uint8Array.from([2])
	}), /mask is not a supported image option/);
});

test('normalizes business numbers and returns data with billing metadata', async () => {
	let request;
	const client = new ApickClient({
		apiKey: 'private-test-key',
		baseUrl: 'https://api.example.test',
		fetch: async (url, options) => {
			request = { url, options };
			return jsonResponse({
				data: { company: 'APICK', success: 1 },
				api: { success: true, cost: 30, ms: 42, pl_id: 7 }
			});
		}
	});

	const result = await client.businessDetails('439-87-00761');
	assert.equal(request.url, 'https://api.example.test/rest/biz_detail');
	assert.equal(request.options.headers.Authorization, 'Bearer private-test-key');
	assert.deepEqual(Object.fromEntries(request.options.body), { biz_no: '4398700761' });
	assert.deepEqual(result.data, { company: 'APICK', success: 1 });
	assert.deepEqual(result.meta, { cost: 30, durationMs: 42 });
});

test('preserves null metadata when the API omits billing headers', async () => {
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async () => jsonResponse({ data: { valid: true }, api: { success: true } })
	});
	const result = await client.validateEmail('sample@example.com');
	assert.deepEqual(result.meta, { cost: null, durationMs: null });
});

test('maps authentication and business errors to ApickApiError', async (context) => {
	await context.test('HTTP authentication error', async () => {
		const client = new ApickClient({
			apiKey: 'bad-key',
			fetch: async () => jsonResponse({ result: { error: '유효하지 않은 API키 입니다.', error_code: 'INVALID_API_KEY' }, api: { success: false, cost: 0 } }, { status: 401 })
		});
		await assert.rejects(client.dnsLookup('apick.app'), (error) => {
			assert.ok(error instanceof ApickApiError);
			assert.equal(error.code, 'APICK_AUTH_ERROR');
			assert.equal(error.status, 401);
			assert.equal(error.serviceCode, 'INVALID_API_KEY');
			return true;
		});
	});

	await context.test('HTTP 200 service error', async () => {
		const client = new ApickClient({
			apiKey: 'key',
			fetch: async () => jsonResponse({ data: { error: 'No result' }, api: { success: true } })
		});
		await assert.rejects(client.whois('invalid'), /No result/);
	});
});

test('redacts the API key from network error messages', async () => {
	const client = new ApickClient({
		apiKey: 'private-test-key',
		fetch: async () => { throw new Error('request failed with private-test-key'); }
	});
	await assert.rejects(client.geolocate('apick.app'), (error) => {
		assert.equal(error.code, 'APICK_NETWORK_ERROR');
		assert.doesNotMatch(error.message, /private-test-key/);
		return true;
	});
});

test('returns binary results with headers and bytes', async () => {
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async () => new Response(Uint8Array.from([1, 2, 3]), {
			status: 200,
			headers: {
				'content-type': 'application/pdf',
				'content-disposition': 'attachment; filename="output.pdf"',
				cost: '10',
				ms: '25'
			}
		})
	});
	const result = await client.htmlToPdf('<h1>Test</h1>');
	assert.ok(result instanceof ApickBinaryResult);
	assert.equal(result.filename, 'output.pdf');
	assert.equal(result.contentType, 'application/pdf');
	assert.deepEqual([...result.bytes], [1, 2, 3]);
	assert.deepEqual(result.meta, { cost: 10, durationMs: 25 });
	assert.equal(result.jobId, undefined);
	assert.deepEqual(Object.keys(result), ['bytes', 'contentType', 'filename', 'meta']);
});

test('implements processing cancellation and the one-time MP3 TTS Jobs contract', async () => {
	assert.equal(TTS_VOICE_IDS.length, 14);
	assert.ok(!TTS_VOICE_IDS.includes('v2_f_teen_01'));
	assert.ok(!TTS_VOICE_IDS.includes('v2_ann_f_30s_01'));
	assert.ok(TTS_VOICE_IDS.includes('v2_f_young_01'));
	assert.ok(TTS_VOICE_IDS.includes('v2_m_senior_01'));
	const requests = [];
	const jobId = 'a'.repeat(32);
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, options });
			if (url.endsWith('/result')) return new Response(Uint8Array.from([255, 251, 144, 0]), {
				status: 200,
				headers: { 'content-type': 'audio/mpeg', 'content-disposition': `attachment; filename="${jobId}.mp3"` }
			});
			if (url.endsWith('/subtitles')) return new Response('[Script Info]\n[Events]\n', {
				status: 200,
				headers: { 'content-type': 'text/plain; charset=utf-8', 'content-disposition': `attachment; filename="${jobId}.ass"` }
			});
			if (url.endsWith('/cancel')) return jsonResponse({ data: { job_id: jobId, status: 'cancelled' }, api: { success: true, cost: 0 } });
			if (url.endsWith('/' + jobId)) return jsonResponse({ data: { job_id: jobId, status: 'processing', result_available: false }, api: { success: true, cost: 0 } });
			return jsonResponse({ data: { job_id: jobId, status: 'waiting', voice_id: 'Kore', character_count: 14 }, api: { success: true, cost: 10 } }, { status: 202 });
		}
	});
	const created = await client.createTtsJob('오늘의 이야기를 시작합니다.', { voiceId: 'Kore' });
	assert.equal(created.data.status, 'waiting');
	assert.equal(created.meta.cost, 10);
	assert.deepEqual(JSON.parse(requests[0].options.body), { voice_id: 'Kore', text: '오늘의 이야기를 시작합니다.' });
	assert.equal((await client.getTtsJob(jobId)).data.status, 'processing');
	assert.equal(requests[1].options.method, 'GET');
	assert.equal(requests[1].options.body, undefined);
	assert.equal((await client.cancelTtsJob(jobId)).data.status, 'cancelled');
	assert.ok(requests[2].url.endsWith('/rest/tts/jobs/' + jobId + '/cancel'));
	assert.equal(requests[2].options.method, 'POST');
	const mp3 = await client.downloadTtsResult(jobId);
	assert.ok(mp3 instanceof ApickBinaryResult);
	assert.equal(mp3.filename, jobId + '.mp3');
	assert.equal(mp3.contentType, 'audio/mpeg');
	assert.deepEqual([...mp3.bytes], [255, 251, 144, 0]);
	const subtitles = await client.downloadTtsSubtitles(jobId);
	assert.ok(subtitles instanceof ApickBinaryResult);
	assert.equal(subtitles.filename, jobId + '.ass');
	assert.equal(subtitles.contentType, 'text/plain');
	assert.match(new TextDecoder().decode(subtitles.bytes), /\[Events\]/);
	assert.throws(() => client.createTtsJob('hello', { voiceId: 'v2_ann_m_30s_01' }), /voiceId/);
	assert.throws(() => client.getTtsJob('bad-id'), /jobId/);
});

test('uploads OCR images as multipart form data', async () => {
	let request;
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			request = { url, options };
			return jsonResponse({ data: { result: { full_text: 'hello' }, success: 1 }, api: { success: true } });
		}
	});
	const result = await client.ocr(Uint8Array.from([137, 80, 78, 71]), {
		filename: 'scan.png',
		contentType: 'image/png'
	});
	assert.ok(request.options.body instanceof FormData);
	assert.equal(request.options.headers['Content-Type'], undefined);
	assert.equal(request.options.body.get('image').name, 'scan.png');
	assert.equal(result.data.result.full_text, 'hello');
});

test('faceSimilarity and readBusinessDocument upload the documented multipart fields', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, options });
			return jsonResponse({ data: { similarity: 0.62, is_match: true, level: '높음', success: 1 }, api: { success: true, cost: 10 } });
		}
	});
	const png = Uint8Array.from([137, 80, 78, 71]);
	const one = await client.faceSimilarity(png, new Blob([png], { type: 'image/jpeg' }), { filename: 'id.png', contentType: 'image/png', threshold: 0.5 });
	assert.equal(one.data.level, '높음');
	let body = requests[0].options.body;
	assert.ok(requests[0].url.endsWith('/rest/face_similarity'));
	assert.equal(body.get('image').name, 'id.png');
	assert.ok(body.get('compare_image'));
	assert.equal(body.get('compare_image1'), null);
	assert.equal(body.get('threshold'), '0.5');
	await client.faceSimilarity(png, [new Blob([png], { type: 'image/png' }), new Blob([png], { type: 'image/webp' })], { contentType: 'image/png' });
	body = requests[1].options.body;
	assert.equal(body.get('compare_image'), null);
	assert.ok(body.get('compare_image1'));
	assert.ok(body.get('compare_image2'));
	assert.equal(body.get('threshold'), null);
	await assert.rejects(() => client.faceSimilarity(png, [], { contentType: 'image/png' }), /compareImages is required/);
	await assert.rejects(() => client.faceSimilarity(png, new Array(11).fill(new Blob([png], { type: 'image/png' })), { contentType: 'image/png' }), /at most 10/);
	await assert.rejects(() => client.faceSimilarity(png, new Blob([png], { type: 'image/png' }), { contentType: 'image/png', threshold: 0.9 }), /between 0.2 and 0.8/);
	await assert.rejects(() => client.faceSimilarity(png, new Blob([png], { type: 'image/gif' }), { contentType: 'image/png' }), /PNG, JPEG, WEBP and BMP/);

	await client.readBusinessDocument(png, { filename: 'biz.png', contentType: 'image/png', docType: 'ecommerce_registration', checkStatus: true, includeText: true });
	body = requests[2].options.body;
	assert.ok(requests[2].url.endsWith('/rest/business_doc_ocr'));
	assert.equal(body.get('image').name, 'biz.png');
	assert.equal(body.get('doc_type'), 'ecommerce_registration');
	assert.equal(body.get('check_status'), '1');
	assert.equal(body.get('include_text'), '1');
	await client.readBusinessDocument(png, { filename: 'biz.png', contentType: 'image/png' });
	body = requests[3].options.body;
	assert.equal(body.get('doc_type'), null);
	assert.equal(body.get('check_status'), null);
	await client.readBusinessDocument(png, { filename: 'reg.png', contentType: 'image/png', docType: 'corporate_registry' });
	assert.equal(requests[4].options.body.get('doc_type'), 'corporate_registry');
	await client.readBusinessDocument(png, { filename: 'seal.png', contentType: 'image/png', docType: 'seal_certificate' });
	assert.equal(requests[5].options.body.get('doc_type'), 'seal_certificate');
	await assert.rejects(() => client.readBusinessDocument(png, { contentType: 'image/png', docType: 'passport' }), /docType must be one of/);
	await assert.rejects(() => client.readBusinessDocument(png, { contentType: 'image/webp' }), /PNG and JPEG/);
	assert.equal(requests.length, 6);
});

test('uploads five identity masking services with the documented output contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, options });
			if (url.endsWith('/rest/hide_rrn')) return new Response(Uint8Array.from([137, 80, 78, 71]), { status: 200, headers: { 'content-type': 'image/png' } });
			return jsonResponse({ data: { result: { masked_image: 'aQ==' }, success: 1 }, api: { success: true, cost: 30 } });
		}
	});
	const input = Uint8Array.from([137, 80, 78, 71]);
	const binary = await client.maskResidentNumber(input, { type: 3, filename: 'id.png', contentType: 'image/png' });
	assert.ok(binary instanceof ApickBinaryResult);
	assert.equal(requests[0].options.body.get('type'), '3');
	for (const method of ['maskResidenceCard', 'maskPassport', 'maskIdCard', 'maskDriverLicense']) {
		const result = await client[method](input, { filename: 'id.png', contentType: 'image/png' });
		assert.equal(result.data.success, 1);
	}
	const addressMasked = await client.maskResidentNumber(input, { type: 4, filename: 'id.png', contentType: 'image/png' });
	assert.ok(addressMasked instanceof ApickBinaryResult);
	assert.equal(requests.at(-1).options.body.get('type'), '4');
	assert.throws(() => client.maskResidentNumber(input, { type: 5, filename: 'id.png', contentType: 'image/png' }), /1, 2, 3, 4/);
});

test('documents three residence-card forms as masking-only without changing the endpoint', () => {
	const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
	for (const document of ['외국인등록증', '영주증', '외국국적동포 국내거소신고증']) {
		assert.match(read('README.md'), new RegExp(document));
		assert.match(read('docs/guide.ko.md'), new RegExp(document));
	}
	assert.match(read('docs/guide.en.md'), /masking and does not expand the alien registration card authenticity-check scope/);
	assert.equal(SERVICES.maskResidenceCard.endpoint, '/rest/identity_document_residence_card');
});

test('preserves identity service errors separately from the generic SDK error code', async () => {
	const client = new ApickClient({ apiKey: 'key', fetch: async () => jsonResponse({
		data: { success: 0, error: '글자를 읽지 못했습니다.', error_code: 'IDENTITY_TEXT_UNREADABLE' },
		api: { success: false, cost: 0 },
	}, { status: 422 }) });
	await assert.rejects(client.maskIdCard(Uint8Array.from([137, 80, 78, 71]), { filename: 'id.png', contentType: 'image/png' }), (error) => {
		assert.equal(error.code, 'APICK_API_ERROR');
		assert.equal(error.serviceCode, 'IDENTITY_TEXT_UNREADABLE');
		assert.equal(error.status, 422);
		assert.equal(error.toJSON().serviceCode, 'IDENTITY_TEXT_UNREADABLE');
		return true;
	});
});

test('aborts requests at the configured timeout', async () => {
	const client = new ApickClient({
		apiKey: 'key',
		timeoutMs: 5,
		fetch: async (url, options) => new Promise((resolve, reject) => {
			options.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
		})
	});
	await assert.rejects(client.validatePhone('01012341234'), (error) => {
		assert.equal(error.code, 'APICK_TIMEOUT');
		return true;
	});
});

test('implements the request/get simple-auth data product contract (employment)', async () => {
	assert.equal(AUTH_PROVIDERS.length, 13);
	assert.ok(AUTH_PROVIDERS.includes('kakao'));
	assert.ok(!AUTH_PROVIDERS.includes('payco'));
	const txId = 'b'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, options });
			if (url.endsWith('/rest/get_employment')) {
				return jsonResponse({
					data: {
						schemaVersion: '1.0', transactionId: txId, product: 'employment', status: 'SUCCESS',
						resultAvailable: true, charged: true, sources: [{ source: '건강보험 자격득실', type: 'employment', status: 'SUCCESS' }],
						message: '조회가 완료됐습니다.', success: 1, checkedAt: '2026-09-20T05:24:07+09:00',
						resultExpiresAt: '2026-09-21T05:24:07+09:00',
						result: { employment: { 재직상태: 'EMPLOYED', 현재사업장: '에이픽', 취득일: '20200101', 이력: [], 보험료연도: [], 보험료: [] } }
					},
					api: { success: true, cost: 120 }
				});
			}
			return jsonResponse({
				data: { schemaVersion: '1.0', transactionId: txId, product: 'employment', status: 'AUTH_REQUESTED',
					resultAvailable: false, charged: true, sources: [], message: '인증 대기중입니다.',
					expiresAt: '2026-09-20T05:24:07+09:00', success: 1, approvals: 1 },
				api: { success: true, cost: 20 }
			});
		}
	});
	const accepted = await client.requestEmployment({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', insuranceYears: 3 });
	assert.equal(accepted.data.status, 'AUTH_REQUESTED');
	assert.equal(accepted.meta.cost, 20);
	assert.deepEqual(Object.fromEntries(requests[0].options.body), {
		name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', insuranceYears: '3'
	});
	assert.ok(requests[0].url.endsWith('/rest/req_employment'));
	const result = await client.getEmployment(txId);
	assert.equal(result.data.status, 'SUCCESS');
	assert.equal(result.data.result.employment.재직상태, 'EMPLOYED');
	assert.equal(result.meta.cost, 120);
	assert.deepEqual(Object.fromEntries(requests[1].options.body), { transactionId: txId });
	assert.ok(requests[1].url.endsWith('/rest/get_employment'));
	assert.throws(() => client.requestEmployment({ name: '홍길동', birthDate: '1990-01-01', phone: '01011112222', authProvider: 'kakao' }), /birthDate/);
	assert.throws(() => client.requestEmployment({ name: '홍길동', birthDate: '19900101', phone: '021234567', authProvider: 'kakao' }), /phone/);
	assert.throws(() => client.requestEmployment({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'payco' }), /authProvider/);
	assert.throws(() => client.requestEmployment({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', insuranceYears: 4 }), /insuranceYears/);
	assert.throws(() => client.getEmployment('not-a-transaction-id'), /transactionId/);
});

test('Hometax products send an inline certificate instead of simple-auth fields', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'key', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { transactionId: 'c'.repeat(32), status: 'AUTH_COMPLETED' }, api: { success: true, cost: 20 } });
	} });
	const certFile = Buffer.from('cert-der');
	const keyFile = new Uint8Array([1, 2, 3]);
	const certificate = { certFile, keyFile, password: ' pass word ' };

	await client.requestPersonalIncome({ certificate, incomeYears: 2 });
	assert.ok(requests[0].url.endsWith('/rest/req_personal_income'));
	assert.deepEqual(requests[0].body, {
		cert_file: certFile.toString('base64'),
		key_file: Buffer.from(keyFile).toString('base64'),
		cert_password: ' pass word ',
		incomeYears: '2'
	});

	await client.requestIncomeAmountCert({ certificate: { certFile: 'Y2VydA==\n', keyFile: keyFile.buffer, password: 'pw' }, year: '2025' });
	assert.equal(requests[1].body.cert_file, 'Y2VydA==');
	assert.equal(requests[1].body.key_file, Buffer.from(keyFile).toString('base64'));
	assert.equal(requests[1].body.year, '2025');
	assert.equal(requests[1].body.name, undefined);

	await client.requestHometaxBizBundle({ certificate: { ...certificate, businessType: 'corporate' }, products: ['business_sales'], business_no: '1234567890', agreed: true });
	assert.equal(requests[2].body.business_type, 'corporate');
	assert.equal(requests[2].body.products, 'business_sales');
	assert.equal(requests[2].body.authProvider, undefined);

	await client.requestHometaxBundle({ certificate, products: ['personal_income'] });
	assert.ok(requests[3].body.cert_file);

	// 국세청 밖 상품은 서버를 부르기 전에 거절한다.
	assert.throws(() => client.requestEmployment({ certificate }), /only for National Tax Service/);
	assert.throws(() => client.requestNpsBundle({ certificate }), /only for National Tax Service/);
	assert.throws(() => client.requestResidentRegistration({ certificate, sido: '서울', sigungu: '종로구' }), /only for National Tax Service/);
	// 형식 오류도 서버를 부르지 않는다.
	assert.throws(() => client.requestPersonalIncome({ certificate: 'x' }), /certificate must be an object/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile, keyFile } }), /certificate.password/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile: 'not base64!', keyFile, password: 'pw' } }), /certificate.certFile/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile, keyFile: Buffer.alloc(0), password: 'pw' } }), /certificate.keyFile must not be empty/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile: Buffer.alloc(64 * 1024 + 1), keyFile, password: 'pw' } }), /must not exceed 65536 bytes/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile, keyFile, password: 'x'.repeat(65) } }), /must not exceed 64 characters/);
	assert.throws(() => client.requestPersonalIncome({ certificate: { certFile, keyFile, password: 'pw', businessType: 'company' } }), /personal or corporate/);
	assert.equal(requests.length, 4);
});

test('implements the remaining four simple-auth data products with product-specific options', async () => {
	const txId = 'c'.repeat(32);
	function fetchStub(assertBody) {
		const requests = [];
		return {
			requests,
			fetch: async (url, options) => {
				requests.push({ url, options });
				assertBody && assertBody(Object.fromEntries(options.body), url);
				return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
			}
		};
	}

	const income = fetchStub();
	const incomeClient = new ApickClient({ apiKey: 'key', fetch: income.fetch });
	await incomeClient.requestPersonalIncome({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'naver', incomeYears: 5 });
	assert.ok(income.requests[0].url.endsWith('/rest/req_personal_income'));
	assert.equal(income.requests[0].options.body.get('incomeYears'), '5');
	await incomeClient.getPersonalIncome(txId);
	assert.ok(income.requests[1].url.endsWith('/rest/get_personal_income'));
	assert.throws(() => incomeClient.requestPersonalIncome({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'naver', incomeYears: 6 }), /incomeYears/);

	const nps = fetchStub();
	const npsClient = new ApickClient({ apiKey: 'key', fetch: nps.fetch });
	await npsClient.requestNpsJoinHistory({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', from: '1988-01', to: '2026-09' });
	assert.ok(nps.requests[0].url.endsWith('/rest/req_nps_join_history'));
	assert.equal(nps.requests[0].options.body.get('from'), '1988-01');
	assert.equal(nps.requests[0].options.body.get('to'), '2026-09');
	await npsClient.getNpsJoinHistory(txId);
	assert.ok(nps.requests[1].url.endsWith('/rest/get_nps_join_history'));
	assert.throws(() => npsClient.requestNpsJoinHistory({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', from: '1988-1' }), /from/);

	const npsCert = fetchStub();
	const npsCertClient = new ApickClient({ apiKey: 'key', fetch: npsCert.fetch });
	await npsCertClient.requestNpsDeductionCert({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', years: 5 });
	assert.ok(npsCert.requests[0].url.endsWith('/rest/req_nps_deduction_cert'));
	assert.equal(npsCert.requests[0].options.body.get('years'), '5');
	await npsCertClient.getNpsDeductionCert(txId);
	assert.ok(npsCert.requests[1].url.endsWith('/rest/get_nps_deduction_cert'));
	assert.throws(() => npsCertClient.requestNpsDeductionCert({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', years: 6 }), /years/);

	const npsCareer = fetchStub();
	const npsCareerClient = new ApickClient({ apiKey: 'key', fetch: npsCareer.fetch });
	await npsCareerClient.requestNpsCareerHistory({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', from: '1988-01', to: '2026-09' });
	assert.ok(npsCareer.requests[0].url.endsWith('/rest/req_nps_career_history'));
	assert.equal(npsCareer.requests[0].options.body.get('from'), '1988-01');
	assert.equal(npsCareer.requests[0].options.body.get('to'), '2026-09');
	await npsCareerClient.getNpsCareerHistory(txId);
	assert.ok(npsCareer.requests[1].url.endsWith('/rest/get_nps_career_history'));
	assert.throws(() => npsCareerClient.requestNpsCareerHistory({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss', to: '2026-9' }), /to/);

	const license = fetchStub();
	const licenseClient = new ApickClient({ apiKey: 'key', fetch: license.fetch });
	await licenseClient.requestDrivingLicense({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'pass' });
	assert.ok(license.requests[0].url.endsWith('/rest/req_driving_license'));
	await licenseClient.getDrivingLicense(txId);
	assert.ok(license.requests[1].url.endsWith('/rest/get_driving_license'));
	// 6.38.0: 운전면허 유효 확인은 같은 본인 입력으로 접수하고 결과는 transactionId 로 받는다.
	await licenseClient.requestDrivingLicenseValid({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'pass' });
	assert.ok(license.requests[2].url.endsWith('/rest/req_driving_license_valid'));
	assert.equal(license.requests[2].options.body.get('name'), '홍길동');
	await licenseClient.getDrivingLicenseValid(txId);
	assert.ok(license.requests[3].url.endsWith('/rest/get_driving_license_valid'));
	assert.throws(() => licenseClient.getDrivingLicenseValid(''), /transactionId/);

	const checkup = fetchStub();
	const checkupClient = new ApickClient({ apiKey: 'key', fetch: checkup.fetch });
	await checkupClient.requestHealthCheckup({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kb' });
	assert.ok(checkup.requests[0].url.endsWith('/rest/req_health_checkup'));
	await checkupClient.getHealthCheckup(txId);
	assert.ok(checkup.requests[1].url.endsWith('/rest/get_health_checkup'));
});

test('implements cash-receipt deduction and tax-return history with their year options', async () => {
	const txId = 'd'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const input = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' };

	await client.requestCashReceiptDeduction({ ...input, incomeYears: 3 });
	assert.ok(requests[0].url.endsWith('/rest/req_cash_receipt_deduction'));
	assert.equal(requests[0].body.get('incomeYears'), '3');
	await client.requestCashReceiptDeduction(input);
	assert.equal(requests[1].body.get('incomeYears'), null);
	await client.getCashReceiptDeduction(txId);
	assert.ok(requests[2].url.endsWith('/rest/get_cash_receipt_deduction'));
	assert.equal(requests[2].body.get('transactionId'), txId);

	await client.requestTaxReturnHistory({ ...input, years: 10 });
	assert.ok(requests[3].url.endsWith('/rest/req_tax_return_history'));
	assert.equal(requests[3].body.get('years'), '10');
	await client.getTaxReturnHistory(txId);
	assert.ok(requests[4].url.endsWith('/rest/get_tax_return_history'));

	for (const value of [0, 4, 1.5]) assert.throws(() => client.requestCashReceiptDeduction({ ...input, incomeYears: value }), /incomeYears/);
	for (const value of [0, 11, 2.5]) assert.throws(() => client.requestTaxReturnHistory({ ...input, years: value }), /years/);
	assert.throws(() => client.getTaxReturnHistory('D'.repeat(32)), /transactionId/);
	assert.equal(requests.length, 5);
});

test('requests the vehicle register and preserves both JSON content and PDF', async () => {
	const txId = 'e'.repeat(32);
	const section = { 발급문서: 'JVBERg==', 문서내용: { 추출상태: '추출됨', 본문: '등본', 차대번호: 'KNAGN418BBA123456' } };
	const calls = [];
	const client = new ApickClient({ apiKey: 'key', fetch: async (url, options) => {
		calls.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { transactionId: txId, result: { vehicleRegisterDoc: section } }, api: { success: true } });
	} });
	const input = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', carNumber: '12가1234' };
	const accepted = await client.requestVehicleRegisterDoc(input);
	const response = await client.getVehicleRegisterDoc(accepted.data.transactionId);
	assert.ok(calls[0].url.endsWith('/rest/req_vehicle_register_doc'));
	assert.deepEqual(calls[0].body, input);
	assert.ok(calls[1].url.endsWith('/rest/get_vehicle_register_doc'));
	assert.deepEqual(calls[1].body, { transactionId: txId });
	assert.deepEqual(response.data.result.vehicleRegisterDoc, section);
	await client.requestGov24Bundle({ ...input, products: ['vehicle_register_doc'] });
	assert.deepEqual(calls[2].body, { ...input, products: 'vehicle_register_doc' });
});

test('implements resident registration and the selectable Government24 bundle', async () => {
	const txId = 'e'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const base = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' };
	const address = { sido: '서울특별시', sigungu: '구로구' };

	assert.ok(GOV24_BUNDLE_PRODUCTS.includes('resident_registration'));
	assert.ok(GOV24_BUNDLE_PRODUCTS.includes('resident_registration_cho'));

	await client.requestResidentRegistration({ ...base, ...address, includeHousehold: 'N' });
	assert.ok(requests[0].url.endsWith('/rest/req_resident_registration'));
	assert.equal(requests[0].body.get('sido'), '서울특별시');
	assert.equal(requests[0].body.get('sigungu'), '구로구');
	assert.equal(requests[0].body.get('includeHousehold'), 'N');
	await client.getResidentRegistration(txId);
	assert.ok(requests[1].url.endsWith('/rest/get_resident_registration'));
	assert.equal(requests[1].body.get('transactionId'), txId);

	await client.requestResidentRegistrationCho({ ...base, ...address });
	assert.ok(requests[2].url.endsWith('/rest/req_resident_registration_cho'));
	await client.getResidentRegistrationCho(txId);
	assert.ok(requests[3].url.endsWith('/rest/get_resident_registration_cho'));

	// 등본·초본을 고르면 주소지가 함께 가고, 선택 상품 단가가 합산된다.
	await client.requestGov24Bundle({ ...base, products: ['resident_registration', 'resident_registration_cho'], ...address });
	assert.ok(requests[4].url.endsWith('/rest/req_gov24_bundle'));
	assert.equal(requests[4].body.get('products'), 'resident_registration,resident_registration_cho');
	assert.equal(requests[4].body.get('sido'), '서울특별시');

	// 등본·초본을 고르지 않으면 주소지를 보내지 않는다.
	await client.requestGov24Bundle({ ...base, products: 'driving_license', sido: '서울특별시', sigungu: '구로구' });
	assert.equal(requests[5].body.get('products'), 'driving_license');
	assert.equal(requests[5].body.get('sido'), null);
	await client.getGov24Bundle(txId);
	assert.ok(requests[6].url.endsWith('/rest/get_gov24_bundle'));

	assert.throws(() => client.requestResidentRegistration(base), /sido/);
	assert.throws(() => client.requestResidentRegistration({ ...base, sido: '서울특별시' }), /sigungu/);
	assert.throws(() => client.requestResidentRegistration({ ...base, ...address, includeHousehold: 'yes' }), /includeHousehold/);
	assert.throws(() => client.requestGov24Bundle({ ...base, products: [] }), /products/);
	assert.throws(() => client.requestGov24Bundle({ ...base, products: ['unknown_product'] }), /unsupported key/);
	assert.throws(() => client.requestGov24Bundle({ ...base, products: 'resident_registration' }), /sido/);
	assert.throws(() => client.getGov24Bundle('E'.repeat(32)), /transactionId/);
	assert.equal(requests.length, 7);
});

test('implements NPS, personal Hometax and business Hometax bundles', async () => {
	const txId = 'f'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const base = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' };

	assert.equal(NPS_BUNDLE_PRODUCTS.length, 3);
	assert.equal(HOMETAX_BUNDLE_PRODUCTS.length, 9);
	assert.equal(HOMETAX_BIZ_BUNDLE_PRODUCTS.length, 15);

	// 국민연금 통합은 세 조회가 항상 함께 실행되므로 products 를 받지 않는다.
	await client.requestNpsBundle({ ...base, years: 5 });
	assert.ok(requests[0].url.endsWith('/rest/req_nps_bundle'));
	assert.equal(requests[0].body.get('years'), '5');
	assert.equal(requests[0].body.get('products'), null);
	await client.getNpsBundle(txId);
	assert.ok(requests[1].url.endsWith('/rest/get_nps_bundle'));

	// 개인 국세 통합은 고른 상품만 실행한다.
	await client.requestHometaxBundle({ ...base, products: ['personal_income', 'tax_return_history'], years: 3 });
	assert.ok(requests[2].url.endsWith('/rest/req_hometax_bundle'));
	assert.equal(requests[2].body.get('products'), 'personal_income,tax_return_history');
	assert.equal(requests[2].body.get('years'), '3');
	await client.getHometaxBundle(txId);
	assert.ok(requests[3].url.endsWith('/rest/get_hometax_bundle'));

	// 사업자 국세 통합은 사업자번호를 정규화하고 대표자 본인 확인을 요구한다.
	await client.requestHometaxBizBundle({ ...base, products: ['business_sales', 'etax_status'], business_no: '123-45-67890', agreed: true });
	assert.ok(requests[4].url.endsWith('/rest/req_hometax_biz_bundle'));
	assert.equal(requests[4].body.get('products'), 'business_sales,etax_status');
	assert.equal(requests[4].body.get('business_no'), '1234567890');
	assert.equal(requests[4].body.get('agreed'), 'true');
	await client.getHometaxBizBundle(txId);
	assert.ok(requests[5].url.endsWith('/rest/get_hometax_biz_bundle'));

	assert.throws(() => client.requestHometaxBundle(base), /products/);
	assert.throws(() => client.requestHometaxBundle({ ...base, products: ['business_sales'] }), /unsupported key/);
	assert.throws(() => client.requestHometaxBizBundle({ ...base, products: ['personal_income'], agreed: true }), /unsupported key/);
	assert.throws(() => client.requestHometaxBizBundle({ ...base, products: ['business_sales'] }), /agreed must be true/);
	assert.throws(() => client.requestHometaxBizBundle({ ...base, products: ['business_sales'], agreed: 'yes' }), /agreed must be a boolean/);
	assert.doesNotThrow(() => client.requestHometaxBizBundle({ ...base, products: ['business_sales'], bind_id: 'bind-1' }));
	assert.throws(() => client.getNpsBundle('G'.repeat(32)), /transactionId/);
	assert.equal(requests.length, 7);
});

test('implements the police traffic civil-service products and their selectable bundle', async () => {
	const txId = 'a'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const base = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao', rrn: '900101-1234567' };

	assert.equal(EFINE_BUNDLE_PRODUCTS.length, 12);
	const units = [
		['LicenseInfo', 'efine_license_info'],
		['PenaltyPoints', 'efine_penalty_points'],
		['LicenseSuspension', 'efine_license_suspension'],
		['LicenseIncapacity', 'efine_license_incapacity'],
		['InternationalLicense', 'efine_international_license'],
		['MuinList', 'efine_muin_list'],
		['FineUnpaid', 'efine_fine_unpaid'],
		['FinePaid', 'efine_fine_paid'],
		['PenaltyUnpaid', 'efine_penalty_unpaid'],
		['PenaltyPaid', 'efine_penalty_paid'],
		['ViolationCheck', 'efine_violation_check'],
		['AccidentConfirm', 'efine_accident_confirm']
	];
	// 상품 12종은 각각 request/get 쌍이고, 요청 본문에는 간편인증 입력과 숫자만 남긴 주민등록번호가 실린다.
	for (const [name, key] of units) {
		assert.ok(EFINE_BUNDLE_PRODUCTS.includes(key), key);
		await client['requestEfine' + name](base);
		const sent = requests[requests.length - 1];
		assert.ok(sent.url.endsWith('/rest/req_' + key), key);
		assert.equal(sent.body.get('rrn'), '9001011234567');
		assert.equal(sent.body.get('name'), '홍길동');
		assert.equal(sent.body.get('products'), null);
		await client['getEfine' + name](txId);
		assert.ok(requests[requests.length - 1].url.endsWith('/rest/get_' + key), key);
	}

	// 주민등록번호는 13자리 또는 뒤 7자리만 받는다.
	await client.requestEfinePenaltyPoints({ ...base, rrn: '1234567' });
	assert.equal(requests[requests.length - 1].body.get('rrn'), '1234567');
	assert.throws(() => client.requestEfinePenaltyPoints({ ...base, rrn: '12345' }), /rrn/);
	assert.throws(() => client.requestEfinePenaltyPoints({ name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' }), /rrn/);

	// 통합조회는 고른 상품만 실행한다.
	await client.requestEfineBundle({ ...base, products: ['efine_penalty_points', 'efine_fine_unpaid'] });
	const bundle = requests[requests.length - 1];
	assert.ok(bundle.url.endsWith('/rest/req_efine_bundle'));
	assert.equal(bundle.body.get('products'), 'efine_penalty_points,efine_fine_unpaid');
	assert.equal(bundle.body.get('rrn'), '9001011234567');
	await client.getEfineBundle(txId);
	assert.ok(requests[requests.length - 1].url.endsWith('/rest/get_efine_bundle'));
	assert.throws(() => client.requestEfineBundle(base), /products/);
	assert.throws(() => client.requestEfineBundle({ ...base, products: ['personal_income'] }), /unsupported key/);
	assert.throws(() => client.getEfineBundle('G'.repeat(32)), /transactionId/);
});

test('implements Hometax certificate issuance contracts', async () => {
	const txId = 'f'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const base = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' };
	const cert = { year: '2025', use_purpose: '99', submit_to: '99', delivery: '06' };

	await client.requestIncomeAmountCert({ ...base, ...cert });
	assert.ok(requests[0].url.endsWith('/rest/req_income_amount_cert'));
	assert.equal(requests[0].body.get('year'), '2025');
	assert.equal(requests[0].body.get('use_purpose'), '99');
	assert.equal(requests[0].body.get('delivery'), '06');
	// 형식을 고르지 않으면 둘 다(PDF·JSON) 받는다.
	assert.equal(requests[0].body.get('format'), 'both');
	await client.getIncomeAmountCert(txId);
	assert.ok(requests[1].url.endsWith('/rest/get_income_amount_cert'));
	assert.equal(requests[1].body.get('transactionId'), txId);

	await client.requestPensionCreditCert({ ...base, ...cert, format: 'json', address_open_yn: 'N' });
	assert.ok(requests[2].url.endsWith('/rest/req_pension_credit_cert'));
	assert.equal(requests[2].body.get('format'), 'json');
	assert.equal(requests[2].body.get('address_open_yn'), 'N');
	await client.getPensionCreditCert(txId);
	assert.ok(requests[3].url.endsWith('/rest/get_pension_credit_cert'));

	await client.requestFactCert({ ...base, ...cert, itrf_cd: '99', start_month: '01', end_month: '12', issuance: '1' });
	assert.ok(requests[4].url.endsWith('/rest/req_fact_cert'));
	assert.equal(requests[4].body.get('itrf_cd'), '99');
	assert.equal(requests[4].body.get('start_month'), '01');
	await client.getFactCert(txId);
	assert.ok(requests[5].url.endsWith('/rest/get_fact_cert'));

	await client.requestTaxClearanceCert({ ...base, ...cert, cert_type: 'B0006', itrf_cd: '99' });
	assert.ok(requests[6].url.endsWith('/rest/req_tax_clearance_cert'));
	assert.equal(requests[6].body.get('cert_type'), 'B0006');
	await client.getTaxClearanceCert(txId);
	assert.ok(requests[7].url.endsWith('/rest/get_tax_clearance_cert'));

	// 인증 공통 입력이 빠지면 서버 호출 전에 막는다.
	assert.throws(() => client.requestIncomeAmountCert({ ...cert }), /name/);
	assert.throws(() => client.getIncomeAmountCert('Z'.repeat(32)), /transactionId/);
	assert.equal(requests.length, 8);
});

test('implements certificate bundle issuance contracts', async () => {
	const txId = 'c'.repeat(32);
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { transactionId: txId, product: 'x', status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
		}
	});
	const base = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'kakao' };
	const cert = { year: '2025', use_purpose: '99', submit_to: '99', delivery: '06' };

	await client.requestIncomeCertBundle({ ...base, ...cert, format: 'json', amount_open_yn: 'Y' });
	assert.ok(requests[0].url.endsWith('/rest/req_income_cert_bundle'));
	assert.equal(requests[0].body.get('year'), '2025');
	assert.equal(requests[0].body.get('format'), 'json');
	assert.equal(requests[0].body.get('amount_open_yn'), 'Y');
	assert.equal(requests[0].body.get('agreed'), null);
	await client.getIncomeCertBundle(txId);
	assert.ok(requests[1].url.endsWith('/rest/get_income_cert_bundle'));
	assert.equal(requests[1].body.get('transactionId'), txId);

	await client.requestBusinessCertBundle({ ...base, ...cert, business_no: '123-45-67890', period: 'all', agreed: true });
	assert.ok(requests[2].url.endsWith('/rest/req_business_cert_bundle'));
	assert.equal(requests[2].body.get('business_no'), '1234567890');
	assert.equal(requests[2].body.get('period'), 'all');
	assert.equal(requests[2].body.get('agreed'), 'true');
	// 형식을 고르지 않으면 둘 다(PDF·JSON) 받는다.
	assert.equal(requests[2].body.get('format'), 'both');
	// 이전 결과의 bind_id 가 있으면 동의 없이 접수한다.
	await client.requestBusinessCertBundle({ ...base, ...cert, business_no: '1234567890', bind_id: 'bind_0001' });
	assert.equal(requests[3].body.get('bind_id'), 'bind_0001');
	assert.equal(requests[3].body.get('agreed'), null);
	await client.getBusinessCertBundle(txId);
	assert.ok(requests[4].url.endsWith('/rest/get_business_cert_bundle'));

	// 대표자 확인·사업자등록번호가 빠지면 서버 호출 전에 막는다.
	assert.throws(() => client.requestBusinessCertBundle({ ...base, ...cert, business_no: '1234567890' }), /agreed/);
	assert.throws(() => client.requestBusinessCertBundle({ ...base, ...cert, business_no: '1234567890', agreed: 'yes' }), /agreed/);
	assert.throws(() => client.requestBusinessCertBundle({ ...base, ...cert, business_no: '12345', agreed: true }), /businessNumber/);
	assert.throws(() => client.requestIncomeCertBundle({ ...cert }), /name/);
	assert.throws(() => client.getBusinessCertBundle('Z'.repeat(32)), /transactionId/);
	assert.equal(requests.length, 5);
});

test('implements the YouTube metadata, thumbnail and subtitle contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			if (url.endsWith('/rest/youtube_metadata') || url.endsWith('/rest/youtube_subtitle_list')) {
				return jsonResponse({ data: { video_id: 'dQw4w9WgXcQ', title: 'Video' }, api: { success: true, cost: 20 } });
			}
			const isSubtitle = url.endsWith('/rest/youtube_subtitle');
			return new Response(Uint8Array.from([7, 8, 9]), {
				status: 200,
				headers: {
					'content-type': isSubtitle ? 'text/plain; charset=utf-8' : 'image/jpeg',
					'content-disposition': 'attachment; filename=' + (isSubtitle ? 'dQw4w9WgXcQ.en.txt' : 'dQw4w9WgXcQ.jpg'),
					cost: isSubtitle ? '30' : '20'
				}
			});
		}
	});

	const metadata = await client.youtubeMetadata('https://youtu.be/dQw4w9WgXcQ');
	assert.ok(requests[0].url.endsWith('/rest/youtube_metadata'));
	assert.equal(requests[0].body.get('url'), 'https://youtu.be/dQw4w9WgXcQ');
	assert.equal(metadata.data.video_id, 'dQw4w9WgXcQ');

	await client.youtubeSubtitleList('dQw4w9WgXcQ');
	assert.ok(requests[1].url.endsWith('/rest/youtube_subtitle_list'));

	const thumbnail = await client.youtubeThumbnail('dQw4w9WgXcQ');
	assert.ok(thumbnail instanceof ApickBinaryResult);
	assert.equal(thumbnail.filename, 'dQw4w9WgXcQ.jpg');
	assert.equal(thumbnail.contentType, 'image/jpeg');

	const subtitle = await client.youtubeSubtitle('dQw4w9WgXcQ', 'en', { format: 'txt', type: 'manual' });
	assert.ok(requests[3].url.endsWith('/rest/youtube_subtitle'));
	assert.equal(requests[3].body.get('lang'), 'en');
	assert.equal(requests[3].body.get('format'), 'txt');
	assert.equal(requests[3].body.get('type'), 'manual');
	assert.equal(subtitle.filename, 'dQw4w9WgXcQ.en.txt');
	assert.deepEqual(subtitle.meta, { cost: 30, durationMs: null });

	await client.youtubeSubtitle('dQw4w9WgXcQ', 'ko');
	assert.equal(requests[4].body.get('format'), null);
	assert.equal(requests[4].body.get('type'), null);

	assert.throws(() => client.youtubeMetadata(''), /url/);
	assert.throws(() => client.youtubeSubtitle('dQw4w9WgXcQ', ''), /lang/);
	assert.throws(() => client.youtubeSubtitle('dQw4w9WgXcQ', 'en', { format: 'ass' }), /format/);
	assert.throws(() => client.youtubeSubtitle('dQw4w9WgXcQ', 'en', { type: 'translated' }), /type/);
	assert.equal(requests.length, 5);
});

test('validates inputs before making a request', async () => {
	let calls = 0;
	const client = new ApickClient({ apiKey: 'key', fetch: async () => { calls += 1; } });
	assert.throws(() => client.businessDetails('1234'), /10 digits/);
	assert.throws(() => client.ecommerceRegistration('1234'), /10 digits/);
	assert.throws(() => client.holidays(1800, 1), /1900/);
	assert.throws(() => client.createTtsJob('', { voiceId: 'Kore' }), /text/);
	assert.throws(() => client.jsonToExcel({ value: 1 }), /array/);
	assert.equal(calls, 0);
});

test('ESM and CommonJS entry points expose the same client', async () => {
	const esm = await import('../src/index.js');
	assert.equal(esm.default, ApickClient);
	assert.equal(esm.ApickApiError, ApickApiError);
});

test('implements the Google news, shopping, maps, rank check and Instagram/TikTok lookup contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { keyword: 'k', count: 0, items: [] }, api: { success: true, cost: 5 } });
		}
	});
	await client.googleNewsSearch('반도체', { page: 2 });
	assert.ok(requests[0].url.endsWith('/rest/google_news_search'));
	assert.equal(requests[0].body.get('keyword'), '반도체');
	assert.equal(requests[0].body.get('page'), '2');
	await client.googleShoppingSearch('무선 이어폰');
	assert.ok(requests[1].url.endsWith('/rest/google_shopping_search'));
	assert.equal(requests[1].body.get('page'), '1');
	await client.googleMapsSearch('강남역 카페');
	assert.ok(requests[2].url.endsWith('/rest/google_maps_search'));
	await client.googleRankCheck('주소 검색 API', 'apick.app');
	assert.ok(requests[3].url.endsWith('/rest/google_rank_check'));
	assert.equal(requests[3].body.get('domain'), 'apick.app');
	await client.instagramProfile('@natgeo');
	assert.ok(requests[4].url.endsWith('/rest/instagram_profile'));
	assert.equal(requests[4].body.get('username'), 'natgeo');
	assert.equal(requests[4].body.get('url'), null);
	await client.instagramProfile('https://www.instagram.com/natgeo/');
	assert.equal(requests[5].body.get('url'), 'https://www.instagram.com/natgeo/');
	await client.instagramPost('https://www.instagram.com/reel/DdG4RIxIPyf/');
	assert.ok(requests[6].url.endsWith('/rest/instagram_post'));
	await client.tiktokProfile('https://www.tiktok.com/@tiktok');
	assert.ok(requests[7].url.endsWith('/rest/tiktok_profile'));
	assert.equal(requests[7].body.get('url'), 'https://www.tiktok.com/@tiktok');

	assert.throws(() => client.googleNewsSearch(''), /keyword/);
	assert.throws(() => client.googleRankCheck('키워드', ''), /domain/);
	assert.throws(() => client.instagramProfile(''), /usernameOrUrl/);
	assert.throws(() => client.instagramPost(''), /url/);
	assert.equal(requests.length, 8);
});

test('implements Amazon and X contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, method: options.method, body: options.body, headers: options.headers });
			return jsonResponse({ data: { ok: true }, api: { success: true, cost: 20 } });
		}
	});
	await client.amazonProduct('b0bdhwdr12');
	assert.ok(requests[0].url.endsWith('/rest/amazon_product'));
	assert.equal(requests[0].body.get('asin'), 'B0BDHWDR12');
	await client.amazonProduct('https://www.amazon.com/dp/B0BDHWDR12');
	assert.equal(requests[1].body.get('url'), 'https://www.amazon.com/dp/B0BDHWDR12');
	await client.xProfile('@NASA');
	assert.ok(requests[2].url.endsWith('/rest/x_profile'));
	assert.equal(requests[2].body.get('username'), 'NASA');
	await client.xPost('https://x.com/NASA/status/1');
	assert.ok(requests[3].url.endsWith('/rest/x_post'));
	assert.equal(requests.length, 4);
});

test('implements the Coupang, Naver brand store and LinkedIn lookup contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { ok: true }, api: { success: true, cost: 30 } });
		}
	});
	await client.coupangProduct('7812020679');
	assert.ok(requests[0].url.endsWith('/rest/coupang_product'));
	assert.equal(requests[0].body.get('product_id'), '7812020679');
	await client.coupangProduct('https://www.coupang.com/vp/products/7812020679');
	assert.equal(requests[1].body.get('url'), 'https://www.coupang.com/vp/products/7812020679');
	await client.naverShoppingProduct('https://brand.naver.com/pulmuonebynature/products/4995061380');
	assert.ok(requests[2].url.endsWith('/rest/naver_shopping_product'));
	assert.equal(requests[2].body.get('url'), 'https://brand.naver.com/pulmuonebynature/products/4995061380');
	await client.linkedinProfile('https://www.linkedin.com/in/example/');
	assert.ok(requests[3].url.endsWith('/rest/linkedin_profile'));
	assert.equal(requests[3].body.get('url'), 'https://www.linkedin.com/in/example/');
	await client.linkedinCompany('https://www.linkedin.com/company/example/');
	assert.ok(requests[4].url.endsWith('/rest/linkedin_company'));
	await client.linkedinJob('https://www.linkedin.com/jobs/view/4001234567/');
	assert.ok(requests[5].url.endsWith('/rest/linkedin_job'));
	assert.throws(() => client.coupangProduct(''), /urlOrProductId/);
	assert.throws(() => client.naverShoppingProduct(''), /url/);
	assert.throws(() => client.linkedinProfile(''), /url/);
	assert.equal(requests.length, 6);
});

test('looks up a court auction case', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { result: 1, success: 1, count: 0, items: [] }, api: { success: true, cost: 60 } });
		}
	});
	await client.courtAuction('2025타경104697', '서울중앙지방법원');
	assert.ok(requests[0].url.endsWith('/rest/court_auction'));
	assert.equal(requests[0].body.get('case_no'), '2025타경104697');
	assert.equal(requests[0].body.get('court'), '서울중앙지방법원');
	await client.courtAuction('2025타경104697', 'B000210');
	assert.equal(requests[1].body.get('court'), 'B000210');
	assert.throws(() => client.courtAuction('', '서울중앙지방법원'), /caseNo/);
	assert.throws(() => client.courtAuction('2025타경104697', ''), /court/);
	assert.equal(requests.length, 2);
	assert.equal(requests[0].body.get('detail'), null);
	await client.courtAuction('2025타경104697', 'B000210', { detail: true, itemNo: 2 });
	assert.equal(requests[2].body.get('detail'), 'true');
	assert.equal(requests[2].body.get('item_no'), '2');
	assert.throws(() => client.courtAuction('2025타경104697', 'B000210', { detail: 'yes' }), /detail/);
	assert.throws(() => client.courtAuction('2025타경104697', 'B000210', { itemNo: 0 }), /itemNo/);
	await client.courtAuctionAppraisal({ court: 'B000250', caseNo: '2025타경12345' });
	assert.ok(requests[3].url.endsWith('/rest/court_auction_appraisal'));
	assert.equal(requests[3].body.get('item_no'), '1');
	assert.equal(requests[3].body.get('doc_type'), null);
	await client.courtAuctionAppraisalStatus('abc123');
	assert.ok(requests[4].url.endsWith('/rest/court_auction_appraisal/status'));
});

test('verifies a registry document issue number', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { verified: true, status: 'confirmed', kind: 'realestate', message: 'ok' }, api: { success: true, cost: 60 } });
		}
	});
	await client.registryDocVerify('2024-1234-5678');
	assert.ok(requests[0].url.endsWith('/rest/registry_doc_verify'));
	assert.equal(requests[0].body.get('issue_no'), '2024-1234-5678');
	assert.equal(requests[0].body.get('kind'), null);
	await client.registryDocVerify('202412345678', { kind: 'corporate' });
	assert.equal(requests[1].body.get('kind'), 'corporate');
	assert.throws(() => client.registryDocVerify(''), /issueNo/);
	assert.equal(requests.length, 2);
});

test('implements the YouTube search, list and comments contracts', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { ok: true }, api: { success: true, cost: 32 } });
		}
	});
	const field = (index, name) => requests[index].body.get(name);

	await client.youtubeSearch('파이썬 강좌', { count: 5, sort: 'views', type: 'video', uploadDate: 'week', duration: 'short' });
	assert.ok(requests[0].url.endsWith('/rest/youtube_search'));
	assert.deepEqual(['query', 'count', 'sort', 'type', 'upload_date', 'duration'].map(name => field(0, name)), ['파이썬 강좌', '5', 'views', 'video', 'week', 'short']);

	await client.youtubeSearch('a');
	assert.equal(field(1, 'count'), null);
	assert.equal(field(1, 'sort'), null);

	await client.youtubeChannel('@jocoding', { tab: 'shorts', count: 10 });
	assert.ok(requests[2].url.endsWith('/rest/youtube_channel'));
	assert.deepEqual([field(2, 'channel'), field(2, 'tab'), field(2, 'count')], ['@jocoding', 'shorts', '10']);

	await client.youtubePlaylist('PLRqwX-V7Uu6ZiZxtDDRCi6uhfTH4FilpH', { count: 200 });
	assert.ok(requests[3].url.endsWith('/rest/youtube_playlist'));
	await client.youtubeHashtag('#kpop', { count: 3 });
	assert.ok(requests[4].url.endsWith('/rest/youtube_hashtag'));
	assert.equal(field(4, 'hashtag'), '#kpop');
	await client.youtubeComments('dQw4w9WgXcQ', { count: 50, sort: 'new', replies: true });
	assert.ok(requests[5].url.endsWith('/rest/youtube_comments'));
	assert.deepEqual([field(5, 'count'), field(5, 'sort'), field(5, 'replies')], ['50', 'new', 'true']);

	assert.throws(() => client.youtubeSearch(''), /query/);
	assert.throws(() => client.youtubeSearch('a', { count: 51 }), /count/);
	assert.throws(() => client.youtubeSearch('a', { sort: 'random' }), /sort/);
	assert.throws(() => client.youtubeChannel('@x', { tab: 'community' }), /tab/);
	assert.throws(() => client.youtubeComments('dQw4w9WgXcQ', { replies: 'yes' }), /replies/);
	assert.equal(requests.length, 6);
});

test('vehicle, finance and building lookups send the documented REST fields', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { result: {} }, api: { success: true, cost: 60 } });
	} });
	await client.vehicleRecall({ carNo: '12가 3456' });
	await client.vehicleRecall({ vin: 'kmhxx00xxxx000000' });
	await client.hipassUnpaid('서울12가3456');
	await client.vehicleTaxCalc(1998, { carAgeYears: 4 });
	await client.vehicleEmission('KMY-SY-13-24');
	await client.exchangeRate({ month: '202609', currency: ['USD', 'JPY'] });
	await client.exchangeRate();
	await client.corpFinance('110111-1234567', { bizYear: '2024', type: 'summary' });
	await client.buildingRegister({ sigunguCd: '11680', bjdongCd: '10300', bun: '12', type: 'title' });
	await client.appReviews(1234567890, { page: 2 });
	assert.deepEqual(requests.map(r => r.url.replace('https://api.example.test', '')), [
		'/rest/vehicle_recall', '/rest/vehicle_recall', '/rest/hipass_unpaid', '/rest/vehicle_tax_calc',
		'/rest/vehicle_emission', '/rest/exchange_rate', '/rest/exchange_rate', '/rest/corp_finance', '/rest/bldrgst', '/rest/app_reviews'
	]);
	assert.deepEqual(requests[0].body, { car_no: '12가3456' });
	assert.deepEqual(requests[1].body, { vin: 'KMHXX00XXXX000000' });
	assert.deepEqual(requests[2].body, { car_no: '서울12가3456' });
	assert.deepEqual(requests[3].body, { cc: '1998', car_age_years: '4' });
	assert.deepEqual(requests[4].body, { cert_no: 'KMY-SY-13-24' });
	assert.deepEqual(requests[5].body, { month: '202609', currency: 'USD,JPY' });
	assert.deepEqual(requests[6].body, {});
	assert.deepEqual(requests[7].body, { crno: '110111-1234567', bizYear: '2024', type: 'summary' });
	assert.deepEqual(requests[8].body, { sigunguCd: '11680', bjdongCd: '10300', bun: '12', type: 'title' });
	assert.deepEqual(requests[9].body, { appId: '1234567890', page: '2' });
	assert.throws(() => client.exchangeRate('202609'), /options must be an object/);
	assert.throws(() => client.vehicleRecall({}), /exactly one/);
	assert.throws(() => client.vehicleRecall({ carNo: '12가3456', vin: 'KMHXX00XXXX000000' }), /exactly one/);
	assert.throws(() => client.vehicleTaxCalc(), /cc is required/);
	assert.throws(() => client.vehicleTaxCalc(20), /cc must be/);
	assert.throws(() => client.buildingRegister({ bun: '12' }), /pnu or sigunguCd/);
});

test('geo methods send JSON bodies so lists and GeoJSON keep their shape', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		assert.equal(options.headers['Content-Type'], 'application/json');
		requests.push({ url: url.replace('https://api.example.test', ''), body: JSON.parse(options.body) });
		return jsonResponse({ data: { matched: true }, api: { success: true, cost: 20 } });
	} });
	const polygon = { type: 'Polygon', coordinates: [[[127.02, 37.50], [127.03, 37.50], [127.03, 37.51], [127.02, 37.50]]] };
	await client.geoStandardize('서울특별시 강남구 역삼동 808');
	await client.geoBatchGeocode(['서울특별시 강남구 역삼동 808', '서울특별시 강남구 역삼동 858'], { dedupe: false });
	await client.geoReverse({ point: '127.025,37.504' });
	await client.geoAddressSearch('테헤란로 152', { size: 5 });
	await client.geoPlaceSearch('강남역', { origin: '127.025,37.504', radius: 1000 });
	await client.geoAdminCode({ x: 127.025, y: 37.504 });
	await client.geoCompareAddress('서울특별시 강남구 역삼동 808', '서울특별시 강남구 테헤란로 152');
	await client.geoMeasure([[127.02, 37.50], [127.03, 37.51]], { mode: 'path', unit: 'km' });
	await client.geoGeojsonAnalyze(polygon, { point: '127.025,37.505' });
	await client.geoAddressQuality(['서울 강남구 역삼동 808']);
	await client.geoAddressAutocomplete('테헤란로', { size: 3 });
	await client.geoDistrictBoundary(11680, { includeGeometry: false });
	await client.geoNeighborhood({ address: '서울특별시 강남구 역삼동 808', categories: ['편의점', '약국'], radius: 500 });
	assert.deepEqual(requests.map(r => r.url), [
		'/rest/geo_standardize', '/rest/geo_batch_geocode', '/rest/geo_reverse', '/rest/geo_address_search', '/rest/geo_place_search',
		'/rest/geo_admin_code', '/rest/geo_compare_address', '/rest/geo_measure', '/rest/geo_geojson_analyze', '/rest/geo_address_quality',
		'/rest/geo_address_autocomplete', '/rest/geo_district_boundary', '/rest/geo_neighborhood'
	]);
	assert.deepEqual(requests[0].body, { address: '서울특별시 강남구 역삼동 808' });
	assert.deepEqual(requests[1].body, { addresses: ['서울특별시 강남구 역삼동 808', '서울특별시 강남구 역삼동 858'], dedupe: false });
	assert.deepEqual(requests[7].body.coordinates, [[127.02, 37.50], [127.03, 37.51]]);
	assert.deepEqual(requests[8].body.geojson, polygon);
	assert.deepEqual(requests[11].body, { query: '11680', includeGeometry: false });
	assert.deepEqual(requests[12].body.categories, ['편의점', '약국']);
	assert.throws(() => client.geoStandardize({}), /address or pnu/);
	assert.throws(() => client.geoBatchGeocode([]), /non-empty array/);
	assert.throws(() => client.geoMeasure(new Array(201).fill('127,37')), /200/);
	assert.throws(() => client.geoGeojsonAnalyze(null), /geojson/);
});

function registryBody(options) {
	if (!options.body) return null;
	if (typeof options.body === 'string') return JSON.parse(options.body);
	return Object.fromEntries(options.body);
}

function pdfResponse(jobId) {
	return new Response(new Uint8Array([37, 80, 68, 70]), {
		status: 200,
		headers: { 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="registry-${jobId}.pdf"`, 'X-Apick-Job-Id': jobId }
	});
}

test('registry issue submits, polls the result endpoint and returns the PDF', async () => {
	const requests = [];
	const waits = { ['a'.repeat(32)]: 1, ['b'.repeat(32)]: 0 };
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		const path = url.replace('https://api.example.test', '');
		requests.push({ url: path, method: options.method, body: registryBody(options) });
		if (path.endsWith('_search')) return jsonResponse({ data: { targets: [] }, api: { success: true, cost: 40 } });
		if (path.endsWith('_jobs')) {
			const jobId = path.includes('corporate') ? 'b'.repeat(32) : 'a'.repeat(32);
			return jsonResponse({ data: { pdf: 'preparing', replay_hint: true, job_id: jobId, status: 'waiting' }, api: { success: true, cost: 0 } }, { status: 202 });
		}
		const jobId = path.split('/')[3];
		if (waits[jobId] > 0) {
			waits[jobId] -= 1;
			return jsonResponse({ data: { job_id: jobId, status: 'waiting', estimate_seconds: 20 }, api: { success: true, cost: 0 } }, { status: 202 });
		}
		return pdfResponse(jobId);
	} });
	await client.registryRealestateSearch('서울특별시 가상구 가상로 1');
	await client.registryCorporateSearch({ corpRegNo: '110111-0000001' });
	const realestate = await client.createRegistryRealestateJob({ pin: '11461996012345', usage: 'view', includeCancelled: false, idempotencyKey: 'order-1', pollIntervalMs: 1000 });
	const corporate = await client.createRegistryCorporateJob({ bizNo: '123-45-67890', usage: 'issue' });
	assert.deepEqual(requests.map(r => r.method + ' ' + r.url), [
		'POST /rest/registry_realestate_search', 'POST /rest/registry_corporate_search',
		'POST /rest/registry_realestate_jobs', `POST /rest/registry_jobs/${'a'.repeat(32)}/download`, `POST /rest/registry_jobs/${'a'.repeat(32)}/download`,
		'POST /rest/registry_corporate_jobs', `POST /rest/registry_jobs/${'b'.repeat(32)}/download`
	]);
	assert.deepEqual(requests[1].body, { corp_reg_no: '1101110000001' });
	assert.deepEqual(requests[2].body, { pin: '11461996012345', usage: 'view', include_cancelled: 'false', idempotency_key: 'order-1' });
	assert.deepEqual(requests[3].body, {});
	assert.deepEqual(requests[5].body, { biz_no: '1234567890', usage: 'issue' });
	assert.ok(realestate instanceof ApickBinaryResult);
	assert.ok(corporate instanceof ApickBinaryResult);
	assert.equal(realestate.contentType, 'application/pdf');
	assert.equal(realestate.filename, `registry-${'a'.repeat(32)}.pdf`);
	assert.equal(realestate.jobId, 'a'.repeat(32));
	assert.equal(corporate.jobId, 'b'.repeat(32));
	assert.equal(client.getRegistryJob, undefined);
	assert.equal(client.downloadRegistryPdf, undefined);
	assert.throws(() => client.registryCorporateSearch({}), /corpRegNo or bizNo/);
	await client.registryRealestateSearch('서울특별시 가상구 가상로 1', { page: 2 });
	await client.registryCorporateSearch({ bizNo: '123-45-67890', page: 3 });
	assert.deepEqual(requests.slice(-2).map(r => r.body), [{ query: '서울특별시 가상구 가상로 1', page: '2' }, { biz_no: '1234567890', page: '3' }]);
	assert.throws(() => client.registryRealestateSearch('서울특별시 가상구 가상로 1', { page: 0 }), /page/);
	assert.throws(() => client.registryCorporateSearch({ corpRegNo: '1101110000001', page: 51 }), /page/);
	assert.throws(() => client.createRegistryRealestateJob({}), /query or pin/);
	assert.throws(() => client.createRegistryRealestateJob({ pin: '11461996012345', waitTimeoutMs: 10 }), /timeoutMs/);
	assert.throws(() => client.getRegistryResult('../x'), /jobId/);
	assert.throws(() => client.getRegistryResult('a'.repeat(32), { format: 'xml' }), /format/);
});

test('registry submit and single result calls expose waiting, completed and json results', async () => {
	const jobId = 'c'.repeat(32);
	let step = 0;
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url: url.replace('https://api.example.test', ''), body: registryBody(options) });
		if (url.endsWith('_jobs')) return jsonResponse({ data: { pdf: 'preparing', job_id: jobId, status: 'waiting' }, api: { success: true, cost: 0 } }, { status: 202 });
		step += 1;
		if (step === 1) return new Response(JSON.stringify({ data: { job_id: jobId, status: 'waiting', estimate_seconds: 25 }, api: { success: true, cost: 0 } }), { status: 202, headers: { 'content-type': 'application/json', 'retry-after': '25' } });
		if (step === 2) return pdfResponse(jobId);
		return jsonResponse({ data: { job_id: jobId, status: 'completed', structured: { 표제부: [] }, structured_available: true }, api: { success: true, cost: 30 } });
	} });
	const accepted = await client.submitRegistryRealestateJob({ query: '서울특별시 가상구 가상로 1', usage: 'issue' });
	assert.equal(accepted.status, 'waiting');
	assert.equal(accepted.jobId, jobId);
	assert.equal(accepted.pdf, null);
	const waiting = await client.getRegistryResult(jobId);
	assert.equal(waiting.status, 'waiting');
	assert.equal(waiting.estimateSeconds, 25);
	const done = await client.getRegistryResult(jobId);
	assert.equal(done.status, 'completed');
	assert.ok(done.pdf instanceof ApickBinaryResult);
	assert.equal(done.pdf.jobId, jobId);
	const json = await client.getRegistryResult(jobId, { format: 'json' });
	assert.equal(json.status, 'completed');
	assert.equal(json.pdf, null);
	assert.equal(json.data.structured_available, true);
	assert.deepEqual(requests[3].body, { format: 'json' });
});

test('registry failures carry the job id and the refund made by the result call', async () => {
	const jobId = 'd'.repeat(32);
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url) => {
		if (url.endsWith('_jobs')) return jsonResponse({ data: { pdf: 'preparing', job_id: jobId, status: 'waiting' }, api: { success: true, cost: 0 } }, { status: 202 });
		return jsonResponse({ data: { error: '발급에 실패했습니다.', error_code: 'REGISTRY_ADDRESS_NOT_FOUND', job_id: jobId, refunded: 1250, refund_window_hours: 24 }, api: { success: false, cost: 0 } }, { status: 422 });
	} });
	await assert.rejects(
		() => client.createRegistryRealestateJob({ query: '서울특별시 가상구 가상로 1' }),
		error => error instanceof ApickApiError && error.status === 422 && error.serviceCode === 'REGISTRY_ADDRESS_NOT_FOUND'
			&& error.jobId === jobId && error.refunded === 1250 && error.refundWindowHours === 24
			&& error.toJSON().jobId === jobId && error.toJSON().refunded === 1250
	);
});

test('registry wait stops at the time limit with the job id so the caller can resume', async () => {
	const jobId = 'e'.repeat(32);
	let polls = 0;
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url) => {
		if (url.endsWith('_jobs')) return jsonResponse({ data: { pdf: 'preparing', job_id: jobId, status: 'waiting' }, api: { success: true, cost: 0 } }, { status: 202 });
		polls += 1;
		return jsonResponse({ data: { job_id: jobId, status: 'waiting', estimate_seconds: 30 }, api: { success: true, cost: 0 } }, { status: 202 });
	} });
	await assert.rejects(
		() => client.createRegistryCorporateJob({ corpRegNo: '1101110000001', waitTimeoutMs: 1500, pollIntervalMs: 1000 }),
		error => error.code === 'APICK_PDF_PREPARING' && error.serviceCode === 'REGISTRY_PDF_PREPARING' && error.jobId === jobId
	);
	assert.equal(polls, 2);
	const controller = new AbortController();
	controller.abort(new Error('stop'));
	await assert.rejects(() => client.waitRegistryResult(jobId, { signal: controller.signal }), /stop/);
});

test('form helpers reject non-data-URL images and oversized bundles before any request', async () => {
	let fetched = 0;
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async () => {
		fetched += 1;
		return jsonResponse({});
	} });
	assert.throws(() => client.formDocument('biz_estimate', { signature_image: 'https://example.com/s.png' }), /PNG or JPEG data URL/);
	assert.throws(() => client.formBundle([]), /non-empty array/);
	assert.throws(() => client.formBundle(new Array(11).fill({ form: 'biz_estimate' })), /must not exceed 10/);
	assert.throws(() => client.formAiFill('hr_written_explanation', ''), /text/);
	assert.throws(() => client.formAiFill('hr_written_explanation', 'x'.repeat(3001)), /text/);
	assert.throws(() => client.formAiFill('hr_written_explanation', '경위', { data: [] }), /plain object/);
	assert.equal(fetched, 0);
});

test('formAiFill sends form, text and fixed values as JSON and returns the values', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url: url.replace('https://api.example.test', ''), body: JSON.parse(options.body) });
		return jsonResponse({ data: { form: 'hr_written_explanation', values: { emp_name: '김철수', company_name: '(주)에이픽' }, ai_filled: ['emp_name'], missing: [], notes: '' }, api: { success: true, cost: 20 } });
	} });
	const result = await client.formAiFill('hr_written_explanation', '김철수 대리가 자료를 잘못 보냈습니다.', { data: { company_name: '(주)에이픽' } });
	assert.deepEqual(requests, [{ url: '/rest/form_ai_fill', body: { form: 'hr_written_explanation', text: '김철수 대리가 자료를 잘못 보냈습니다.', data: { company_name: '(주)에이픽' } } }]);
	assert.equal(result.data.values.emp_name, '김철수');
	assert.equal(result.meta.cost, 20);
});

test('registry maintenance (503) carries the maintenance window and Retry-After for submit and search', async () => {
	const body = { data: { error: '등기 발급 시스템 점검 중입니다(점검시간 11월 19일(목) 21:00 ~ 11월 20일(금) 06:00). 점검이 끝난 뒤 다시 시도해 주세요. 포인트는 차감되지 않습니다.', error_code: 'REGISTRY_MAINTENANCE',
		maintenance_window: '11월 19일(목) 21:00 ~ 11월 20일(금) 06:00', maintenance_start: '2026-11-19T21:00:00+09:00', maintenance_end: '2026-11-20T06:00:00+09:00' }, api: { success: false, cost: 0 } };
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async () => new Response(JSON.stringify(body), { status: 503, headers: { 'content-type': 'application/json', 'retry-after': '25683' } }) });
	const check = error => error instanceof ApickApiError && error.status === 503 && error.serviceCode === 'REGISTRY_MAINTENANCE'
		&& error.maintenance.window === '11월 19일(목) 21:00 ~ 11월 20일(금) 06:00'
		&& error.maintenance.startAt === '2026-11-19T21:00:00+09:00' && error.maintenance.endAt === '2026-11-20T06:00:00+09:00'
		&& error.retryAfter === 25683 && error.toJSON().maintenance.window === error.maintenance.window;
	await assert.rejects(() => client.submitRegistryCorporateJob({ corpRegNo: '1101110000000' }), check);
	await assert.rejects(() => client.registryRealestateSearch('서울특별시 가상구 가상로 1'), check);
	const plain = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async () => jsonResponse({ data: { error: '점검 중', error_code: 'REGISTRY_MAINTENANCE' }, api: { success: false, cost: 0 } }, { status: 503 }) });
	await assert.rejects(() => plain.submitRegistryRealestateJob({ query: '서울특별시 가상구 가상로 1' }), error => error.maintenance === undefined && error.retryAfter === undefined);
});

test('국민연금 증명서 발급 9종은 공통·상품별 발급 입력을 폼 필드로 보내고 잘못된 값은 호출 전에 거절한다', async () => {
	const txId = 'd'.repeat(32);
	const requests = [];
	const client = new ApickClient({ apiKey: 'key', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { transactionId: txId, status: 'AUTH_REQUESTED', resultAvailable: false, charged: true, sources: [], message: '', success: 1 }, api: { success: true, cost: 20 } });
	} });
	const user = { name: '홍길동', birthDate: '19900101', phone: '01011112222', authProvider: 'toss' };
	const products = [
		['NpsJoinCert', 'nps_join_cert'], ['NpsCareerCert', 'nps_career_cert'], ['NpsLumpSumCert', 'nps_lump_sum_cert'],
		['NpsRehabilitationCert', 'nps_rehabilitation_cert'], ['NpsPensionTaxCert', 'nps_pension_tax_cert'],
		['NpsPensionPaymentCert', 'nps_pension_payment_cert'], ['NpsMemberCert', 'nps_member_cert'],
		['NpsPaidCert', 'nps_paid_cert'], ['NpsContributionUnpaidCert', 'nps_contribution_unpaid_cert']
	];
	for (const [name, key] of products) {
		await client['request' + name](user);
		assert.ok(requests.at(-1).url.endsWith('/rest/req_' + key));
		assert.deepEqual(requests.at(-1).body, user);
		await client['get' + name](txId);
		assert.ok(requests.at(-1).url.endsWith('/rest/get_' + key));
		assert.deepEqual(requests.at(-1).body, { transactionId: txId });
	}
	await client.requestNpsJoinCert({ ...user, lang: 'E', purpose: '03', pdf: true, format: 'both' });
	assert.deepEqual(requests.at(-1).body, { ...user, lang: 'E', purpose: '03', pdf: 'true', format: 'both' });
	await client.requestNpsMemberCert({ ...user, maskRrn: false });
	assert.equal(requests.at(-1).body.maskRrn, 'false');
	await client.requestNpsPaidCert({ ...user, workplaceNo: '12345678901', fromYear: 2020, toYear: '2023' });
	assert.deepEqual(requests.at(-1).body, { ...user, workplaceNo: '12345678901', fromYear: '2020', toYear: '2023' });
	await client.requestNpsPensionTaxCert({ ...user, year: '2025' });
	assert.equal(requests.at(-1).body.year, '2025');
	const before = requests.length;
	assert.throws(() => client.requestNpsJoinCert({ ...user, lang: 'J' }), /lang/);
	assert.throws(() => client.requestNpsRehabilitationCert({ ...user, purpose: '05' }), /purpose/);
	assert.throws(() => client.requestNpsContributionUnpaidCert({ ...user, format: 'xml' }), /format/);
	assert.throws(() => client.requestNpsMemberCert({ ...user, maskRrn: 'false' }), /maskRrn/);
	assert.throws(() => client.requestNpsPaidCert({ ...user, fromYear: '20' }), /fromYear/);
	assert.throws(() => client.requestNpsCareerCert({ ...user, pdf: 'Y' }), /pdf/);
	assert.equal(requests.length, before);
	// 상품별 입력이 아닌 값은 보내지 않는다.
	await client.requestNpsRehabilitationCert({ ...user, lang: 'E', year: '2025' });
	assert.deepEqual(requests.at(-1).body, user);
});

// 실서버 응답 모양(2026-11-23): HTTP 424, data.error_code FORM_PREPARING, api.cost 0
test('formDocument surfaces FORM_PREPARING for forms in preparation without charging', async () => {
	const client = new ApickClient({ apiKey: 'key', baseUrl: 'https://api.example.test', fetch: async () => jsonResponse({
		data: { error: '준비 중인 서식입니다.', error_code: 'FORM_PREPARING', success: 0 },
		api: { cost: 0, success: true, ms: 4 },
	}, { status: 424 }) });
	await assert.rejects(client.formDocument('civil_payment_note', { format: 'html' }), (error) => {
		assert.ok(error instanceof ApickApiError);
		assert.equal(error.serviceCode, 'FORM_PREPARING');
		assert.equal(error.status, 424);
		return true;
	});
});

test('formList keeps status and available for each form', async () => {
	const client = new ApickClient({ apiKey: 'key', baseUrl: 'https://api.example.test', fetch: async () => jsonResponse({
		result: { ok: true, count: 2, categories: ['노무'], forms: [
			{ key: 'hr_employment_certificate', title: '재직증명서', category: '노무', purpose: '', is_new: false, status: '서비스', available: true, field_count: 18, required_count: 5 },
			{ key: 'civil_payment_note', title: '지급각서', category: '민사', purpose: '', is_new: false, status: '준비중', available: false, field_count: 9, required_count: 3 },
		] },
	}) });
	const list = await client.formList({ keyword: '재직' });
	assert.deepEqual(list.data.result.forms.filter((form) => form.available).map((form) => form.key), ['hr_employment_certificate']);
	assert.equal(list.data.result.forms[1].status, '준비중');
});

test('courtAuctionSearch sends only the conditions given and validates them before sending', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'test-key',
		fetch: async (url, options) => {
			requests.push({ url, body: options.body });
			return jsonResponse({ data: { success: 1, items: [], total: 0, page: 1, page_size: 50, synced_at: '2026-12-01T00:00:00.000Z' }, api: { success: true, cost: 40 } });
		}
	});
	await client.courtAuctionSearch();
	assert.ok(requests[0].url.endsWith('/rest/court_auction_search'));
	assert.equal([...requests[0].body.keys()].length, 0);
	await client.courtAuctionSearch({ court: '서울중앙', kind: '아파트', sido: '서울특별시', sigungu: '강남구', saleDateFrom: '2026-12-15', saleDateTo: '2026-12-31', minPriceFrom: 100000000, minPriceTo: 300000000, status: 'all', page: 2, pageSize: 20 });
	const body = requests[1].body;
	assert.equal(body.get('court'), '서울중앙');
	assert.equal(body.get('kind'), '아파트');
	assert.equal(body.get('sido'), '서울특별시');
	assert.equal(body.get('sigungu'), '강남구');
	assert.equal(body.get('sale_date_from'), '2026-12-15');
	assert.equal(body.get('sale_date_to'), '2026-12-31');
	assert.equal(body.get('min_price_from'), '100000000');
	assert.equal(body.get('min_price_to'), '300000000');
	assert.equal(body.get('status'), 'all');
	assert.equal(body.get('page'), '2');
	assert.equal(body.get('page_size'), '20');
	assert.throws(() => client.courtAuctionSearch({ status: 'sold' }), /status/);
	assert.throws(() => client.courtAuctionSearch({ saleDateFrom: '2026/12/01' }), /saleDateFrom/);
	assert.throws(() => client.courtAuctionSearch({ pageSize: 101 }), /pageSize/);
	assert.throws(() => client.courtAuctionSearch({ page: 0 }), /page/);
	assert.throws(() => client.courtAuctionSearch([]), /options/);
	assert.equal(requests.length, 2);
});

test('court auction changes, photos and docs validate input and use the job endpoints', async () => {
	const requests = [];
	const client = new ApickClient({
		apiKey: 'test-key',
		fetch: async (url, options) => {
			requests.push({ url, method: options.method, body: options.body });
			if (String(url).endsWith('/file') || String(url).includes('/file?')) {
				return new Response(new Uint8Array([37, 80, 68, 70]), { status: 200, headers: { 'content-type': 'application/pdf' } });
			}
			return jsonResponse({ data: { success: 1, job_id: 'abc123', status: 'preparing', changes: [], next_cursor: 'c1', has_more: false }, api: { success: true, cost: 0 } }, { status: 202 });
		}
	});
	await client.courtAuctionChanges({ since: '2026-12-01T00:00:00+09:00', limit: 50, changeType: 'sold' });
	assert.ok(requests[0].url.endsWith('/rest/court_auction_changes'));
	assert.equal(requests[0].body.get('since'), '2026-12-01T00:00:00+09:00');
	assert.equal(requests[0].body.get('limit'), '50');
	assert.equal(requests[0].body.get('change_type'), 'sold');
	await client.courtAuctionChanges();
	assert.equal([...requests[1].body.keys()].length, 0);
	assert.throws(() => client.courtAuctionChanges({ changeType: 'gone' }), /changeType/);
	assert.throws(() => client.courtAuctionChanges({ limit: 501 }), /limit/);

	const photos = await client.courtAuctionPhotos({ court: '서울중앙지방법원', caseNo: '2025타경12345', itemNo: 2, idempotencyKey: 'photos-1' });
	assert.equal(photos.data.status, 'preparing');
	assert.ok(requests[2].url.endsWith('/rest/court_auction_photos'));
	assert.equal(requests[2].body.get('item_no'), '2');
	assert.equal(requests[2].body.get('idempotency_key'), 'photos-1');
	await client.courtAuctionDocs({ court: 'B000210', caseNo: '2025타경12345', docType: 'specification' });
	assert.equal(requests[3].body.get('doc_type'), 'specification');
	assert.equal(requests[3].body.get('item_no'), '1');
	assert.throws(() => client.courtAuctionDocs({ court: 'B000210', caseNo: '2025타경12345', docType: 'distribution' }), /docType/);
	assert.throws(() => client.courtAuctionPhotos({ caseNo: '2025타경12345' }), /court/);
	await client.courtAuctionDocsStatus('abc123');
	assert.ok(requests[4].url.endsWith('/rest/court_auction_docs/status'));
	assert.equal(requests[4].body.get('job_id'), 'abc123');

	await client.courtAuctionJob('abc123');
	assert.equal(requests[5].method, 'GET');
	assert.ok(requests[5].url.endsWith('/rest/court_auction_jobs/abc123'));
	const file = await client.courtAuctionJobFile('abc123', { seq: 1, kind: 'pdf' });
	assert.equal(requests[6].method, 'GET');
	assert.ok(requests[6].url.endsWith('/rest/court_auction_jobs/abc123/file?seq=1&kind=pdf'));
	assert.equal(file.contentType, 'application/pdf');
	assert.throws(() => client.courtAuctionJob('../x'), /jobId/);
	assert.throws(() => client.courtAuctionJobFile('abc123', { kind: 'exe' }), /kind/);
});

test('judgment and bundle methods send the documented REST fields', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { result: { answer: '아니오', result: false } }, api: { success: true, cost: 20 } });
	} });
	await client.buildingUseCheck({ sigunguCd: '11680', bjdongCd: '10300', bun: '12', hoNm: '301호' });
	await client.registryOwnerMatch('job_1', '홍길동');
	await client.registrySecuredRights('job_1');
	await client.registryRestrictions('job_1');
	await client.jeonseRegistryCheck('job_1', '홍길동');
	await client.debarredCheck('123-45-67890');
	await client.vehicleFloodCheck({ carNo: '12가 3456' });
	await client.vehicleRecallCheck({ vin: 'kmhxx00xxxx000000' });
	await client.usedCarCheck({ carNo: '12가3456' });
	assert.deepEqual(requests.map(r => r.url.replace('https://api.example.test', '')), [
		'/rest/building_use_check', '/rest/registry_owner_match', '/rest/registry_secured_rights', '/rest/registry_restrictions',
		'/rest/pkg_jeonse_registry_check', '/rest/debarred_check', '/rest/vehicle_flood_check', '/rest/vehicle_recall_check', '/rest/pkg_used_car_check'
	]);
	assert.deepEqual(requests[0].body, { sigunguCd: '11680', bjdongCd: '10300', bun: '12', hoNm: '301호' });
	assert.deepEqual(requests[1].body, { job_id: 'job_1', owner_name: '홍길동' });
	assert.deepEqual(requests[2].body, { job_id: 'job_1' });
	assert.deepEqual(requests[4].body, { job_id: 'job_1', owner_name: '홍길동' });
	assert.deepEqual(requests[5].body, { bizno: '1234567890' });
	assert.deepEqual(requests[6].body, { car_no: '12가3456' });
	assert.deepEqual(requests[7].body, { vin: 'KMHXX00XXXX000000' });
	assert.throws(() => client.buildingUseCheck({ bun: '12' }), /pnu or sigunguCd/);
	assert.throws(() => client.registryOwnerMatch('job_1'), /ownerName/);
	assert.throws(() => client.registrySecuredRights(''), /jobId/);
	assert.throws(() => client.usedCarCheck({}), /exactly one/);
	assert.equal(requests.length, 9);
});

test('week3 judgment and partner bundle methods send the documented REST fields', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { result: { answer: '예', result: true } }, api: { success: true, cost: 60 } });
	} });
	await client.registryTrustCheck('job_1');
	await client.registrySharedOwnership('job_1');
	await client.buildingAgeCheck({ pnu: '1111010100100010000', years: 20 });
	await client.bizActiveCheck('123-45-67890');
	await client.bizCeoMatch('1234567890', '홍길동');
	await client.partnerOnboardingCheck('123-45-67890', '홍길동');
	assert.deepEqual(requests.map(r => r.url.replace('https://api.example.test', '')), [
		'/rest/registry_trust_check', '/rest/registry_shared_ownership', '/rest/building_age_check', '/rest/biz_active_check', '/rest/biz_ceo_match', '/rest/pkg_partner_onboarding'
	]);
	assert.deepEqual(requests[0].body, { job_id: 'job_1' });
	assert.deepEqual(requests[2].body, { pnu: '1111010100100010000', years: '20' });
	assert.deepEqual(requests[3].body, { bizno: '1234567890' });
	assert.deepEqual(requests[5].body, { bizno: '1234567890', ceo_name: '홍길동' });
	assert.throws(() => client.buildingAgeCheck({ pnu: '1111010100100010000', years: 0 }), /years/);
	assert.throws(() => client.buildingAgeCheck({ bun: '12' }), /pnu or sigunguCd/);
	assert.throws(() => client.bizCeoMatch('1234567890'), /ceoName/);
	assert.equal(requests.length, 6);
});

test('sale registry bundle sends the issued registry job and seller name', async () => {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, body: Object.fromEntries(options.body) });
		return jsonResponse({ data: { result: { package: 'pkg_sale_registry_check' } }, api: { success: true, cost: 80 } });
	} });
	await client.saleRegistryCheck('job_1', '홍길동');
	assert.equal(requests[0].url, 'https://api.example.test/rest/pkg_sale_registry_check');
	assert.deepEqual(requests[0].body, { job_id: 'job_1', owner_name: '홍길동' });
	assert.throws(() => client.saleRegistryCheck('job_1'), /ownerName/);
	assert.throws(() => client.saleRegistryCheck('', '홍길동'), /jobId/);
	assert.equal(requests.length, 1);
});
