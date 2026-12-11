FROM node:22-bookworm-slim

WORKDIR /app

# No descargar los binarios de CUDA (GPU); el modelo se ejecuta en CPU
ENV ONNXRUNTIME_NODE_INSTALL=skip

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

EXPOSE 3002

CMD ["node", "server.js"]