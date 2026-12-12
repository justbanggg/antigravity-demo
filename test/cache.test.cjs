const {test}=require('node:test');const assert=require('node:assert/strict');
const select=require('../src/selection.cjs');
const {cache,baseline}=require('../src/catalog.cjs');
for(const category of ['all','savory','sweet','drinks']) {
 test(`first and repeated ${category} requests return the correct cached items`,async()=>{
  cache.clear();
  const first=await select(category);
  assert.ok(cache.has(category),'first request populates the missing cache entry');
  const repeated=await select(category);
  assert.deepEqual(first.items,await baseline(category));
  assert.deepEqual(repeated.items,first.items);
 });
}
test('a caller cannot mutate the catalog through a cached response',async()=>{
 cache.clear();const first=await select('sweet');
 first.items[0].name='changed';
 assert.notEqual((await select('sweet')).items[0].name,'changed');
 assert.deepEqual((await select('sweet')).items,await baseline('sweet'));
});
