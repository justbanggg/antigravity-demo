const {baseline,optimized}=require('./catalog.cjs');
const {optimizedEnabled}=require('./flags.cjs');
function makeSelector(evaluate=optimizedEnabled) {
  return async function select(category,cohort='control') {
    let flag;
    try {flag=await evaluate(cohort);} catch {flag={enabled:false,source:'error-default'};}
    const enabled=flag.enabled===true;
    return {items:await (enabled?optimized:baseline)(category),variant:enabled?'optimized':'baseline',flagSource:flag.source};
  };
}
module.exports=makeSelector();
module.exports.makeSelector=makeSelector;
