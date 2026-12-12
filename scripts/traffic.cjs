const base=(process.argv[2] || 'http://127.0.0.1:3000').replace(/\/$/,'');
const rounds=Number(process.argv[3] || 3);
(async()=>{for(let n=0;n<rounds;n++)for(const category of ['savory','sweet','drinks','all']){
 const r=await fetch(`${base}/get?category=${category}`);const b=await r.json();
 console.log(JSON.stringify({category,status:r.status,requestId:b.requestId,traceId:b.traceId,variant:b.variant,errorCode:b.errorCode}));
 await new Promise(resolve=>setTimeout(resolve,100));
}})().catch(error=>{console.error(error.message);process.exitCode=1;});
