FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg aria2 python3 python3-pip curl ca-certificates git build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev && rm -rf /var/lib/apt/lists/*
# pip install (not the single-file binary): faster start, includes the YouTube JS challenge solver
RUN pip3 install --no-cache-dir --break-system-packages -U "yt-dlp[default,curl-cffi]" bgutil-ytdlp-pot-provider
# PO-token provider server (bgutil): needs Node >=22 + canvas native deps above.
RUN git clone --depth 1 https://github.com/Brainicism/bgutil-ytdlp-pot-provider /opt/pot \
  && cd /opt/pot/server && npm ci && npx tsc && ls build/main.js
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["sh","start.sh"]
