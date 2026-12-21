#!/usr/bin/env node
/**
 * Tells Bing (and Yandex, Seznam, Naver via IndexNow) that the site changed, so it is
 * re-crawled within minutes. Free, no account. Google does not use IndexNow; use Search Console.
 * The key file public/d6633c2db23d965165f6595d9ad8b18e.txt must be deployed first.
 *
 * Usage: node scripts/indexnow.mjs
 */
const HOST = 'singh-hempreet.web.app';
const KEY = 'd6633c2db23d965165f6595d9ad8b18e';
const urls = ['https://' + HOST + '/'];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: 'https://' + HOST + '/' + KEY + '.txt', urlList: urls }),
});
if (res.ok || res.status === 202) console.log('✔ IndexNow: Bing & co. notified (' + res.status + ').');
else { console.error('✖ IndexNow responded ' + res.status + ': ' + (await res.text()).slice(0, 200)); process.exit(1); }
