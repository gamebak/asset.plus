// Submit every URL in sitemap.xml to IndexNow (Bing, Yandex, Seznam, Naver and others).
// Run after a deploy: npm run indexnow
// GitHub Pages serves this file too; it holds nothing secret (the IndexNow key is public by design).
const fs = require('fs');
const path = require('path');

const HOST = 'asset.plus';
const KEY = 'ef2c27a20b06b8b42382a2b4dee9385f';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

async function main() {
  // IndexNow fetches this file to check we own the site, so it must be live first.
  const res = await fetch(KEY_LOCATION, { cache: 'no-store' });
  const body = res.ok ? (await res.text()).trim() : '';
  if (body !== KEY) {
    console.error(`Key file not live yet at ${KEY_LOCATION} (HTTP ${res.status}). Deploy first.`);
    process.exit(1);
  }

  const sitemap = fs.readFileSync(path.join(__dirname, 'sitemap.xml'), 'utf8');
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

  const submit = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
  });

  // 200 = accepted, 202 = accepted, key check pending. Anything else is an error.
  console.log(`Submitted ${urlList.length} URLs: HTTP ${submit.status} ${submit.statusText}`);
  const text = await submit.text();
  if (text) console.log(text);
  if (submit.status !== 200 && submit.status !== 202) process.exit(1);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
