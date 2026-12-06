FROM golang:1.25.0-alpine@sha256:f18a072054848d87a8077455f0ac8a25886f2397f88bfdd222d6fafbb5bba440 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY *.go ./
RUN CGO_ENABLED=0 go build -mod=readonly -o /fixture . && CGO_ENABLED=0 go test -mod=readonly -c -o /fixture.test

FROM busybox:1.37.0-musl@sha256:f6a95d611e0a8780fabdb2aec43e31275b2720dfefa3e41b16835bfc42454478 AS runtime
COPY --from=build /fixture /usr/local/bin/fixture
COPY IMMUDb-LICENSE NOTICE.md /usr/share/licenses/ledger-fixture/
USER 3322:3322
ENTRYPOINT ["/usr/local/bin/fixture"]

FROM runtime AS verification
COPY --from=build /fixture.test /usr/local/bin/fixture.test
COPY --chmod=755 verify-entrypoint.sh /usr/local/bin/verify-entrypoint
ENTRYPOINT ["/usr/local/bin/verify-entrypoint"]
