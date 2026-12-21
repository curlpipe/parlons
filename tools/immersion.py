"""Append the immersion curriculum without changing saved deck or lesson IDs."""
from library import root,src,resource
from advanced import topics,NOUNS,VERBS
from collections import defaultdict
import json,re,random

def templates():
    frames={}
    for name in ['frames','course-frames','topic-patterns','more-patterns','tense-patterns']:
        for line in (root/(name+'.txt')).read_text(encoding='utf8').splitlines():
            label,*items=line.split('|')
            examples=[]
            for pattern in items:
                for j in range(3):
                    marked=re.sub(r'{([^}]+)}',lambda m:m[1].split('/')[j],pattern)
                    answer=re.search(r'\[(.+?)\]',marked)[1]
                    examples.append([marked.replace('['+answer+']','___'),answer])
            assert len(set(x[0] for x in examples))==15,label
            frames[label]=examples
    return frames

def lexical(cards):
    # Conservative counting ignores conjugation homographs and recognisable inflections.
    forms=resource('verbs.tgz','conjugations.json')
    inflected={x for row in forms.values() for t,xs in row.items() if t!='W' for x in xs}
    nouns=resource('gender.tgz','words.json')
    source=json.loads((src/'expanded.json').read_text(encoding='utf8'))
    seen={c['fr'].lower() for c in cards.values() if not c.get('archived')}
    def lemma(w):
        if not w.isalpha() or w in inflected:return False
        if w.endswith('s') and w[:-1] in source:return False
        if w.endswith('aux') and w[:-3]+'al' in source:return False
        if w.endswith('e') and w[:-1] in source and source[w[:-1]][1]=='adj':return False
        return True
    counted={c['fr'] for c in cards.values() if c['module']==17 and not c.get('archived') and lemma(c['fr'])}
    rng=random.Random(6805)
    bank=[]
    cats=topics()
    for w,(rank,pos,g,en) in source.items():
        if w in seen or not lemma(w) or not 5<=len(w)<=16:continue
        if pos=='n' and nouns.get(w)!=g.upper():continue
        if pos=='adj' and w.endswith(('ée','ées','es')):continue
        if re.search('sex|porn|phob|génital|pédoph|sodom|fascis|nazi|érot|vulv|anal$|racis|clitor|sperme|fellation|salope|pénis|violat|héroïne',w):continue
        if re.search(r'\b(sex|sexual|porn|offensive|slang|vulgar|abusive|penis|derogatory|nudity|nude|masturbation|erotic|fucking|shitty|prostitution|anal|genital|racist|suicide|asshole|idiot|crap)\b',' '.join(en)):continue
        cat=next((cats[pos,x.removeprefix('to ')] for x in en if (pos,x.removeprefix('to ')) in cats),None)
        group={'n':'Nouns','adj':'Adjectives','adv':'Adverbs','v':'Verbs'}[pos]
        label=group
        if cat and pos=='n':label=NOUNS[cat-3]
        if cat and pos=='v':label='Verbs · '+VERBS[cat-29]
        # Prefer dictionary senses with semantic matches and multiple short glosses.
        bank.append((rank>=100000,(not cat and pos=='n'),rng.random()+len(w)*.025,w,group,label,g,en))
    for _,_,_,w,group,label,g,en in sorted(bank):
        if len(counted)>=15100:break
        k='lex-'+w
        if k in cards:continue
        cards[k]=dict(fr=w,en=en,gender=g,kind='word',module=17,group=group)
        counted.add(w)
        yield k,label
    print('Conservative headword count',len(counted))
    assert len(counted)>=15000

