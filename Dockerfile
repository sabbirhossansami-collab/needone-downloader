FROM node:20-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg aria2 python3 python3-pip curl ca-certificates git && rm -rf /var/lib/apt/lists/*
# pip install (not the single-file binary): faster start, includes the YouTube JS challenge solver
RUN pip3 install --no-cache-dir --break-system-packages -U "yt-dlp[default]"
# Optional: PO-token provider (reduces "Sign in to confirm you're not a bot" blocks). The build never fails if this step fails.
RUN (pip3 install --no-cache-dir --break-system-packages -U bgutil-ytdlp-pot-provider \
  && git clone --depth 1 https://github.com/Brainicism/bgutil-ytdlp-pot-provider /opt/pot \
  && cd /opt/pot/server && npm ci --silent && npx tsc) || echo "pot provider skipped"
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["sh","start.sh"]
