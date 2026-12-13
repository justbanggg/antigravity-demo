const {test}=require('node:test');const assert=require('node:assert/strict');
const {makeApp}=require('../src/app.cjs');const {cache}=require('../src/catalog.cjs');
test('HTTP /get serves all valid cold categories and a repeated warm request',async()=>{
 const server=makeApp().listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 try{for(const category of ['sweet','drinks','all','savory']){cache.clear();const url=`http://127.0.0.1:${server.address().port}/get?category=${category}`;const first=await fetch(url);assert.equal(first.status,200,`cold ${category}`);const a=await first.json();const second=await fetch(url);assert.equal(second.status,200);const b=await second.json();assert.deepEqual(a.items,b.items);assert.ok(a.items.length>0);}}
 finally{await new Promise(r=>server.close(r));}
});
