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
async function cached(category) {
  return tracer.trace('catalog.cache',{tags:{'cache.hit':cache.has(category)}},async()=>{
    // The first request for a category must load it before reading the cache.
    if (!cache.has(category)) {
      const all=await loadCatalog();
      cache.set(category,all.filter(s=>category==='all'||s.category===category));
    }
    return cache.get(category).map(s=>({...s}));
  });
}
module.exports={baseline,cached,cache};
