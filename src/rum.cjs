// Only the browser's public client token belongs here. Never expose DD_API_KEY.
function browserConfigScript(env = process.env) {
  if (!env.DD_RUM_APPLICATION_ID || !env.DD_RUM_CLIENT_TOKEN) return '/* RUM is not configured for this environment. */';
  const config = {
    applicationId: env.DD_RUM_APPLICATION_ID,
    clientToken: env.DD_RUM_CLIENT_TOKEN,
    site: env.DD_SITE || 'datadoghq.com',
    service: 'snack-quest-web', env: env.DD_ENV || 'devfest', version: env.DD_VERSION || 'local',
    sessionSampleRate: 100, sessionReplaySampleRate: 100, traceSampleRate: 100,
    traceContextInjection: 'sampled', trackResources: true,
    trackUserInteractions: true, trackLongTasks: true, defaultPrivacyLevel: 'mask-user-input'
  };
  return `window.SNACK_RUM_ENABLED = true; if (window.DD_RUM) { window.DD_RUM.init(Object.assign(${JSON.stringify(config)}, {
    allowedTracingUrls: [{ match: function (url) {
      try { var target = new URL(url, window.location.href);
        return target.origin === window.location.origin && target.pathname === '/get';
      } catch (_) { return false; }
    }, propagatorTypes: ['datadog', 'tracecontext'] }]
  })); window.DD_RUM.setGlobalContextProperty('demo', { synthetic: true }); }`;
}
module.exports = {browserConfigScript};
