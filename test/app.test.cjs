const {test}=require('node:test');const assert=require('node:assert/strict');
const {makeApp}=require('../src/app.cjs');
async function request(url) {const server=makeApp().listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));try{return await fetch(`http://127.0.0.1:${server.address().port}${url}`).then(async r=>({status:r.status,body:await r.json()}));}finally{await new Promise(resolve=>server.close(resolve));}}
test('health endpoint',async()=>assert.equal((await request('/api/health')).status,200));
test('prewarmed savory category returns snacks',async()=>{const r=await request('/get?category=savory');assert.equal(r.status,200);assert.equal(r.body.items.length,3);assert.ok(r.body.items.every(s=>s.category==='savory'));});
test('unknown category is a client error',async()=>assert.equal((await request('/get?category=unknown')).status,400));
