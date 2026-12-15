FROM node:22.24.0 as base
WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY --chown=node:node package.json pnpm-lock.yaml ./
COPY --chown=node:node tsconfig.json ./

RUN sed -i 's/"prepare": "husky install"/"prepare": ""/' ./package.json

FROM base as builder

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY --chown=node:node ./src ./src
COPY --chown=node:node ./prisma ./prisma
COPY --chown=node:node .env .

COPY --chown=node:node ./data ./data

RUN npx prisma generate
RUN npx tsc
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm prune --prod

FROM base as production

COPY --chown=node:node ./data ./data
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/prisma ./prisma
COPY --chown=node:node --from=builder /app/node_modules ./node_modules

ENV NODE_ENV=production

EXPOSE 4000

CMD node dist/index.js
