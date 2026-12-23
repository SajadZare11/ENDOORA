# Multi-stage production build for Endoora Next.js Frontend
# Designed for 100% self-hosted, offline-resilient operation inside Iran
FROM node:24-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy root & workspace manifests
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/ui/package.json ./packages/ui/
COPY packages/contracts/package.json ./packages/contracts/

RUN --mount=type=cache,target=/root/.npm ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci --prefer-offline

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

ARG NEXT_PUBLIC_MEDIA_CDN_URL=""
ARG NEXT_PUBLIC_LIVEKIT_URL=""
ARG NEXT_PUBLIC_SERVER_TTS_ENABLED="1"
ARG NEXT_PUBLIC_SERVER_STT_ENABLED="1"
ENV NEXT_PUBLIC_MEDIA_CDN_URL=$NEXT_PUBLIC_MEDIA_CDN_URL
ENV NEXT_PUBLIC_LIVEKIT_URL=$NEXT_PUBLIC_LIVEKIT_URL
ENV NEXT_PUBLIC_SERVER_TTS_ENABLED=$NEXT_PUBLIC_SERVER_TTS_ENABLED
ENV NEXT_PUBLIC_SERVER_STT_ENABLED=$NEXT_PUBLIC_SERVER_STT_ENABLED
ENV ENDOORA_API_INTERNAL_URL=http://api:8000
RUN node --experimental-strip-types scripts/check-listening-assets.mjs --filtered
RUN node --experimental-strip-types scripts/check-speaking-audio.mjs --filtered
RUN mkdir -p apps/web/public && npm run build --workspace=@endoora/web && node scripts/deduplicate-public.mjs

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy static assets and standalone bundle
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "apps/web/server.js"]
