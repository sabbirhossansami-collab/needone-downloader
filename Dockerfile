FROM node:20-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg aria2 python3 python3-pip curl ca-certificates && rm -rf /var/lib/apt/lists/*
# pip install (not the single-file binary): starts faster and includes the YouTube JS challenge solver
RUN pip3 install --no-cache-dir --break-system-packages -U "yt-dlp[default]"
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["node","server.js"]
