#!/usr/bin/env bash
# Runner for Shanti News Clickbait Filter Tuner CLI
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
ROOT_DIR="$(dirname "$(dirname "$DIR")")"

cd "$ROOT_DIR"
npx tsx "$DIR/clickbait_tuner.ts" "$@"
