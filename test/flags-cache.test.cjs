const {test}=require('node:test');const assert=require('node:assert/strict');
const {makeSelector}=require('../src/selection.cjs');const {cache,baseline}=require('../src/catalog.cjs');
for(const state of [false,true,'unavailable']) {
 test(`cold and warm cache with flag ${state}`,async()=>{
  const select=makeSelector(async()=>{if(state==='unavailable')throw new Error('provider unavailable');return {enabled:state,source:'test'};});
  for(const category of ['all','savory','sweet','drinks']) {
   cache.clear();const a=await select(category,'canary');const b=await select(category,'canary');
   assert.deepEqual(a.items,await baseline(category));assert.deepEqual(a.items,b.items);
   assert.equal(a.variant,state===true?'optimized':'baseline');
   if(state===true)assert.ok(cache.has(category));else assert.equal(cache.has(category),false);
  }
 });
}
test('cached items cannot be mutated through returned data',async()=>{
 cache.clear();const select=makeSelector(async()=>({enabled:true,source:'test'}));
 const a=await select('sweet');a.items[0].name='changed';const b=await select('sweet');assert.notEqual(b.items[0].name,'changed');
});
test('actual Datadog provider path returns safe false without configuration',async()=>{
 const {optimizedEnabled}=require('../src/flags.cjs');const d=await optimizedEnabled('control');assert.equal(d.enabled,false);
});
