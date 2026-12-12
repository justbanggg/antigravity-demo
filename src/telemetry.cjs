const tracer = require('dd-trace').init({
  service: process.env.DD_SERVICE || 'snack-quest',
  env: process.env.DD_ENV || 'devfest',
  version: process.env.DD_VERSION || 'local',
  logInjection: true
});
const logger = require('pino')({level: 'info', base: {
  service: process.env.DD_SERVICE || 'snack-quest',
  env: process.env.DD_ENV || 'devfest', version: process.env.DD_VERSION || 'local'
}});
module.exports = {tracer, logger};
