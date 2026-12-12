#!/usr/bin/env bash
set -euo pipefail
: "${PROJECT_ID:?Set PROJECT_ID}" "${REGION:?Set REGION}" "${DD_SITE:?Set DD_SITE}" "${DD_SECRET_VERSION:?Set numeric DD_SECRET_VERSION}"
[[ "$DD_SECRET_VERSION" =~ ^[0-9]+$ ]] || { echo 'Use a pinned secret version number'; exit 1; }
VERSION=$(git rev-parse --short HEAD)
gcloud run deploy snack-quest --project="$PROJECT_ID" --region="$REGION" --source=. \
 --service-account="snack-quest@${PROJECT_ID}.iam.gserviceaccount.com" \
 --set-secrets="DD_API_KEY=snack-quest-dd-api-key:${DD_SECRET_VERSION}" \
 --set-env-vars="DD_SERVICE=snack-quest,DD_ENV=devfest,DD_VERSION=${VERSION},DD_SITE=${DD_SITE},DD_LOGS_ENABLED=true,DD_LOGS_INJECTION=true,DD_SOURCE=nodejs,DD_TRACE_SAMPLE_RATE=1" \
 --labels="service=snack-quest" --no-allow-unauthenticated --max-instances=2 --min-instances=1 \
 --memory=512Mi --cpu=1 --no-cpu-throttling --timeout=30
gcloud run services describe snack-quest --project="$PROJECT_ID" --region="$REGION" --format='value(status.url)'
