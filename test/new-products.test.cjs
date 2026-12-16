'use strict';
// 2026-12-15 신규 상품 85종과 범용 callApi. 가짜 fetch 로 경로·본문·응답 형태만 확인한다(실호출 없음).
const test = require('node:test');
const assert = require('node:assert/strict');
const { ApickClient, ApickBinaryResult, SERVICES } = require('../src/index.cjs');

function jsonResponse(body, status = 200) {
	return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}
function clientWith(handler) {
	const requests = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		requests.push({ url, options, body: options.body ? JSON.parse(options.body) : null });
		return handler ? handler(url, options) : jsonResponse({ data: { ok: true }, api: { success: true, cost: 40 } });
	} });
	return { client, requests };
}

test('new plain products post JSON to their endpoint', async () => {
	const { client, requests } = clientWith();
	const out = await client.courtAuctionRights({ case_no: '2099타경1234', court: '가상지방법원' });
	assert.equal(requests[0].url, 'https://api.example.test/rest/court_auction_rights');
	assert.equal(requests[0].options.headers['Content-Type'], 'application/json');
	assert.deepEqual(requests[0].body, { case_no: '2099타경1234', court: '가상지방법원' });
	assert.equal(out.data.ok, true);
	await client.bizSearchCafe();
	assert.deepEqual(requests[1].body, {});
	assert.throws(() => client.bizSearchCafe('cafe'), TypeError);
	assert.equal(SERVICES.registryAiAnalysis.endpoint, '/rest/registry_ai_analysis');
});

test('registry AI analysis returns JSON or a PDF binary result', async () => {
	const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46]);
	let asPdf = false;
	const { client } = clientWith(() => asPdf
		? new Response(pdf, { status: 200, headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="report.pdf"' } })
		: jsonResponse({ data: { summary_cards: {} }, api: { success: true, cost: 40 } }));
	const json = await client.registryAiAnalysis({ text: '가상 등기부 원문' });
	assert.ok(json.data.summary_cards);
	asPdf = true;
	const file = await client.registryAiAnalysis({ text: '가상 등기부 원문', format: 'pdf' });
	assert.ok(file instanceof ApickBinaryResult);
});

test('approval products send auth plus product fields and fetch results by transactionId', async () => {
	const { client, requests } = clientWith(() => jsonResponse({ data: { transactionId: 'a'.repeat(32), status: 'AUTH_REQUESTED' }, api: { success: true, cost: 20 } }));
	await client.requestFamilyCertBasic({ name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', rrn: '9001011234567', issue_reason: '1' });
	assert.equal(requests[0].url, 'https://api.example.test/rest/req_family_cert_basic');
	assert.equal(requests[0].body.name, '홍길동');
	assert.equal(requests[0].body.rrn, '9001011234567');
	await client.getFamilyCertBasic('a'.repeat(32));
	assert.equal(requests[1].url, 'https://api.example.test/rest/get_family_cert_basic');
	assert.deepEqual(requests[1].body, { transactionId: 'a'.repeat(32) });
	assert.throws(() => client.getFamilyCertBasic('nope'), /transactionId/);
	assert.throws(() => client.requestFamilyCertBasic({ rrn: '9001011234567' }), TypeError, '인증이 필요한 상품은 간편인증 입력을 요구한다');
	await client.requestVehicleOwnerVerify({ carNumber: '12가3456', ownerName: '홍길동' });
	assert.deepEqual(requests[2].body, { carNumber: '12가3456', ownerName: '홍길동' });
});

test('callApi reaches any product key and validates it', async () => {
	const { client, requests } = clientWith();
	await client.callApi('identi_card/1', { name: '홍길동' }, { timeoutMs: 5000 });
	assert.equal(requests[0].url, 'https://api.example.test/rest/identi_card/1');
	await client.callApi('/rest/court_auction_stats', {});
	assert.equal(requests[1].url, 'https://api.example.test/rest/court_auction_stats');
	assert.throws(() => client.callApi('../admin'), TypeError);
	assert.throws(() => client.callApi('court_auction?x=1'), TypeError);
	assert.throws(() => client.callApi('court_auction', {}, { timeoutMs: -1 }));
});

test('court auction rights analysis bundle: request, result by job_id and sync call', async () => {
	const { client, requests } = clientWith(() => jsonResponse({ data: { job_id: 'a'.repeat(32), status: 'waiting' }, api: { success: true, cost: 0 } }));
	await client.courtAuctionTotalAiRequest({ court: '가상지방법원', case_no: '2099타경1234', item_no: 1 });
	assert.equal(requests[0].url, 'https://api.example.test/rest/court_auction_total_ai/request');
	assert.deepEqual(requests[0].body, { court: '가상지방법원', case_no: '2099타경1234', item_no: 1 });
	await client.courtAuctionTotalAiResult('a'.repeat(32));
	assert.equal(requests[1].url, 'https://api.example.test/rest/court_auction_total_ai/result');
	assert.deepEqual(requests[1].body, { job_id: 'a'.repeat(32) });
	await client.courtAuctionRightsAi({ court: '가상지방법원', case_no: '2099타경1234', item_no: 1, registry_job_ids: ['b'.repeat(32)] });
	assert.equal(requests[2].url, 'https://api.example.test/rest/court_auction_rights_ai');
	assert.throws(() => client.courtAuctionRightsAiResult(''), TypeError);
	assert.equal(SERVICES.courtAuctionTotalAi.endpoint, '/rest/court_auction_total_ai');
	for (const name of ['dartFinancialTrend', 'dartOwnership', 'dartCompanyReport']) await client[name]({ corpName: '가상회사' });
	assert.deepEqual(requests.slice(3).map((r) => r.url.replace('https://api.example.test', '')), ['/rest/dart_financial_trend', '/rest/dart_ownership', '/rest/dart_company_report']);
});
