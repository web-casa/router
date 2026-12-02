# Build the Go Streamable HTTP example into a small image.
# Build context is examples/mcp/ (see compose.yaml).
FROM golang:1.25-alpine AS build
WORKDIR /src
COPY go/http-server/go.mod go/http-server/go.sum ./
RUN go mod download
COPY go/http-server/*.go ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /mcp-server .

FROM alpine:3.22
RUN adduser -D -H mcp
USER mcp
COPY --from=build /mcp-server /usr/local/bin/mcp-server
# Listen on all interfaces inside the container; only the proxy publishes a port.
ENV ADDR=0.0.0.0:8080
EXPOSE 8080
ENTRYPOINT ["mcp-server"]