def expand(units,modules,cards,verbs):
    frames=templates()
    for u in units:
        u['bank']=str(u['id'])
    lookup={re.sub('^(le |la |les |une? |du |l’|de l’)', '',c['fr'].lower()):k for k,c in cards.items() if not c.get('archived') and c['kind']=='word'}
    data=json.loads((src/'expanded.json').read_text(encoding='utf8'))
    for line in (root/'grammar.txt').read_text(encoding='utf8').splitlines():
        level,title,icon,guide,items,label=line.split('|')
        level=int(level)
        i=len(modules)
        keys=[]
        for w in items.split():
            if w not in lookup and w in data:
                _,pos,g,en=data[w]
                lookup[w]='lex-'+w
                cards[lookup[w]]=dict(fr=w,en=en,gender=g,kind='word',module=17,group={'n':'Nouns','adj':'Adjectives','v':'Verbs','adv':'Adverbs'}[pos])
            if w in lookup:keys.append(lookup[w])
        assert len(keys)>=4,(title,keys)
        units.append(dict(id=i,level=level,bank=label,core=[i],extra=[]))
        modules.append(dict(unit=i,stage=[0,6,13,16,20,20,20][level],title=title,type='grammar',icon=icon,keys=keys,grammar=guide,verbs=[]))
    overrides="""précaution=precaution
réserve=reservation/qualification
imprévu=unexpected event
antériorité=precedence in time
échéance=deadline/due date
suite=sequence/continuation
disposition=provision/clause
portée=scope/significance
récit=narrative/account
ouvrage=work/book
constat=finding/observation
indice=clue/indication
relief=emphasis/prominence
réticence=reluctance/reservation
contrepartie=something in return/trade-off
préavis=notice/advance notice
ellipse=ellipsis/omission
enchaînement=sequence/linking
argumentation=line of reasoning/argument
plaidoyer=plea/defence
rhétorique=rhetoric
tournure=turn of phrase/construction"""
    for line in overrides.splitlines():
        w,en=line.split('=')
        c=cards[lookup[w]]
        c['en']=list(dict.fromkeys(en.split('/')+c['en']))
    for line in (root/'c-topics.txt').read_text(encoding='utf8').splitlines():
        label,title,words=line.split('|')
        u=next(u for u in units if u['bank']==label)
        ks=[]
        for w in dict.fromkeys(words.split()):
            if w not in lookup and w in data:
                _,pos,g,en=data[w]
                lookup[w]='lex-'+w
                cards[lookup[w]]=dict(fr=w,en=en,gender=g,kind='word',module=17,group={'n':'Nouns','adj':'Adjectives','v':'Verbs','adv':'Adverbs'}[pos])
            if w in lookup:ks.append(lookup[w])
        assert len(ks)>=6,title
        u['core'].append(len(modules))
        modules.append(dict(unit=u['id'],title=title,icon='Layers',stage=20,type='extension',keys=ks,grammar=modules[u['id']]['grammar'],verbs=[]))
    new=list(lexical(cards))
    for lvl in (5,6):
        groups=defaultdict(list)
        for k,label in new[lvl-5::2]:groups[label].append(k)
        target=[u for u in units if u['level']==lvl]
        for label in list(groups):
            if len(groups[label])<8:groups['Wider vocabulary'].extend(groups.pop(label))
        bundles=[]
        for label,ks in groups.items():
            count=(len(ks)+14)//15
            for n in range(count):
                bundles.append((n,label,ks[n*len(ks)//count:(n+1)*len(ks)//count]))
        for j,(n,label,ks) in enumerate(sorted(bundles)):
            u=target[j%len(target)]
            i=u['id']
            dest=u['extra']
            dest.append(len(modules))
            modules.append(dict(unit=i,title=f"{label} · {n+1}",icon="BookOpen",stage=20,type='extension',keys=ks,grammar=modules[i]['grammar'],verbs=[]))
    for line in (root/'c-scenes.txt').read_text(encoding='utf8').splitlines():
        label,title,text,q,a,b,c,task,x,y,z,why=line.split('|')
        u=next(u for u in units if u['bank']==label)
        u['core'].append(len(modules))
        modules.append(dict(unit=u['id'],title=title,icon='MessagesSquare',stage=20,type='scene',keys=[],grammar=why,verbs=[],
                            text=text,checks=[[q,a,b,c],[task,x,y,z]]))
    units.sort(key=lambda u:u['level'])
    for u in units:
        if u['id'] not in (1,20):assert u['bank'] in frames,u
    return frames
