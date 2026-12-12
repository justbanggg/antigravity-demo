const {tracer,logger}=require('./telemetry.cjs'); // Must precede Express import.
const express=require('express');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const select=require('./selection.cjs');
const {browserConfigScript}=require('./rum.cjs');
const valid=new Set(['all','savory','sweet','drinks']);
function makeApp() {
  const app=express();app.disable('x-powered-by');
  app.use('/rum/chunks',express.static(path.join(__dirname,'../node_modules/@datadog/browser-rum/bundle/chunks')));
  app.get('/rum/datadog-rum.js',(_req,res)=>res.sendFile(path.join(__dirname,'../node_modules/@datadog/browser-rum/bundle/datadog-rum.js')));
  app.get('/rum-sdk.js',(_req,res)=>res.sendFile(path.join(__dirname,'../node_modules/@datadog/browser-rum/bundle/datadog-rum.js')));
  app.get('/rum-config.js',(_req,res)=>res.set('Cache-Control','no-store').type('application/javascript').send(browserConfigScript()));
  app.get(['/healthz','/api/health'],(_req,res)=>res.json({status:'ok'}));
  app.get('/get',async(req,res)=>{
    const requestId=randomUUID();const started=performance.now();
    const category=typeof req.query.category==='string'?req.query.category:'all';
    if (!valid.has(category)) return res.status(400).json({error:'Invalid category',requestId});
    const cohort=req.get('x-demo-cohort')==='canary'?'canary':'control';
    const span=tracer.scope().active();
    span?.setTag('resource.name','GET /get');
    span?.setTag('snack.category',category);span?.setTag('demo.cohort',cohort);
    try {
      const result=await tracer.trace('snack.select',{resource:'select category'},()=>select(category,cohort));
      span?.setTag('get.variant',result.variant);span?.setTag('feature_flag.get_optimization_v2',result.variant==='optimized');
      const durationMs=+(performance.now()-started).toFixed(2);
      logger.info({request_id:requestId,route:'/get',category,cohort,variant:result.variant,flag_source:result.flagSource,status:200,duration_ms:durationMs},'Snack selection completed');
      res.set('Cache-Control','no-store').json({...result,requestId,durationMs});
    } catch(err) {
      span?.setTag('error',err);
      logger.error({err,request_id:requestId,route:'/get',category,cohort,status:500,duration_ms:+(performance.now()-started).toFixed(2)},'Snack selection failed');
      res.status(500).json({error:'Snack machine jammed. Try another category.',requestId});
    }
  });
  app.use(express.static(path.join(__dirname,'../public')));
  return app;
}
module.exports={makeApp};
