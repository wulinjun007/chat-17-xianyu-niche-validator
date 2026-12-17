# t3 试跑 Domainsun/awesome-chinese-secondhand-slang：读 data/slang-dictionary.json，统计条目与变体，
# 只挑和本方向 7 个品类相关的条目，看能否给检索词扩展用。不使用其中任何「规避平台审核」的用途。
import json, collections
d = json.load(open('slang/data/slang-dictionary.json'))
cats = collections.Counter(x.get('category') for x in d)
variants = sum(len(x.get('slangVariants') or []) for x in d)
keys = ['显示器','平板','iPad','耳机','硬盘','内存','笔记本','打印','家具','办公','音响','摆摊','设计','修图','成色','验货','翻新']
hits = [x for x in d if any(k in (x.get('standardName','') + ' '.join(x.get('slangVariants') or [])) for k in keys)]
fields = sorted({k for x in d for k in x.keys()})
res = {'entries': len(d), 'variants': variants, 'categories': len(cats), 'topCategories': cats.most_common(12), 'fields': fields,
       'relevantEntries': len(hits), 'relevantSample': [{'id': x['id'], 'name': x.get('standardName'), 'cat': x.get('category'), 'nVariants': len(x.get('slangVariants') or [])} for x in hits[:15]]}
json.dump(res, open('t3_slang_result.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False)[:2500])
