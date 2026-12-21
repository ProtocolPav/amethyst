#!/usr/bin/env bash
# Prints the resource pack's version for the release version given as $1: the version of the release that last
# changed resource_pack/, or $1 itself if it changed since the last release.
# Players download the resource pack again whenever its version changes, so it only changes with the pack.
set -euo pipefail
VERSION="$1"
CURRENT=$(git rev-parse HEAD:resource_pack)

# Go back through the releases for as long as they carry this same resource pack
while read -r TAG; do
  [[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || continue
  [ "$(git rev-parse --verify --quiet "$TAG:resource_pack" || true)" = "$CURRENT" ] || break
  VERSION="${TAG#v}"
done < <(git tag --merged HEAD --sort=-version:refname --list 'v*')

echo "$VERSION"
