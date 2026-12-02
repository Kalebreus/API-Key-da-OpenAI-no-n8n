FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json package-lock.json server.js ./
COPY --chown=node:node public/ ./public/
USER node
ENV HOST=0.0.0.0
EXPOSE 3000
CMD ["node", "server.js"]
