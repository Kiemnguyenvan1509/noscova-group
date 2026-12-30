# syntax=docker/dockerfile:1.7
# NOSCOVA website + Payload CMS — production image (Next.js standalone)
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
# npm skips an optional package silently when its download fails, and the build then breaks: check and retry.
RUN for i in 1 2 3; do npm ci --no-audit --no-fund && node -e "require('libsql')" && exit 0; done; exit 1

FROM deps AS builder
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Both end up inside the built pages. Changes in the .env secret do not invalidate the build cache; these arguments do.
ARG NEXT_PUBLIC_SITE_URL NOINDEX
# The build pre-renders pages from the CMS, so it needs the database.
# The .env is mounted as a BuildKit secret: it is never stored in an image layer.
# "noscova-build" marks this step so that scripts/deploy.sh can clear its cache.
RUN --mount=type=secret,id=env,target=/app/.env echo noscova-build && npm run build

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Output tracing misses libsql's platform binary (loaded dynamically by the SQLite adapter,
# which payload.config imports even when Postgres is used) → copy it explicitly.
COPY --from=deps --chown=nextjs:nodejs /app/node_modules/@libsql ./node_modules/@libsql
RUN mkdir -p /app/media && chown nextjs:nodejs /app/media
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
