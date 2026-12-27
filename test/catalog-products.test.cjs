'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ApickClient } = require('../src/index.cjs');

function recorder() {
	const calls = [];
	const client = new ApickClient({ apiKey: 'test-key', baseUrl: 'https://api.example.test', fetch: async (url, options) => {
		calls.push({ url, method: options.method, body: options.body });
		return new Response(JSON.stringify({ data: {}, api: { success: true, cost: 0 } }), { headers: { 'content-type': 'application/json' } });
	} });
	return { calls, client };
}

test('approval verdict methods call the request and result routes', async () => {
	const { calls, client } = recorder();
	await client.requestVehicleTuningCheck({ name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', carNumber: '12가3456', rrn: '1234567' });
	await client.getVehicleTotalLossCheck('a'.repeat(32));
	assert.equal(calls[0].url, 'https://api.example.test/rest/req_vehicle_tuning_check');
	assert.equal(JSON.parse(calls[0].body).carNumber, '12가3456');
	assert.equal(calls[1].url, 'https://api.example.test/rest/get_vehicle_total_loss_check');
	assert.deepEqual(JSON.parse(calls[1].body), { transactionId: 'a'.repeat(32) });
});

test('lookup methods post the documented fields as JSON', async () => {
	const { calls, client } = recorder();
	await client.ipVpnCheck({ ip: '8.8.8.8' });
	await client.bidContractLookup({});
	assert.equal(calls[0].url, 'https://api.example.test/rest/ip_vpn_check');
	assert.deepEqual(JSON.parse(calls[0].body), { ip: '8.8.8.8' });
	assert.equal(calls[1].url, 'https://api.example.test/rest/bid_contract_lookup');
});

test('new video models use the job routes', async () => {
	const { calls, client } = recorder();
	await client.createVideoJob('wan', 'a cat');
	await client.getVideoJob('happyhorse', 'b'.repeat(32));
	assert.equal(calls[0].url, 'https://api.example.test/rest/wan/jobs');
	assert.equal(calls[1].url, 'https://api.example.test/rest/happyhorse/jobs/' + 'b'.repeat(32));
});

test('file products upload multipart parts and keep the other fields', async () => {
	const { calls, client } = recorder();
	await client.pdfMerge({ pdf1: Buffer.from('a'), pdf2: Buffer.from('b') });
	await client.identiCard1({ name: '홍길동', rrn1: '900101', rrn2: '1234567', date: '20200101' });
	assert.equal(calls[0].url, 'https://api.example.test/rest/pdf_merge');
	assert.ok(calls[0].body.get('pdf1') instanceof Blob);
	assert.ok(calls[0].body.get('pdf2') instanceof Blob);
	assert.equal(calls[1].url, 'https://api.example.test/rest/identi_card/1');
	assert.equal(calls[1].body.get('rrn1'), '900101');
});

test('hometax approval products accept a certificate and path lookups use GET', async () => {
	const { calls, client } = recorder();
	await client.requestPowerBill({ name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', customerNo: '1' });
	await client.imageBatchResult('c'.repeat(32), 0);
	assert.equal(calls[0].url, 'https://api.example.test/rest/req_power_bill');
	assert.equal(calls[1].method, 'GET');
	assert.equal(calls[1].url, 'https://api.example.test/rest/image-generation/jobs/' + 'c'.repeat(32) + '/images/0');
	assert.throws(() => client.imageBatchStatus('../x'), RangeError);
});

test('numbered files beyond the first two are uploaded, not sent as text', async () => {
	const { calls, client } = recorder();
	await client.pdfMerge({ pdf1: Buffer.from('%PDF-1'), pdf2: Buffer.from('%PDF-2'), pdf3: Buffer.from('%PDF-3') });
	await client.imageSimilarity({ image: Buffer.from('a'), compare_image1: Buffer.from('b'), compare_image2: Buffer.from('c') });
	assert.equal(calls[0].body.get('pdf3').name, 'pdf3.pdf');
	assert.equal(calls[0].body.get('pdf3').type, 'application/pdf');
	assert.ok(calls[1].body.get('compare_image2') instanceof Blob);
});

test('bad file inputs fail before any request', async () => {
	const { calls, client } = recorder();
	for (const image of ['', 'https://example.com/a.png', 123, { path: 'x' }, Buffer.alloc(0), require('node:os').tmpdir()]) {
		await assert.rejects(() => client.ocrIdenti1({ image }), (error) => error instanceof TypeError || error instanceof RangeError);
	}
	assert.equal(calls.length, 0);
});

test('approval inputs are validated and extra auth fields are kept', async () => {
	const { calls, client } = recorder();
	const auth = { name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'pass', telco: 'S' };
	assert.throws(() => client.requestVehicleTuningCheck({ phone: auth.phone, carNumber: '1' }), TypeError);
	assert.throws(() => client.requestPccc({ certificate: { password: 'p' } }), TypeError);
	await client.requestEmployment(auth);
	await client.requestPccc(auth);
	assert.equal(calls[0].body.get ? calls[0].body.get('telco') : JSON.parse(calls[0].body).telco, 'S');
	assert.equal(calls[1].body.get('birthday'), '19900101');
	assert.equal(calls[1].body.get('provider'), 'pass');
	assert.equal(calls.length, 2);
});

test('list inputs are sent as JSON arrays', async () => {
	const { calls, client } = recorder();
	await client.emailRiskBatch({ emails: ['a@example.com', 'b@example.com'] });
	assert.deepEqual(JSON.parse(calls[0].body).emails, ['a@example.com', 'b@example.com']);
});

test('a stalled or broken response body ends with an ApickApiError', async () => {
	const json = { headers: { 'content-type': 'application/json' } };
	for (const [stream, code] of [[{ start() {} }, 'APICK_TIMEOUT'], [{ start(c) { c.error(new Error('reset test-key')); } }, 'APICK_NETWORK_ERROR']]) {
		const client = new ApickClient({ apiKey: 'test-key', timeoutMs: 1000, fetch: async () => new Response(new ReadableStream(stream), json) });
		await assert.rejects(() => client.ipVpnCheck({ ip: '8.8.8.8' }), (error) => error.code === code && !error.message.includes('test-key'));
	}
});

test('a server message never carries the API key', async () => {
	const client = new ApickClient({ apiKey: 'test-key', fetch: async () => new Response('{"data":{"error":"bad key test-key"}}', { status: 400, headers: { 'content-type': 'application/json' } }) });
	await assert.rejects(() => client.ipVpnCheck({ ip: '8.8.8.8' }), (error) => !error.message.includes('test-key'));
});

test('ftyp files keep their own type', async () => {
	const { calls, client } = recorder();
	const heic = Buffer.from('\0\0\0\x18ftypheic0000', 'latin1');
	await client.ocrIdenti1({ image: heic });
	await client.ocrIdenti1({ image: new Blob([heic], { type: 'image/x-custom' }) });
	assert.equal(calls[0].body.get('image').type, 'image/heic');
	assert.equal(calls[0].body.get('image').name, 'image.heic');
	assert.equal(calls[1].body.get('image').type, 'image/x-custom');
});

test('one-call packages and threat lookups use the documented routes', async () => {
	const { calls, client } = recorder();
	const auth = { name: '홍길동', birthDate: '19900101', phone: '01012345678', authProvider: 'kakao', business_no: '1234567890', year: '2025' };
	for (const [method, key] of [['Healthcare', 'healthcare'], ['VatFiling', 'vat_filing'], ['FranchiseSales', 'franchise_sales'], ['CounterpartyDocs', 'counterparty_docs']]) {
		await client['requestPkg' + method + 'Check'](auth);
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/req_pkg_' + key + '_check');
		assert.equal(JSON.parse(calls.at(-1).body).business_no, '1234567890');
		await client['getPkg' + method + 'Check']('d'.repeat(32));
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/get_pkg_' + key + '_check');
	}
	for (const [method, key, input] of [['vehicleTotalCheck', 'pkg_vehicle_total_check', { car_no: '12가3456' }], ['realestateTotalCheck', 'pkg_realestate_total_check', { address: '서울특별시 중구 세종대로 110' }], ['threatIpCheck', 'threat_ip_check', { ip: '8.8.8.8' }], ['threatWalletCheck', 'threat_wallet_check', { address: '0x0' }], ['threatPhoneCheck', 'threat_phone_check', { phone: '2025550100' }], ['threatIpList', 'threat_ip_list', { page: 1, limit: 100 }], ['ipThreat', 'ip_threat', { ip: '8.8.8.8' }], ['ipThreatBulk', 'ip_threat/bulk', { ips: ['8.8.8.8', '1.1.1.1'] }], ['ipThreatFeed', 'ip_threat/feed', { since: 1 }]]) {
		await client[method](input);
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/' + key);
		assert.deepEqual(JSON.parse(calls.at(-1).body), input);
	}
});

test('file conversion methods upload the file field and keep its name', async () => {
	const { calls, client } = recorder();
	const file = new File(['x'], '계약서.hwp');
	for (const [method, path, extra] of [['fileConvert', 'file_convert', { to: 'docx' }], ['hwpToPdf', 'hwp_to_pdf', {}], ['fileToMarkdown', 'file_to_markdown', {}]]) {
		await client[method]({ file, filename: '계약서.hwp', ...extra });
		const call = calls.at(-1);
		assert.equal(call.url, 'https://api.example.test/rest/' + path);
		assert.equal(call.body.get('file').name, '계약서.hwp');
		assert.equal(call.body.get('filename'), '계약서.hwp');
		assert.equal(call.body.get('to'), extra.to || null);
	}
	await client.fileConvertFormats();
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/file_convert/formats');
	assert.equal(calls.at(-1).method, 'GET');
});

test('watermark removal uploads files and sends the rights confirmation', async () => {
	const { calls, client } = recorder();
	const file = (name) => new File(['x'], name);
	await client.removeWatermarkImage({ image: file('a.png'), logo: file('logo.png'), mode: 'logo', rights_confirmed: '1' });
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/remove_watermark_image');
	assert.equal(calls.at(-1).body.get('image').name, 'a.png');
	assert.equal(calls.at(-1).body.get('logo').name, 'logo.png');
	assert.equal(calls.at(-1).body.get('mask'), null);
	assert.equal(calls.at(-1).body.get('rights_confirmed'), '1');
	await client.removeWatermarkPdf({ pdf: file('a.pdf'), text: '초안', rights_confirmed: '1' });
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/remove_watermark_pdf');
	assert.equal(calls.at(-1).body.get('text'), '초안');
	await client.removeWatermarkVideo({ video: file('a.mp4'), regions: '10,10,100,40', rights_confirmed: '1' });
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/remove_watermark_video');
	assert.equal(calls.at(-1).body.get('regions'), '10,10,100,40');
});

test('property value lookups and map issuance call their own endpoints', async () => {
	const { calls, client } = recorder();
	const address = '서울특별시 가상구 가상로 1';
	for (const [method, path, input] of [['buildingStdValue', 'building_std_value', { address, dong: '7층', ho: 'B-87호', page_size: '5000' }], ['houseMarketValue', 'house_market_value', { address, base_date: '2026-12-01' }], ['propertyTradeCases', 'property_trade_cases', { property_type: 'factory', address, period_months: '12' }], ['requestCadastralMap', 'req_cadastral_map', { address }], ['requestForestMap', 'req_forest_map', { address }]]) {
		await client[method](input);
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/' + path);
		assert.deepEqual(Object.fromEntries(calls.at(-1).body), input);
	}
	await client.getCadastralMap('a'.repeat(32));
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/get_cadastral_map');
	await client.getForestMap('b'.repeat(32));
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/get_forest_map');
	assert.equal(calls.at(-1).body.get('transactionId'), 'b'.repeat(32));
});

test('registry PDF analysis uploads the pdf field with an optional type', async () => {
	const { calls, client } = recorder();
	const pdf = new File(['x'], '등기부등본.pdf');
	await client.registryPdfParse({ pdf, type: 'corporate' });
	assert.equal(calls.at(-1).url, 'https://api.example.test/rest/registry_pdf_parse');
	assert.equal(calls.at(-1).body.get('pdf').name, '등기부등본.pdf');
	assert.equal(calls.at(-1).body.get('type'), 'corporate');
	await client.registryPdfParse({ pdf });
	assert.equal(calls.at(-1).body.get('type'), null);
});

test('bank account lookups call their own request and result endpoints', async () => {
	const { calls, client } = recorder();
	const input = { name: '홍길동', birthDate: '19900101', phone: '01000000000', authProvider: 'kakao', accountNumber: '12345678901234' };
	for (const [request, get, key] of [
		['requestKbAccountList', 'getKbAccountList', 'kb_account_list'],
		['requestKbTransactionHistory', 'getKbTransactionHistory', 'kb_transaction_history'],
		['requestKbBizAccountList', 'getKbBizAccountList', 'kb_biz_account_list'],
		['requestKbBizTransactionHistory', 'getKbBizTransactionHistory', 'kb_biz_transaction_history'],
		['requestIbkAccountList', 'getIbkAccountList', 'ibk_account_list'],
		['requestIbkTransactionHistory', 'getIbkTransactionHistory', 'ibk_transaction_history'],
		['requestIbkBizAccountList', 'getIbkBizAccountList', 'ibk_biz_account_list'],
		['requestIbkBizTransactionHistory', 'getIbkBizTransactionHistory', 'ibk_biz_transaction_history'],
		['requestHanaAccountList', 'getHanaAccountList', 'hana_account_list'],
		['requestHanaTransactionHistory', 'getHanaTransactionHistory', 'hana_transaction_history'],
		['requestHanaBizAccountList', 'getHanaBizAccountList', 'hana_biz_account_list'],
		['requestHanaBizTransactionHistory', 'getHanaBizTransactionHistory', 'hana_biz_transaction_history'],
		['requestNhAccountList', 'getNhAccountList', 'nh_account_list'],
		['requestNhTransactionHistory', 'getNhTransactionHistory', 'nh_transaction_history'],
		['requestKbAccountDetail', 'getKbAccountDetail', 'kb_account_detail'],
		['requestKbBizAccountDetail', 'getKbBizAccountDetail', 'kb_biz_account_detail'],
		['requestIbkAccountDetail', 'getIbkAccountDetail', 'ibk_account_detail'],
		['requestIbkBizAccountDetail', 'getIbkBizAccountDetail', 'ibk_biz_account_detail'],
		['requestHanaAccountDetail', 'getHanaAccountDetail', 'hana_account_detail'],
		['requestHanaBizAccountDetail', 'getHanaBizAccountDetail', 'hana_biz_account_detail'],
		['requestNhAccountDetail', 'getNhAccountDetail', 'nh_account_detail'],
		['requestKbTransferLimit', 'getKbTransferLimit', 'kb_transfer_limit'],
		['requestKbBizTransferLimit', 'getKbBizTransferLimit', 'kb_biz_transfer_limit'],
		['requestIbkTransferLimit', 'getIbkTransferLimit', 'ibk_transfer_limit'],
		['requestIbkBizTransferLimit', 'getIbkBizTransferLimit', 'ibk_biz_transfer_limit'],
		['requestHanaTransferLimit', 'getHanaTransferLimit', 'hana_transfer_limit'],
		['requestHanaBizTransferLimit', 'getHanaBizTransferLimit', 'hana_biz_transfer_limit'],
		['requestNhTransferLimit', 'getNhTransferLimit', 'nh_transfer_limit'],
		['requestKbPassbookCopy', 'getKbPassbookCopy', 'kb_passbook_copy'],
		['requestKbBizPassbookCopy', 'getKbBizPassbookCopy', 'kb_biz_passbook_copy'],
		['requestIbkPassbookCopy', 'getIbkPassbookCopy', 'ibk_passbook_copy'],
		['requestIbkBizPassbookCopy', 'getIbkBizPassbookCopy', 'ibk_biz_passbook_copy'],
		['requestHanaPassbookCopy', 'getHanaPassbookCopy', 'hana_passbook_copy'],
		['requestHanaBizPassbookCopy', 'getHanaBizPassbookCopy', 'hana_biz_passbook_copy'],
		['requestNhPassbookCopy', 'getNhPassbookCopy', 'nh_passbook_copy'],
		['requestKbBankBundle', 'getKbBankBundle', 'kb_bank_bundle'],
		['requestKbBizBankBundle', 'getKbBizBankBundle', 'kb_biz_bank_bundle'],
		['requestIbkBankBundle', 'getIbkBankBundle', 'ibk_bank_bundle'],
		['requestIbkBizBankBundle', 'getIbkBizBankBundle', 'ibk_biz_bank_bundle'],
		['requestHanaBankBundle', 'getHanaBankBundle', 'hana_bank_bundle'],
		['requestHanaBizBankBundle', 'getHanaBizBankBundle', 'hana_biz_bank_bundle'],
		['requestShinhanBizAccountList', 'getShinhanBizAccountList', 'shinhan_biz_account_list'],
		['requestShinhanBizTransactionHistory', 'getShinhanBizTransactionHistory', 'shinhan_biz_transaction_history'],
		['requestShinhanBizAccountDetail', 'getShinhanBizAccountDetail', 'shinhan_biz_account_detail'],
		['requestShinhanBizPassbookCopy', 'getShinhanBizPassbookCopy', 'shinhan_biz_passbook_copy'],
		['requestShinhanBizBankBundle', 'getShinhanBizBankBundle', 'shinhan_biz_bank_bundle'],
		['requestNhBankBundle', 'getNhBankBundle', 'nh_bank_bundle'],
		['requestShinhanBizTransferLimit', 'getShinhanBizTransferLimit', 'shinhan_biz_transfer_limit'],
		['requestWooriBizTransferLimit', 'getWooriBizTransferLimit', 'woori_biz_transfer_limit'],
		['requestNhBizTransferLimit', 'getNhBizTransferLimit', 'nh_biz_transfer_limit'],
		['requestBccardBizCardLimit', 'getBccardBizCardLimit', 'bccard_biz_card_limit'],
		['requestShinhancardBizCardLimit', 'getShinhancardBizCardLimit', 'shinhancard_biz_card_limit'],
		['requestHanacardBizCardLimit', 'getHanacardBizCardLimit', 'hanacard_biz_card_limit'],
		['requestHanaBizCardLimit', 'getHanaBizCardLimit', 'hana_biz_card_limit'],
		['requestWooriBizCardLimit', 'getWooriBizCardLimit', 'woori_biz_card_limit'],
		['requestShinhanBizCardLimit', 'getShinhanBizCardLimit', 'shinhan_biz_card_limit'],
		['requestLottecardBizCardList', 'getLottecardBizCardList', 'lottecard_biz_card_list'],
		['requestLottecardBizTransactionHistory', 'getLottecardBizTransactionHistory', 'lottecard_biz_transaction_history'],
		['requestLottecardBizCardLimit', 'getLottecardBizCardLimit', 'lottecard_biz_card_limit'],
		['requestSamsungcardBizCardList', 'getSamsungcardBizCardList', 'samsungcard_biz_card_list'],
		['requestSamsungcardBizTransactionHistory', 'getSamsungcardBizTransactionHistory', 'samsungcard_biz_transaction_history'],
		['requestSamsungcardBizCardLimit', 'getSamsungcardBizCardLimit', 'samsungcard_biz_card_limit'],
		['requestWooricardBizCardList', 'getWooricardBizCardList', 'wooricard_biz_card_list'],
		['requestWooricardBizTransactionHistory', 'getWooricardBizTransactionHistory', 'wooricard_biz_transaction_history'],
		['requestWooricardBizCardLimit', 'getWooricardBizCardLimit', 'wooricard_biz_card_limit'],
		['requestNhcardBizCardList', 'getNhcardBizCardList', 'nhcard_biz_card_list'],
		['requestNhcardBizTransactionHistory', 'getNhcardBizTransactionHistory', 'nhcard_biz_transaction_history'],
		['requestNhcardBizCardLimit', 'getNhcardBizCardLimit', 'nhcard_biz_card_limit'],
		['requestHyundaicardBizCardList', 'getHyundaicardBizCardList', 'hyundaicard_biz_card_list'],
		['requestHyundaicardBizTransactionHistory', 'getHyundaicardBizTransactionHistory', 'hyundaicard_biz_transaction_history'],
		['requestHyundaicardBizCardLimit', 'getHyundaicardBizCardLimit', 'hyundaicard_biz_card_limit'],
		['requestWooriBizAccountList', 'getWooriBizAccountList', 'woori_biz_account_list'],
		['requestWooriBizTransactionHistory', 'getWooriBizTransactionHistory', 'woori_biz_transaction_history'],
		['requestWooriBizAccountDetail', 'getWooriBizAccountDetail', 'woori_biz_account_detail'],
		['requestNhBizAccountList', 'getNhBizAccountList', 'nh_biz_account_list'],
		['requestNhBizTransactionHistory', 'getNhBizTransactionHistory', 'nh_biz_transaction_history'],
		['requestKbcardBizCardList', 'getKbcardBizCardList', 'kbcard_biz_card_list'],
		['requestKbcardBizCardLimit', 'getKbcardBizCardLimit', 'kbcard_biz_card_limit'],
		['requestKbcardBizCardDetail', 'getKbcardBizCardDetail', 'kbcard_biz_card_detail'],
		['requestKbcardBizTransactionHistory', 'getKbcardBizTransactionHistory', 'kbcard_biz_transaction_history'],
		['requestKbcardBizTransactionDetail', 'getKbcardBizTransactionDetail', 'kbcard_biz_transaction_detail'],
		['requestKbcardBizStatement', 'getKbcardBizStatement', 'kbcard_biz_statement'],
		['requestKbcardBizNextPayment', 'getKbcardBizNextPayment', 'kbcard_biz_next_payment'],
		['requestKbcardBizOverdue', 'getKbcardBizOverdue', 'kbcard_biz_overdue'],
		['requestKbcardBizMonthlyUsage', 'getKbcardBizMonthlyUsage', 'kbcard_biz_monthly_usage'],
		['requestKbcardBizSlipHistory', 'getKbcardBizSlipHistory', 'kbcard_biz_slip_history'],
		['requestHanaBizCardList', 'getHanaBizCardList', 'hana_biz_card_list'],
		['requestHanaBizCardTransactionHistory', 'getHanaBizCardTransactionHistory', 'hana_biz_card_transaction_history'],
		['requestHanacardBizCardList', 'getHanacardBizCardList', 'hanacard_biz_card_list'],
		['requestHanacardBizTransactionHistory', 'getHanacardBizTransactionHistory', 'hanacard_biz_transaction_history'],
		['requestShinhanBizCardList', 'getShinhanBizCardList', 'shinhan_biz_card_list'],
		['requestShinhanBizCardTransactionHistory', 'getShinhanBizCardTransactionHistory', 'shinhan_biz_card_transaction_history'],
		['requestWooriBizCardList', 'getWooriBizCardList', 'woori_biz_card_list'],
		['requestIbkBizCardList', 'getIbkBizCardList', 'ibk_biz_card_list'],
		['requestIbkBizCardLimit', 'getIbkBizCardLimit', 'ibk_biz_card_limit'],
		['requestIbkBizCardTransactionHistory', 'getIbkBizCardTransactionHistory', 'ibk_biz_card_transaction_history'],
		['requestIbkBizCardTransactionDetail', 'getIbkBizCardTransactionDetail', 'ibk_biz_card_transaction_detail'],
		['requestIbkBizMonthlyUsage', 'getIbkBizMonthlyUsage', 'ibk_biz_monthly_usage'],
		['requestIbkBizNextPayment', 'getIbkBizNextPayment', 'ibk_biz_next_payment'],
		['requestIbkBizStatement', 'getIbkBizStatement', 'ibk_biz_statement'],
		['requestIbkBizOverdue', 'getIbkBizOverdue', 'ibk_biz_overdue'],
		['requestIbkBizSlipHistory', 'getIbkBizSlipHistory', 'ibk_biz_slip_history'],
		['requestIbkBizTransitHistory', 'getIbkBizTransitHistory', 'ibk_biz_transit_history'],
	]) {
		await client[request](input);
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/req_' + key);
		await client[get]('a'.repeat(32));
		assert.equal(calls.at(-1).url, 'https://api.example.test/rest/get_' + key);
	}
});
