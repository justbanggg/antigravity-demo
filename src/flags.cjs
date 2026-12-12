const {tracer, logger} = require('./telemetry.cjs');
const {OpenFeature} = require('@openfeature/server-sdk');
const local = process.env.FEATURE_FLAGS_MODE === 'local';
if (local && process.env.K_SERVICE) throw new Error('Local flag overrides are forbidden on Cloud Run');
if (!local && process.env.DD_API_KEY) {
  // Defaults apply until configuration is available. No request-time network call.
  OpenFeature.setProvider(tracer.openfeature);
} else if (!local) {
  logger.warn('No Datadog API key. Feature flag will use safe default false.');
}
async function optimizedEnabled(targetingKey) {
  if (local) return {enabled:process.env.LOCAL_FLAG_ENABLED === 'true',source:'local-rehearsal'};
  try {
    const d=await OpenFeature.getClient().getBooleanDetails('get-optimization-v2', false, {targetingKey});
    return {enabled:d.value,source:d.reason || 'datadog'};
  } catch (err) {logger.warn({err},'Flag evaluation failed, using baseline');return {enabled:false,source:'default'};}
}
module.exports={optimizedEnabled};
