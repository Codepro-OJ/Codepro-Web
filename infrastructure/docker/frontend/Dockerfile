FROM node:24-alpine AS web
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY apps/frontend/ ./apps/frontend/
RUN npm run build:web

FROM node:24-alpine

WORKDIR /app

COPY apps/web/package*.json ./apps/web/
RUN cd apps/web && npm ci --omit=dev

COPY apps/web/ ./apps/web/
COPY frontend/ ./frontend/
COPY --from=web /app/frontend/dist/ ./frontend/dist/
COPY favicon.ico ./favicon.ico

EXPOSE 8888

CMD ["node", "apps/web/server.js"]
