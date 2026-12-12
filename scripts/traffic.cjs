const base=process.argv[2]||'http://localhost:8080';const rounds=Number(process.argv[3]||10);
const token=process.env.DEMO_ID_TOKEN;
if(!Number.isInteger(rounds)||rounds<1||rounds>1000)throw new Error('Rounds must be 1..1000');
(async()=>{for(let n=0;n<rounds;n++)for(const category of ['savory','sweet','drinks','all'])for(const cohort of ['control','canary']){const r=await fetch(`${base}/get?category=${category}`,{headers:{'x-demo-cohort':cohort,...(token?{Authorization:`Bearer ${token}`}:{})}});const b=await r.json();console.log(JSON.stringify({category,cohort,status:r.status,requestId:b.requestId,variant:b.variant,durationMs:b.durationMs}));await new Promise(r=>setTimeout(r,100));}})().catch(e=>{console.error(e.message);process.exitCode=1;});
