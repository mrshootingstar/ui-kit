#!/bin/sh
# Snapshots the contract into contract/history/ on the branch, then builds dist/ and commits it on a
# detached release commit that only the tag points to, so branches never track dist/.
# Usage: pnpm release (version comes from package.json).
# Heavy steps run under nice; any failure returns to the starting branch.
set -eu

version="v$(node -p "require('./package.json').version")"
branch="$(git symbolic-ref --quiet --short HEAD || true)"

fail() {
  echo "release: $1" >&2
  exit 1
}

[ -n "$branch" ] || fail "start from a branch, not a detached HEAD."
[ -z "$(git status --porcelain)" ] || fail "working tree is not clean."
if git rev-parse -q --verify "refs/tags/$version" >/dev/null; then
  fail "tag $version already exists."
fi
[ ! -e "contract/history/$version" ] || fail "contract/history/$version already exists."

restore() {
  status=$?
  if [ "$(git symbolic-ref --quiet --short HEAD || true)" != "$branch" ]; then
    git checkout --quiet --force "$branch"
  fi
  [ "$status" -eq 0 ] || echo "release: failed; back on $branch, no tag created unless reported above." >&2
  exit "$status"
}
trap restore EXIT INT TERM

# Shared machine: wait until the 1-minute load average drops below the logical CPU count.
heavy() {
  cpus="$(sysctl -n hw.logicalcpu)"
  while :; do
    load="$(sysctl -n vm.loadavg | awk '{ print $2 }')"
    awk -v load="$load" -v cpus="$cpus" 'BEGIN { exit !(load < cpus) }' && break
    echo "release: load $load >= $cpus CPUs, waiting..." >&2
    sleep 30
  done
  nice -n 10 "$@"
}

heavy pnpm tokens
[ -z "$(git status --porcelain -- src/tokens tokens)" ] ||
  fail "generated tokens differ from tokens/ sources; run pnpm tokens and commit first."

heavy pnpm check
heavy pnpm build
heavy pnpm package-check
# Reviewed visual baselines must exist outside git (see README, "Visual snapshots"); a missing one fails.
heavy pnpm build-storybook
heavy pnpm visual

# The released snapshot is the reference for the next release's contract gate.
mkdir "contract/history/$version"
cp contract/*.txt contract/manifest.json "contract/history/$version/"
git add "contract/history/$version"
git commit --quiet -m "chore(release): snapshot the $version contract"

git checkout --quiet --detach
git add --force dist
git commit --quiet -m "chore(release): $version"
git tag -a "$version" -m "$version"

echo "Tagged $version with dist/. Push it with: git push origin $version"
