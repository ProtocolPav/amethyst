#!/usr/bin/env bash
# Writes a release version into both manifests: the pack and module versions, and the behaviour pack's
# dependency on the resource pack. The committed manifests keep the 0.0.0 placeholder.
set -euo pipefail
VERSION="$1"
RP_UUID=$(jq -r '.header.uuid' resource_pack/manifest.json)

for manifest in behaviour_pack/manifest.json resource_pack/manifest.json; do
  jq --arg v "$VERSION" --arg rp "$RP_UUID" '
    .header.version = $v
    | .modules |= map(.version = $v)
    | if .dependencies then .dependencies |= map(if .uuid == $rp then .version = $v else . end) else . end
  ' "$manifest" > "$manifest.tmp"
  mv "$manifest.tmp" "$manifest"
done
