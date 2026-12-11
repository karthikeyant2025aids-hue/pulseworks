FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy dependencies from Stage 1
COPY --from=dependencies /app/node_modules ./node_modules

# Copy application configuration
COPY package*.json ./

# Copy application source code
COPY server.js ./

EXPOSE 5000

CMD ["node", "server.js"]

