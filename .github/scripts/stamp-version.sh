#!/usr/bin/env bash
# Writes the release versions into both manifests. $1 is the behaviour pack's version, which is the release's version,
# and $2 the resource pack's (see resource-pack-version.sh). Each goes into the pack and module versions, and the
# behaviour pack's dependency on the resource pack gets $2. The committed manifests keep the 0.0.0 placeholder.
set -euo pipefail
BP_VERSION="$1"
RP_VERSION="$2"
RP_UUID=$(jq -r '.header.uuid' resource_pack/manifest.json)

stamp() {
  local manifest="$1" version="$2"
  jq --arg v "$version" --arg rp "$RP_UUID" --arg rpv "$RP_VERSION" '
    .header.version = $v
    | .modules |= map(.version = $v)
    | if .dependencies then .dependencies |= map(if .uuid == $rp then .version = $rpv else . end) else . end
  ' "$manifest" > "$manifest.tmp"
  mv "$manifest.tmp" "$manifest"
}

stamp behaviour_pack/manifest.json "$BP_VERSION"
stamp resource_pack/manifest.json "$RP_VERSION"
