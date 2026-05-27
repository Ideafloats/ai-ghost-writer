FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY server.js ./
COPY src/ ./src/

EXPOSE 3005

CMD ["node", "server.js"]
