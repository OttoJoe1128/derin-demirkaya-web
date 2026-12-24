import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:3100';
async function check(route, status = 200) {
  const response = await fetch(origin + route, { redirect: 'manual' });
  assert.equal(response.status, status, route);
  const body = await response.text();
  console.log(status, route);
  return body;
}

for (const language of ['tr', 'en']) {
  for (const path of ['', '/shop', '/koleksiyon', '/arsiv', '/atolye', '/hakkinda', '/iletisim']) {
    assert.match(await check('/' + language + path), /<html/i);
  }
  for (const path of ['/shop/1', '/koleksiyon/1']) {
    await check('/' + language + path, 404);
  }
}
assert.match(await check('/admin'), /<html/i);
for (const key of ['artworks', 'workshops']) {
  const data = JSON.parse(await check('/api/' + key));
  assert.deepEqual(data[key], []);
  assert.equal(data.total, 0);
}
await check('/api/artworks/1', 404);
await check('/api/admin/artworks', 403);
await check('/api/auth/me', 403);
assert.match(await check('/robots.txt'), /Disallow: \/\s/);

const demos = [
  ['vera-noir', 'rift', 'rest', 'folio'],
  ['lina-aras', 'delta', 'sarnic', 'kiyi'],
  ['ece-akin', 'loop', 'pulse', 'wave'],
];
for (const lang of ['tr','en']) {
  const home = await check('/'+lang);
  for (const [artist, ...works] of demos) {
    const base = '/' + lang + '/studio/' + artist;
    assert.ok(home.includes(base));
    for (const part of ['', '/journal', '/about', '/shop']) {
      const page = await check(base+part);
      assert.ok(page.includes(base+'/shop'));
    }
    for (const work of works) assert.ok((await check(base+'/shop/'+work)).includes(work));
    const foreign = demos.find(([key])=>key!==artist)[1];
    await check(base+'/shop/'+foreign,404);
  }
}
await check('/tr/studio/unknown',404);

for (const lang of ['tr','en']) {
  const base='/'+lang+'/studio/';
  assert.match(await check(base+'vera-noir/archive'),/vn-map/);
  assert.match(await check(base+'vera-noir/journal'),/id="surface"/);
  for (const work of ['rift','rest','folio']) {
    assert.match(await check(base+'vera-noir/shop/'+work),/VN–00/);
  }
  for (const other of ['lina-aras','ece-akin']) await check(base+other+'/archive',404);
}
