#!/usr/bin/env bash
# Build every example server (each entry's `build` in servers.json), then connect to each one with the harness.
# Usage: bash examples/mcp/test.sh [id ...]   (ids from servers.json)
set -euo pipefail
cd "$(dirname "$0")"
node harness/src/probe.ts "$@"
