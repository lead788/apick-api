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
