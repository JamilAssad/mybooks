# Stage 1: Build gosu
FROM golang:1.26.12 AS gosu-builder

RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /src

RUN git clone --depth 1 --branch 1.20 \
    https://github.com/tianon/gosu.git .

RUN CGO_ENABLED=0 go build \
    -trimpath \
    -ldflags="-d -w" \
    -o /gosu \
    .

# Stage 2: MySQL
FROM mysql:8.4

RUN microdnf upgrade -y \
    && microdnf remove -y mysql-shell \
    && microdnf clean all

COPY --from=gosu-builder /gosu /usr/local/bin/gosu

RUN chmod +x /usr/local/bin/gosu \
    && gosu --version \
    && gosu nobody true

COPY init.sql /docker-entrypoint-initdb.d/init.sql