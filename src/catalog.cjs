const snacks=require('../data/snacks.json');
const {tracer}=require('./telemetry.cjs');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const cache=new Map([['savory',snacks.filter(s=>s.category==='savory')]]);
async function loadCatalog() {
  return tracer.trace('catalog.load',{resource:'fixture catalog',tags:{'demo.simulated_io':true}},async()=>{
    await wait(60); // Controlled demo delay. This is not a real database.
    return snacks;
  });
}
async function baseline(category) {
  const all=await loadCatalog();return all.filter(s=>category==='all'||s.category===category).map(s=>({...s}));
}
async function buggy(category) {
  return tracer.trace('catalog.cache',{tags:{'cache.hit':cache.has(category)}},()=>{
    // Lab regression: assumes every category was prewarmed.
    if (!cache.has(category)) {
      const error = new Error(`CATALOG_CACHE_MISS: /get category=${category} requested an entry that was never loaded`);
      error.name = 'CatalogCacheMissError';
      error.code = 'CATALOG_CACHE_MISS';
      throw error;
    }
    return cache.get(category).map(s=>({...s}));
  });
}
async function optimized(category) {
  return tracer.trace('catalog.cache',{tags:{'cache.hit':cache.has(category)}},async()=>{
    let items=cache.get(category);
    if (!items) {items=(await loadCatalog()).filter(s=>category==='all'||s.category===category);cache.set(category,items);}
    return items.map(s=>({...s}));
  });
}
module.exports={baseline,buggy,optimized,cache};
