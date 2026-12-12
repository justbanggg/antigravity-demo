#!/usr/bin/env bash
set -euo pipefail
: "${PROJECT_ID:?Set PROJECT_ID}" "${REGION:?Set REGION}" "${DD_SITE:?Set DD_SITE}" "${DD_SECRET_VERSION:?Set numeric DD_SECRET_VERSION}"
[[ "$DD_SECRET_VERSION" =~ ^[0-9]+$ ]] || { echo 'Use a pinned secret version number'; exit 1; }
VERSION=$(git rev-parse --short HEAD)
DEPLOY_ARGS=()
[[ "${DEPLOY_NO_TRAFFIC:-false}" == true ]] && DEPLOY_ARGS+=(--no-traffic)
[[ -n "${DEPLOY_TAG:-}" ]] && DEPLOY_ARGS+=(--tag="$DEPLOY_TAG")
RUM_ENV=""
if [[ -n "${DD_RUM_APPLICATION_ID:-}" && -n "${DD_RUM_CLIENT_TOKEN:-}" ]]; then
 RUM_ENV=",DD_RUM_APPLICATION_ID=${DD_RUM_APPLICATION_ID},DD_RUM_CLIENT_TOKEN=${DD_RUM_CLIENT_TOKEN}"
fi
gcloud run deploy snack-quest --project="$PROJECT_ID" --region="$REGION" --source=. "${DEPLOY_ARGS[@]}" \
 --service-account="snack-quest@${PROJECT_ID}.iam.gserviceaccount.com" \
 --set-secrets="DD_API_KEY=snack-quest-dd-api-key:${DD_SECRET_VERSION}" \
 --update-env-vars="DEMO_STATE=${DEMO_STATE:-baseline},DEMO_STATE=${DEMO_STATE:-baseline},DD_SERVICE=snack-quest,DD_ENV=devfest,DD_VERSION=${VERSION},DD_SITE=${DD_SITE},DD_LOGS_ENABLED=true,DD_LOGS_INJECTION=true,DD_SOURCE=nodejs,DD_TRACE_SAMPLE_RATE=1${RUM_ENV}" \
 --labels="service=snack-quest" --allow-unauthenticated --max-instances=2 --min-instances=1 \
 --memory=512Mi --cpu=1 --no-cpu-throttling --timeout=30
gcloud run services describe snack-quest --project="$PROJECT_ID" --region="$REGION" --format='value(status.url)'
