FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=datadog/serverless-init:1 /datadog-init /app/datadog-init
COPY . .
ENV NODE_ENV=production PORT=8080 DD_FEATURE_FLAGS_ENABLED=false DD_SERVICE=snack-quest DD_ENV=devfest DD_LOGS_ENABLED=true DD_LOGS_INJECTION=true DD_SOURCE=nodejs DD_TRACE_SAMPLE_RATE=1
EXPOSE 8080
ENTRYPOINT ["/app/datadog-init"]
CMD ["node","src/server.cjs"]
