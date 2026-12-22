#!/usr/bin/env bash
# dev → main PR에서 무엇을 리뷰할지 정한다. 기능별 리뷰는 기능 브랜치 → dev PR에서 끝난 것으로 본다.
#
# 입력: BASE_REF, HEAD_SHA, GITHUB_REPOSITORY, GH_TOKEN
# 출력(GITHUB_OUTPUT):
#   drill        리뷰받지 않은 변경이 있어 드릴 리뷰가 필요한지
#   integration  기능끼리 부딪히는지 볼 통합 리뷰가 필요한지
#   reviewed_in  둘 다 필요 없을 때, 이미 리뷰된 PR 번호
set -euo pipefail

out=.code-review
base="origin/$BASE_REF"
mkdir -p "$out"
: > "$out/scope.txt"
: > "$out/feature-files.txt"
: > "$out/conflicts.diff"
: > "$out/contracts.txt"
: > "$out/features.txt"

git_() { git -c core.quotePath=false "$@"; }

# 리뷰된 채로 dev에 머지된 PR 번호를 출력한다. 확인하지 못하면 리뷰되지 않은 것으로 본다.
reviewed_pr() {
  local sha=$1 pr checks comments
  pr=$(gh api "repos/$GITHUB_REPOSITORY/commits/$sha/pulls" \
    --jq "[.[] | select(.base.ref == \"dev\" and .merged_at != null and .head.sha == \"$sha\")][0].number // empty" 2>/dev/null) || return 0
  [ -n "$pr" ] || return 0
  checks=$(gh api "repos/$GITHUB_REPOSITORY/commits/$sha/check-runs?per_page=100" \
    --jq '[.check_runs[] | select(.name == "AI 리뷰" and .conclusion == "success")] | length' 2>/dev/null) || return 0
  # 액션은 워크플로가 main과 다르면 아무것도 하지 않고 성공으로 끝나므로, 총평이 달렸는지도 본다.
  comments=$(gh api "repos/$GITHUB_REPOSITORY/issues/$pr/comments?per_page=100" \
    --jq '[.[] | select(.user.login == "claude[bot]" or .user.login == "github-actions[bot]")] | length' 2>/dev/null) || return 0
  if [ "${checks:-0}" -gt 0 ] && [ "${comments:-0}" -gt 0 ]; then echo "$pr"; fi
}

features=0
unreviewed=0
last_pr=""
last_range=""

for commit in $(git rev-list --first-parent --reverse "$base..$HEAD_SHA"); do
  subject=$(git log -1 --format=%s "$commit")
  if git rev-parse -q --verify "$commit^2" > /dev/null; then
    head=$(git rev-parse "$commit^2")
    range="$commit^1...$commit^2"
    git show --remerge-diff --format='### %s' "$commit" > "$out/merge.tmp"
    if [ "$(wc -l < "$out/merge.tmp")" -gt 2 ]; then cat "$out/merge.tmp" >> "$out/conflicts.diff"; fi
    # main을 dev에 합친 커밋은 기능이 아니다.
    if git merge-base --is-ancestor "$head" "$base"; then continue; fi
  else
    head=$commit
    range="$commit^..$commit"
  fi

  features=$((features + 1))
  pr=$(reviewed_pr "$head")
  if [ -n "$pr" ]; then
    label="F$features [PR $pr] $subject"
  else
    label="F$features [리뷰 안 됨] $subject"
    unreviewed=$((unreviewed + 1))
    git_ diff --name-only --no-renames "$range" >> "$out/scope.txt"
  fi
  last_pr=$pr
  last_range=$range

  echo "$label" >> "$out/features.txt"
  git_ diff --name-only --no-renames "$range" -- src ':(exclude)src/demo/demoData.ts' \
    | sed "s/^/F$features	/" >> "$out/feature-files.txt"
  # 다른 기능이 기대고 있을 수 있는 줄: export, 캐시 키, 저장소 키
  {
    echo "### $label"
    git_ diff -U0 "$range" -- src ':(exclude)src/demo/demoData.ts' \
      | grep -E '^(\+\+\+ |[-+][^-+].*(export |queryKey|localStorage|sessionStorage|_KEY))|^[-+](export |queryKey)' || true
  } >> "$out/contracts.txt"
done
rm -f "$out/merge.tmp"
sort -u -o "$out/scope.txt" "$out/scope.txt"

# 둘 이상의 기능이 고친 파일
cut -f2 "$out/feature-files.txt" | sort | uniq -d > "$out/shared-files.txt"
: > "$out/shared.diff"
if [ -s "$out/shared-files.txt" ]; then
  tr '\n' '\0' < "$out/shared-files.txt" \
    | xargs -0 git diff -W --no-renames "$base...$HEAD_SHA" -- > "$out/shared.diff"
fi

# 기능 하나가 리뷰받은 그대로 올라가는 경우에만 건너뛴다.
same_as_reviewed=false
if [ "$features" -eq 1 ] && [ "$unreviewed" -eq 0 ] && [ ! -s "$out/conflicts.diff" ] \
  && [ "$(git rev-list --count --no-merges "$HEAD_SHA..$base")" -eq 0 ] \
  && cmp -s <(git diff "$last_range") <(git diff "$base...$HEAD_SHA"); then
  same_as_reviewed=true
fi

drill=false
integration=false
reviewed_in=""
if [ "$features" -eq 0 ]; then
  # 기능을 찾지 못했는데 diff가 있으면 전체를 리뷰한다.
  git_ diff --name-only --no-renames "$base...$HEAD_SHA" > "$out/scope.txt"
  [ ! -s "$out/scope.txt" ] || drill=true
elif [ "$same_as_reviewed" = true ]; then
  reviewed_in=$last_pr
else
  [ "$unreviewed" -eq 0 ] || drill=true
  # 리뷰 안 된 기능 하나뿐이면 드릴 리뷰가 전부 보므로 통합해서 볼 것이 없다.
  if [ "$features" -gt 1 ] || [ "$unreviewed" -eq 0 ] || [ -s "$out/conflicts.diff" ]; then integration=true; fi
fi

{
  echo "drill=$drill"
  echo "integration=$integration"
  echo "reviewed_in=$reviewed_in"
} >> "$GITHUB_OUTPUT"
cat "$out/features.txt"
echo "drill=$drill integration=$integration reviewed_in=$reviewed_in"
echo "함께 고친 파일 $(wc -l < "$out/shared-files.txt")개, diff $(wc -l < "$out/shared.diff")줄, 충돌 해결 $(wc -l < "$out/conflicts.diff")줄"
