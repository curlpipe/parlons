"""Merge practice packs while keeping old card and lesson IDs intact."""
import re
import json
from pathlib import Path

root=Path(__file__).resolve().parents[1] / "data"

def merge(units,modules):
    for u in units:
        old=u["extra"]
        if not old:continue
        groups=[]
        for j in sorted(old,key=lambda j:modules[j]['title'].split(' · ')[0]):
            if not groups or sum(len(modules[i]['keys']) for i in groups[-1])>=75:groups.append([])
            groups[-1].append(j)
        if len(groups)>1 and sum(len(modules[i]['keys']) for i in groups[-1])<35:
            groups[-2].extend(groups.pop())
        u["extra"]=[]
        for n,ids in enumerate(groups):
            first=ids[0]
            u['extra'].append(first)
            m=modules[first]
            m['keys']=list(dict.fromkeys(k for i in ids for k in modules[i]['keys']))
            labels=list(dict.fromkeys(modules[i]['title'].split(' · ')[0] for i in ids))
            m['title']=' + '.join(labels[:2]) + (' and more' if len(labels)>2 else '')
            if len(groups)>1:m['title']+=f' · {n+1}'
            m['merged']=ids

def attach(units,modules):
    merge(units,modules)
    banks=json.loads((root/'sources'/'lesson-examples.json').read_text(encoding='utf8'))
    used=set()
    for u in units:
        for j in u['core']+u['extra']:
            m=modules[j]
            m['examples']=banks[str(j)]
            assert len(m['examples'])==15
            for prompt,answer,*_ in m['examples']:
                full=prompt.replace('___',answer).lower()
                assert full not in used,(j,full)
                used.add(full)
    print(len(used),"distinct sentences")

