# The VenueDesk demo at venuedesk.lab.xavidiaz.com: the built app on
# unprivileged nginx (port 8080, uid 101), so it runs with a read-only root
# filesystem and no capabilities. nginx also forwards /api/ to the OBOP
# backend (OBOP_URL) and adds its key (OBOP_KEY) on the way, so the key is
# never in the JavaScript a browser downloads.
FROM docker.io/library/node:24-slim AS build
WORKDIR /src
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack prepare pnpm@12.29.0 --activate && pnpm install --frozen-lockfile
COPY . .
# The app calls /api on its own address and sends no token of its own.
RUN printf 'VITE_OBOP_URL=\nVITE_OBOP_TOKEN=\n' > .env.production.local && pnpm run build

FROM docker.io/nginxinc/nginx-unprivileged:alpine
LABEL org.opencontainers.image.source=https://github.com/xavidiaz/VenueDesk
# The image's entrypoint fills in ${OBOP_URL} and ${OBOP_KEY} from the
# environment at start-up. The result goes to /tmp, the one writable place.
ENV NGINX_ENVSUBST_OUTPUT_DIR=/tmp NGINX_ENVSUBST_FILTER=OBOP_
COPY deploy/nginx.conf.template /etc/nginx/templates/venuedesk.conf.template
RUN echo 'include /tmp/venuedesk.conf;' > /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist/ /usr/share/nginx/html/
EXPOSE 8080
