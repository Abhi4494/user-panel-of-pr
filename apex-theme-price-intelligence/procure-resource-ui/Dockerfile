# ── Stage 1: Build ──────────────────────────────────────────────
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

# ── Stage 2: Publish to Verdaccio ───────────────────────────────
# This runs as a one-shot container (CMD), NOT during build (RUN),
# because verdaccio must be running when we publish.
FROM node:22-alpine AS publish

WORKDIR /app
COPY --from=build /app /app

RUN apk add --no-cache curl

ENV VERDACCIO_URL=http://verdaccio:4873

CMD set -e && \
    : "${VERDACCIO_USER:?VERDACCIO_USER is required}" && \
    : "${VERDACCIO_PASSWORD:?VERDACCIO_PASSWORD is required}" && \
    echo "Waiting for Verdaccio at ${VERDACCIO_URL}..." && \
    until curl -sf "${VERDACCIO_URL}/-/ping" > /dev/null 2>&1; do sleep 1; done && \
    echo "Verdaccio is ready." && \
    AUTH=$(printf '%s:%s' "${VERDACCIO_USER}" "${VERDACCIO_PASSWORD}" | base64 | tr -d '\n') && \
    echo "//verdaccio:4873/:_auth=${AUTH}" > ~/.npmrc && \
    echo "registry=${VERDACCIO_URL}/" >> ~/.npmrc && \
    echo "always-auth=true" >> ~/.npmrc && \
    echo "Publishing @procure-resource/ui to Verdaccio..." && \
    npm publish --registry "${VERDACCIO_URL}" 2>&1 || echo "Package version may already exist — continuing" && \
    echo "Done!"
