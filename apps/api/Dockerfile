FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages packages
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY apps/api apps/api
RUN pnpm --filter @smartstudy/types build
RUN pnpm --filter @smartstudy/config build
RUN pnpm --filter @smartstudy/ai build
RUN pnpm --filter @smartstudy/database build
RUN pnpm --filter @smartstudy/database db:generate
RUN pnpm --filter @smartstudy/api build

FROM base AS runner
ENV NODE_ENV=production
COPY --chown=node:node --from=build /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --chown=node:node --from=build /app/apps/api/dist ./apps/api/dist
COPY --chown=node:node --from=build /app/packages/ai ./packages/ai
COPY --chown=node:node --from=build /app/packages/config ./packages/config
COPY --chown=node:node --from=build /app/packages/database ./packages/database
COPY --chown=node:node --from=build /app/packages/types ./packages/types
RUN mkdir -p /app/uploads && chown -R node:node /app
USER node
WORKDIR /app/apps/api
CMD ["node", "dist/main.js"]
