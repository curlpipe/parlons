"""Offline course enrichments. Run after the legacy IDs and examples are assigned."""
from pathlib import Path
import json,re
from collections import defaultdict
root=Path(__file__).resolve().parents[1] / "data"

def everyday(cards,modules,units):
    owner={}
    rank={}
    for u in units:
        for i in u['core']+u['extra']:
            rank[i]=len(rank)
            for k in modules[i]['keys']:
                owner.setdefault(k,i)
    index=defaultdict(list)
    for k,c in cards.items():
        if c.get('gender') and not c.get('archived'):
            index[c['fr'],c['gender']].append(k)
    moved=added=0
    for line in (root/'everyday.txt').read_text('utf8').splitlines():
        label,items=line.split('|')
        i=int(label)
        for part in items.split(';'):
            g,fr,en=part.split(' ',2)
            fr=fr.replace('_',' ')
            candidates=index[fr,g]
            k=min(candidates,key=lambda k:rank.get(owner.get(k),9999),default=None)
            if k is None:
                k=f'everyday-{g}-{fr}'
                cards[k]=dict(fr=fr,en=[],gender=g,kind='word',module=i,group='Nouns')
                candidates.append(k)
                added+=1
            card=cards[k]
            # Preserve a distinct sense where it matters (e.g. banknote vs ticket).
            if fr=='billet' and i==64:continue
            card['en']=list(dict.fromkeys([en]+card['en']))
            if k in owner and rank[owner[k]]<=rank[i]:continue
            if k in owner:moved+=1
            modules[i]['keys'].append(k)
            owner[k]=i
    print(added,'new,',moved,'earlier introductions')

def enrich(idioms,examples,modules):
    bands=[2,1,1,1,1,1,2,2,2,2,2,2,3,2,2,2,3,2,1,2,2,2,2,3,1,2,2,2,1,1,2,2,2,2,2,1,2,2,1,2,3,1,2,3,2]
    for line in (root/'expressions.txt').read_text('utf8').splitlines():
        if '|' not in line:
            level=['A1','A2','B1','B2','C1','C2'].index(line)
            continue
        fr,en=line.split('|')
        idioms.append([fr,en])
        bands.append(level)
        examples.append([fr,en])
    assert len(set(x.lower() for x,_ in idioms))==len(examples)==len(bands)==500
    data=json.loads((root/'sources/english.json').read_text('utf8'))
    data.update(json.loads((root/'sources/english-edits.json').read_text('utf8')))
    for m in modules:
        for p,a,h,*_ in m.get('examples',[]):
            s=p.replace('___',a)
            if m['type']=='number':
                number=h.split()[1]
                data[s]=dict(zip(['La salle','Le bus','Le billet','Le code','Vous habitez','La réponse','Mon numéro','La page','Le candidat','Le train','Le nombre','Le reçu','Le prochain','Il faut','Je lis'],[
                  'Room # is available.','Bus # is arriving.','The ticket bears the number #.','The door code is #.','You live at number #.','The answer is #.','My file number is #.','Page # is missing.','Candidate number # is waiting.','Train number # is announced.','The chosen number is #.','The receipt bears the number #.','The next number is #.','Write # in words.','I read the number #.']))[' '.join(s.split()[:2])].replace('#',number)
            assert data[s].strip(),s
    return bands,data
