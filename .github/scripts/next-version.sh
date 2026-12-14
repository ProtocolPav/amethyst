#!/usr/bin/env bash
# Prints the next release version from the commits since the last v* tag (Conventional Commits):
#   major: a "type!:" subject or a "BREAKING CHANGE" footer
#   minor: a "feat" commit
#   patch: anything else that changed the packs or package.json
# Prints nothing when no commit since the last release changed the packs.
set -euo pipefail

LAST_TAG=$(git describe --tags --abbrev=0 --match 'v[0-9]*.[0-9]*.[0-9]*' 2>/dev/null || true)
if [ -z "$LAST_TAG" ]; then
  echo "1.0.0"
  exit 0
fi

if git diff --quiet "$LAST_TAG" HEAD -- behaviour_pack resource_pack package.json; then
  exit 0
fi

MESSAGES=$(git log "$LAST_TAG..HEAD" --no-merges --format='%B')
SUBJECTS=$(git log "$LAST_TAG..HEAD" --no-merges --format='%s')

IFS=. read -r MAJOR MINOR PATCH <<< "${LAST_TAG#v}"
if echo "$SUBJECTS" | grep -qE '^[a-z]+(\([^)]*\))?!:' || echo "$MESSAGES" | grep -qE '^BREAKING[ -]CHANGE:'; then
  echo "$((MAJOR + 1)).0.0"
elif echo "$SUBJECTS" | grep -qE '^feat(\([^)]*\))?:'; then
  echo "$MAJOR.$((MINOR + 1)).0"
else
  echo "$MAJOR.$MINOR.$((PATCH + 1))"
fi
