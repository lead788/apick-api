import { ApickClient } from '../src/index.js';

const apick = new ApickClient(process.env.APICK_API_KEY);

const page = await apick.webReader('https://example.com/', { format: 'markdown', maxChars: 4000 });
console.log(page.data.markdown || page.data.content);

const search = await apick.webSearch({ query: '에이픽', sources: ['naver'], limit: 5 });
console.log(search.data.job_id);

let job = await apick.getWebJob(search.data.job_id);
while (job.data.status !== 'completed' && job.data.status !== 'failed') {
	await new Promise((resolve) => setTimeout(resolve, 3000));
	job = await apick.getWebJob(search.data.job_id);
}
console.log(job.data.status, job.data.result);
