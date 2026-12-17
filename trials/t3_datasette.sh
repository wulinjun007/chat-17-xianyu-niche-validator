#!/bin/sh
# t3 试跑 simonw/datasette + sqlite-utils + frictionless：把虚构示例 CSV 导入 SQLite，用 Datasette JSON API 查询，再用 frictionless 校验表结构
set -e
cd "$(dirname "$0")"
PY=../../_venv0304/bin
rm -f t3.db
$PY/sqlite-utils insert t3.db samples ../samples/demo-samples.csv --csv
($PY/datasette t3.db -p 18317 >/dev/null 2>&1 &) ; sleep 3
curl -s "http://127.0.0.1:18317/t3.json?sql=select+segment,count(*)+as+n,avg(list_price)+as+avg_price,sum(status%3D%27%E5%8D%96%E6%8E%89%E4%BA%86%27)+as+sold+from+samples+group+by+segment&_shape=array" > t3_datasette_result.json
pkill -f "datasette t3.db -p 18317" || true
cp ../samples/demo-samples.csv ./demo-samples.csv && $PY/frictionless validate demo-samples.csv --json > t3_frictionless_result.json || true
$PY/datasette --version > t3_versions.txt; $PY/frictionless --version >> t3_versions.txt 2>&1 || true
cat t3_datasette_result.json; echo; python3 -c "import json;d=json.load(open('t3_frictionless_result.json'));print('valid',d.get('valid'),[ (t.get('name') or t.get('path'), t.get('valid'), t.get('stats')) for t in d.get('tasks',[])])"
