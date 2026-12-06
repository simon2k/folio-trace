#!/bin/sh
set -eu
if [ "${1:-}" = test ]; then
  shift
  exec /usr/local/bin/fixture.test -test.v "$@"
fi
exec /usr/local/bin/fixture "$@"
