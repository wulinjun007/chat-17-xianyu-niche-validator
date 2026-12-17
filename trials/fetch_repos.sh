#!/bin/sh
# 用 GitHub 接口读仓库元数据（星标、许可证、最近推送、是否归档、简介），写进 data/ 供页面渲染。
# 只读公开元数据，不克隆、不运行任何仓库。用法：sh trials/fetch_repos.sh
set -u
cd "$(dirname "$0")/.."
OUT=data/repos-snapshot.tsv
tmp=$(mktemp)
one() { # $1=owner/repo  输出一行 TSV
  r=$(gh api "repos/$1" --jq '[.full_name, .stargazers_count, ((.license.spdx_id // "none") | gsub("NOASSERTION";"见仓库")), (.pushed_at[0:10]), (.archived|tostring), ((.description // "") | gsub("[\t\n\r]";" ") | .[0:160]), (.html_url)] | @tsv' 2>/dev/null)
  if [ -z "$r" ]; then sleep 3; r=$(gh api "repos/$1" --jq '[.full_name, .stargazers_count, ((.license.spdx_id // "none") | gsub("NOASSERTION";"见仓库")), (.pushed_at[0:10]), (.archived|tostring), ((.description // "") | gsub("[\t\n\r]";" ") | .[0:160]), (.html_url)] | @tsv' 2>/dev/null); fi
  [ -n "$r" ] && printf '%s\t%s\n' "$2" "$r" || printf '%s\t%s\tMISSING\n' "$2" "$1"
}
{
# 可借机制（原 18 个，评分见 samples/ranked-repos.json）
for r in simonw/datasette Domainsun/awesome-chinese-secondhand-slang Usagi-org/ai-goofish-monitor frictionlessdata/frictionless-py ArchiveBox/ArchiveBox dgtlmoon/changedetection.io simonw/sqlite-utils OpenRefine/OpenRefine fancyboi999/goofish-cli great-expectations/great_expectations duckdb/duckdb pandas-dev/pandas microsoft/playwright streamlit/streamlit webrecorder/browsertrix-crawler apache/echarts metabase/metabase shaxiu/XianyuAutoAgent; do one "$r" mech; done
# 闲鱼生态（只读元数据与简介，全部未运行）
for r in Usagi-org/ai-goofish-monitor shaxiu/XianyuAutoAgent zhinianboke/xianyu-auto-reply GuDong2003/xianyu-auto-reply-fix Christ9038/Ydisks-Xianyu-Helper cv-cat/XianYuApis 23Star/xianyu-super-butler superboyyy/xianyu_spider pbeenigg/LittleCrawler achun1107/xianyu-auto-listing chemmhi/FishAgent cv-cat/catbus fancyboi999/goofish-cli Domainsun/awesome-chinese-secondhand-slang; do one "$r" xy; done
# 全球同类（GitHub 上）
for r in driscoll42/ebayMarketAnalyzer MaxKmet/idea-validation-agents; do one "$r" global; done
} > "$tmp"
cat "$tmp" | tee "$OUT" | awk -F'\t' '{printf "%-8s %-46s %7s  %-16s %s  %s\n",$1,$2,$3,$4,$5,substr($6,1,60)}'
echo "missing: $(grep -c MISSING "$tmp")  total: $(wc -l < "$tmp" | tr -d ' ')"
rm -f "$tmp"
