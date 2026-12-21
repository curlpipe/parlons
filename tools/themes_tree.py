"""Rebuild mixed extension lessons by sense, retaining their example pool and CEFR band."""
from collections import defaultdict
from advanced import topics, NOUNS, VERBS

def regroup(units,ms,cards):
    cats=topics()
    def category(k):
        c=cards[k]
        group=c.get('group')
        pos='v' if group=='Verbs' else 'n'
        cat=next((cats[pos,x.removeprefix('to ')] for x in c['en'] if (pos,x.removeprefix('to ')) in cats),None)
        if group=='Adjectives':
            w=c['fr']
            ending=next((e for e in ('ique','able','if','eux','ant','é','al','e') if w.endswith(e)),'')
            return 'Describing & comparing',('Adjectives in -'+ending if ending else 'Other adjective patterns')
        if group=='Adverbs':return 'Modifying a statement','Adverbs in -ment' if c['fr'].endswith('ment') else 'Other adverbs'
        if group=='Verbs':return 'Actions & relationships',VERBS[cat-29] if cat else 'Other actions'
        name=NOUNS[cat-3] if cat else 'Other nouns'
        domain=next((d for d,names in [
            ('Living things & landscapes',['Animals','Plant life','Landscapes','Natural events','The body','Food & drink']),
            ('People & society',['People & roles','Groups & institutions','Communication','Money & possessions']),
            ('Ideas & feelings',['Thought & knowledge','Emotions','Qualities','Motives','States & conditions']),
            ('Time, events & change',['Time','Events','Processes','Activities']),
            ('Places, objects & materials',['Places','Objects & equipment','Materials','Shapes'])
        ] if name in names),'Quantities & other nouns')
        return domain,name
    for level in range(3,7):
        groups=defaultdict(list)
        ids=[]
        examples=[]
        for u in list(units):
            if u['level']!=level or not all(ms[i]['type']=='extension' for i in u['core']):continue
            for i in list(u['core']):
                if i in (444,445,446):continue
                ids.append(i)
                m=ms[i]
                examples.extend(m['examples'])
                for k in dict.fromkeys(m['keys']+sum(m.pop('packs',{}).values(),[])):
                    groups[category(k)[0]].append(k)
                u['core'].remove(i)
            if not u['core']:units.remove(u)
        if level==5:
            for pack in ms[979].pop('packs',{}).values():
                for k in pack:groups[category(k)[0]].append(k)
        # Divide each domain into balanced decks. Allocate spare slots to the biggest decks first.
        counts={d:1 for d in groups}
        for _ in range(len(ids)-len(groups)):
            d=max(groups,key=lambda d:len(groups[d])/counts[d])
            counts[d]+=1
        insert=next(n for n,u in enumerate(units) if u['level']==level and u['id'] in (971,973,980,986))
        owners={}
        rows={}
        for domain,ks in groups.items():
            ks.sort(key=lambda k:(category(k)[1],cards[k]['fr']))
            size=counts[domain]
            for j in range(size):
                if j%4==0:
                    core=[]
                    units.insert(insert,dict(id=ids[0],title=domain+(' · '+str(1+j//4) if size>4 else ''),source={3:393,4:425,5:979,6:985}[level],level=level,core=core,extra=[]))
                    insert+=1
                i=ids.pop(0)
                core.append(i)
                chunk=ks[j*len(ks)//size:(j+1)*len(ks)//size]
                labels=list(dict.fromkeys(category(k)[1] for k in chunk))
                title=' · '.join(labels) if len(labels)<4 else domain
                if size>1:title+=' · '+str(j+1)
                m=ms[i]
                m.update(title=title,keys=chunk,unit=core[0],examples=[],verbs=[])
                rows[i]=m['examples']
                for k in chunk:owners[cards[k]['fr'].lower()]=i
        remaining=[]
        for q in examples:
            dest=owners.get(q[1].lower())
            if dest is not None and len(rows[dest])<15:rows[dest].append(q)
            else:remaining.append(q)
        for bank in rows.values():
            while len(bank)<15:bank.append(remaining.pop())
        assert not remaining and not ids

