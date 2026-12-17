#!/bin/sh
# 设计系统 / 组件库候选清单 → 读星标等元数据，按星标取前 50，写 data/design-systems.tsv。
# 只读公开元数据。用法：sh trials/fetch_design_systems.sh
set -u
cd "$(dirname "$0")/.."
CAND="${1:-trials/design-system-candidates.txt}"
OUT=data/design-systems.tsv
tmp=$(mktemp)
while IFS= read -r line; do
  case "$line" in ''|'#'*) continue;; esac
  r=${line%%|*}; kind=${line#*|}; [ "$kind" = "$line" ] && kind=''
  row=$(gh api "repos/$r" --jq '[.full_name, .stargazers_count, ((.license.spdx_id // "none") | gsub("NOASSERTION";"见仓库")), (.pushed_at[0:10]), (.archived|tostring), ((.description // "") | gsub("[\t\n\r]";" ") | .[0:110]), .html_url] | @tsv' 2>/dev/null)
  if [ -z "$row" ]; then sleep 3; row=$(gh api "repos/$r" --jq '[.full_name, .stargazers_count, ((.license.spdx_id // "none") | gsub("NOASSERTION";"见仓库")), (.pushed_at[0:10]), (.archived|tostring), ((.description // "") | gsub("[\t\n\r]";" ") | .[0:110]), .html_url] | @tsv' 2>/dev/null); fi
  if [ -n "$row" ]; then printf '%s\t%s\n' "$kind" "$row"; else printf 'MISSING\t%s\n' "$r" >&2; fi
done < "$CAND" > "$tmp"
{ printf 'rank\tkind\tname\tstars\tlicense\tpushed\tarchived\tdescription\turl\n'; sort -t$'\t' -k3,3 -nr "$tmp" | head -50 | awk -F'\t' 'BEGIN{OFS="\t"}{print NR,$0}'; } > "$OUT"
column -t -s$'\t' "$OUT" | cut -c1-170
echo "candidates: $(wc -l < "$tmp" | tr -d ' ')  written: $OUT"
rm -f "$tmp"
