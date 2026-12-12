const tracer = require('dd-trace').init({
  service: process.env.DD_SERVICE || 'snack-quest',
  env: process.env.DD_ENV || 'devfest',
  version: process.env.DD_VERSION || 'local',
  logInjection: true
});
tracer.use('express', {hooks: {request(span, req) {
  if (req.snackContext) {
    span.setTag('request.id', req.snackContext.requestId);
    span.setTag('snack.category', req.snackContext.category);
    span.setTag('demo.state', process.env.DEMO_STATE || 'local');
  }
  if (req.snackError) {
    span.setTag('error', req.snackError);
    span.setTag('error.code', req.snackError.code || 'SNACK_REQUEST_FAILED');
  }
}}});
const logger = require('pino')({level: 'info', base: {
  service: process.env.DD_SERVICE || 'snack-quest',
  env: process.env.DD_ENV || 'devfest', version: process.env.DD_VERSION || 'local',
  demo_state: process.env.DEMO_STATE || 'local'
}});
module.exports = {tracer, logger};
