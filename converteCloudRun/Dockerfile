FROM jrottenberg/ffmpeg:6.0-alpine

WORKDIR /app

# Se for Node
RUN apk add --no-cache nodejs npm

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080
CMD ["node", "index.js"]
