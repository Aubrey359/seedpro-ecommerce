# Storefront image for Render (deploy/render.md). Builds the Vite site, then
# serves it with the Bun server in src/server/render.ts.
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1
WORKDIR /app
ENV NODE_ENV=production
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY --from=build /app/dist/client ./dist/client
COPY src ./src
COPY tsconfig.json ./
EXPOSE 10000
CMD ["bun", "src/server/render.ts"]
