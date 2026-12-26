FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src/ src/
COPY public/ public/
RUN npm run build -- --mode netlify

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 scripts/configure-assets.sh /usr/local/bin/configure-assets.sh
COPY --chmod=755 deploy/configure-container.sh /docker-entrypoint.d/40-infinite-8bit-config.sh
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY --from=build /app/public/assets/ /usr/share/nginx/html/assets/
COPY --from=build /app/public/robots.txt /usr/share/nginx/html/robots.txt
COPY --from=build /app/public/sitemap.xml /usr/share/nginx/html/sitemap.xml
