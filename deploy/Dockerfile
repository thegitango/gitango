# The image of Gitango. First build Gitango for Alpine Linux, then the image:
#
#   zuri restore
#   zuri bundle --format dir --target x86_64-unknown-linux-musl --target aarch64-unknown-linux-musl
#   docker build -f deploy/Dockerfile -t gitango .

FROM --platform=$BUILDPLATFORM alpine:3.25 AS program
ARG TARGETARCH
COPY dist /dist
RUN case "$TARGETARCH" in \
      amd64) name=x86_64 ;; \
      arm64) name=aarch64 ;; \
      *) echo "Gitango doesn't support $TARGETARCH." >&2; exit 1 ;; \
    esac; \
    mv /dist/gitango-*-"$name"-unknown-linux-musl /gitango

FROM alpine:3.25
LABEL org.opencontainers.image.title="Gitango" \
      org.opencontainers.image.description="Self hosted Git repositories, built to replace GitHub, Bitbucket and GitLab" \
      org.opencontainers.image.source="https://github.com/thegitango/gitango" \
      org.opencontainers.image.licenses="MIT"

# tini ends the processes that Git leaves behind.
RUN apk add --no-cache ca-certificates git ssl_client tini tzdata \
    && addgroup -g 1000 gitango \
    && adduser -D -u 1000 -G gitango -h /data -H gitango \
    && install -d -o gitango -g gitango -m 750 /data \
    && ln -s /opt/gitango/gitango /usr/local/bin/gitango

COPY --from=program /gitango /opt/gitango

# The ports are always 3000 and 2222 in the container. Publish them as other ones.
# Fewer threads for the JIT compiler use less memory.
ENV HOME=/data \
    GITANGO_DATA=/data \
    GITANGO_WEB_HOST=0.0.0.0 \
    GITANGO_WEB_PORT=3000 \
    GITANGO_SSH_PORT=2222 \
    ZURI_JIT_THREADS=2

USER gitango
WORKDIR /data
VOLUME /data
EXPOSE 3000 2222

HEALTHCHECK --interval=30s --timeout=10s --start-period=2m --start-interval=2s \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/healthz \
    || wget -q -O /dev/null --no-check-certificate https://127.0.0.1:3000/healthz

ENTRYPOINT ["tini", "--", "gitango"]
CMD ["serve"]
