FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY app.js ./
COPY orders.js ./
COPY security-check.js ./
COPY public/ ./public/

EXPOSE 3001

CMD ["npm", "start"]
