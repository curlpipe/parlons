"""Attach curated vocabulary and specialist reference material to the teaching path."""
from collections import Counter,defaultdict
from pathlib import Path
import json,re
from library import resource
from advanced import topics,VERBS
root=Path(__file__).resolve().parents[1] / "data"
def lines(name):return (root/name).read_text('utf8').splitlines()

def expand_path(units,ms,cards,verbs):
    levels='A1 A2 B1 B2 C1 C2'.split()
    freq={line.split()[0]:i for i,line in enumerate(lines('sources/freq.txt'),1)}
    def owners():
        out={}
        for u in units:
            for i in u['core']+u['extra']:
                for k in ms[i]['keys']:out.setdefault(k,u['level'])
        return out
    old=owners()
    for parent,title,stage,rule in [
        (6,'Team sports',6,'Use jouer à with a game. The article depends on the sport.'),
        (6,'Courts & clubs',6,'Use au with tennis and aux with a plural game such as les échecs.'),
        (13,'Training & water sports',13,'Use faire de for an activity, even when English uses go.'),
        (385,'Outdoor sports & the gym',16,'Compare an activity with faire de and a destination with aller à.')]:
        u=next(u for u in units if u['id']==parent)
        u['core'].insert(-1,len(ms))
        ms.append(dict(title=title,unit=parent,stage=stage,type='topic',grammar=rule,keys=[],verbs=[],icon='Trophy'))
    index=defaultdict(list)
    for k,c in cards.items():
        if c['kind']=='word' and not c.get('archived'):index[c['fr']].append(k)
    def attach(i,label,k,primary=True):
        m=ms[i]
        if primary and k not in m['keys']:m['keys'].append(k)
        pack=m.setdefault('packs',{}).setdefault(label,[])
        if k not in pack:pack.append(k)
    def define(i,label,w,en,g='',group=None):
        group=group or ('Nouns' if g else 'Verbs' if en.startswith('to ') and ' ' not in w else None)
        existing=[k for k in index[w] if cards[k]['gender']==g and (not group or not cards[k].get('group') or cards[k]['group']==group)]
        k=existing[0] if existing else 'theme-'+str(i)+'-'+w
        if not existing:
            index[w].append(k)
            cards[k]=dict(kind='word',module=i,fr=w,gender=g,en=[en],group=group)
        elif en:
            c=cards[k]
            if c['en'][0].lower()!=en.lower() and i in [75,385,74,77,68] and w in ['couverture','tableau','batterie','addition','vue','bureau','avocat','mémoire']:
                k='sense-'+str(i)+'-'+w
                cards[k]=dict(kind='word',module=i,fr=w,gender=g,en=[en],group=group)
            else:c['en']=list(dict.fromkeys([en]+c['en']))
        attach(i,label,k)
        return k
    for line in lines('themes.txt'):
        num,label,items=line.split('|')
        for entry in items.split(';'):
            token,_,en=entry.partition('=')
            w,_,g=token.partition(':')
            if not en:
                if w in index:attach(int(num),label,index[w][0])
                continue
            define(int(num),label,w,en.strip(),g)
    for n,line in enumerate(lines('countries.txt')):
        w,en=line.split('=')
        i=967 if n<30 else 445
        k=define(i,'Countries & territories' if n<30 else 'World atlas · '+w[0].upper(),w,en)
        if n>=30:ms[i]['keys'].remove(k)
    atlas=ms[445]['packs']
    rest=sorted([k for name,group in list(atlas.items()) if name.startswith('World atlas') for k in atlas.pop(name)],key=lambda k:cards[k]['fr'])
    for j in range(0,len(rest),35):
        batch=rest[j:j+35]
        atlas['Atlas · '+cards[batch[0]]['fr']+' – '+cards[batch[-1]]['fr']]=batch
    # Later specialist senses remain searchable and keep their original review IDs.
    later={'balistique':389,'sangsue':444,'scarabée':444,'chaudron':385,'réfectoire':365,'cruche':385,'gendre':373,'descendance':373,'arrestation':389}
    for w,i in later.items():
        for k in index[w]:
            for u in units:
                if u['level']>2:continue
                for j in u['extra']:
                    if k in ms[j]['keys']:ms[j]['keys'].remove(k)
            attach(i,'Specialist vocabulary',k)
    # Early standalone review cards also belong to a lesson.
    for w,i in {'brise':55,'voyageur':60,'rivière':445,'douceur':45,'sourire':45,'fleur':446,'bonheur':45}.items():
        for k in index[w]:
            if k not in old:attach(i,{55:'Weather & climate',60:'Trains & tickets',445:'Geography, space & planets',446:'Natural history, trees, plants & fungi'}.get(i,'Feelings & moods'),k)
    # Dictionary rank is a tie-breaker within meaningful themes, never a deck title.
    forms=resource('verbs.tgz','conjugations.json')
    data=json.loads((root/'sources/expanded.json').read_text('utf8'))
    categories=topics()
    def valid(w):
        if w not in forms:return False
        row=forms[w]
        return all(len(row.get(t,[]))==6 and all(x and x!='NA' for x in row[t]) for t in 'PIFCS') and row.get('K') and row['K'][0] not in (None,'NA','')
    totals=Counter(c.get('group') for c in cards.values() if not c.get('archived'))
    def ordering(item):
        w,(rank,pos,_,_)=item
        # For a tie, favour a familiar adjective stem over alphabetical order.
        stem=w.removesuffix('ment')
        base=min(freq.get(a,999999) for a in (stem,stem.removesuffix('e'),stem+'t',stem+'nt'))
        return rank,base,len(w),w
    for w,(rank,pos,g,en) in sorted(data.items(),key=ordering):
        if pos not in ('adv','v') or w in index or not w.isalpha() or len(w)<3:continue
        if re.search(r'sex|porn|sodom|vulg|slang|f[au]ck|offensive|derogatory|obsolete|archaic|racist|pénis|shit|nazi|asshole|masturb|genital|merde|chier|insult|abusive',w+' '+' '.join(en),re.I):continue
        group='Verbs' if pos=='v' else 'Adverbs'
        if pos=='v' and (totals[group]>=3300 or not valid(w) or not w.endswith(('er','ir','re'))):continue
        if pos=='adv' and (totals[group]>=1500 or (rank>=100000 and not w.endswith('ment'))):continue
        if any(any(a in x for a in ['<','>','{','}']) for x in en):continue
        k='lex-'+w
        if k in cards:continue
        cards[k]=dict(kind='word',module=17,fr=w,en=en,gender='',group=group)
        totals[group]+=1
        if pos=='adv':
            cue=' '.join(en).lower()
            theme=next((name for name,regex in [('Time & frequency','time|ever|daily|every|again|often|soon|usually|day|week|year|period|moment|late|early'),('Place & direction','ward|side|here|there|place|above|below|near|far|where'),('Degree & emphasis','very|slightly|extreme|intense|much|utterly|complet|total|quite|rather|highly|more|little|full'),('Argument & stance','certain|possible|probably|likely|apparently|true|doubt|fact|sure|clear|therefore|consequently|actual|seem'),('Feelings & reactions','happy|sad|anger|fear|joy|love|anxious|proud|angry|nervous|nervously|gentl|calm') ] if re.search(regex,cue)), 'Manner & style')
            dest=466 if rank<50000 else 980 if theme=='Argument & stance' else 979 if theme=='Manner & style' else 985
        else:
            cat=next((categories[pos,x.removeprefix('to ')] for x in en if (pos,x.removeprefix('to ')) in categories),None)
            theme=VERBS[cat-29] if cat else 'Other actions'
            dest=[434,464,432,461,454,447,451,436,440,457,455,460,435,465,445][cat-29] if cat else 986
        attach(dest,theme,k,False)
    for k,c in cards.items():
        w=c['fr']
        if c.get('group')!='Verbs' or w in verbs or not valid(w):continue
        if w in {'échoir','advenir','résulter','survenir','provenir','devenir','subvenir','décéder','ressortir','rentrer','remonter','retomber','redescendre','accourir','repasser','demeurer','rester','paraître'}:continue
        row=forms[w]
        gloss=[e.removeprefix('to ') for e in c['en']]
        verbs[w]=dict(family='Extended -er' if w.endswith('er') else 'Extended -ir' if w.endswith('ir') else 'Extended -re',base=w,meaning=gloss[0],glosses=gloss,persons=list(range(6)),aux='avoir',pp=row['K'][0],present=row['P'],future=row['F'],imperfect=row['I'],conditional=row['C'],subjunctive=row['S'])
    for i in [1475,1476,1477,1478]:
        ms[i]['verbs']=[v for v in ['jouer','gagner','perdre','lancer','faire','courir','nager','pratiquer','pêcher','skier'] if v in verbs and (i<1477)==(v in ['jouer','gagner','perdre','lancer'])]
    for m in ms:
        for title,pack in list(m.get('packs',{}).items()):
            if len(pack)<=55:continue
            pack.sort(key=lambda k:cards[k]['fr'])
            del m['packs'][title]
            for ix in range(0,len(pack),50):
                group=pack[ix:ix+50]
                m['packs'][title+' · '+cards[group[0]]['fr']+' – '+cards[group[-1]]['fr']]=group
    new=owners()
    for u in units:
        for j in u['core']+u['extra']:
            for group in ms[j].get('packs',{}).values():
                for k in group:new[k]=min(new.get(k,7),u['level'])
    report=['# Vocabulary audit','','Frequency ranks refer to sources/freq.txt. A dash means no exact surface-form match. Levels show first appearance, including optional practice.','','| Headword | Rank | Before | After |','|---|---:|---|---|']
    for k in sorted(old,key=lambda k:freq.get(cards[k]['fr'],999999)):
        if new.get(k)==old[k]:continue
        w=cards[k]['fr']
        report.append(f'| {w} | {freq.get(w,"–")} | {levels[old[k]-1]} | {levels[new[k]-1]} |')
    active={k for k,c in cards.items() if c['kind']=='word' and not c.get('archived')}
    assert not active-new.keys(),active-new.keys()
    assert not verbs.keys()-{cards[k]['fr'] for k in new}
    report.extend(['','## Coverage','','All active vocabulary cards and all conjugator headwords have lesson links. Counts include supplementary packs.','',f'- {len(active):,} active vocabulary cards',f'- {len(verbs):,} conjugator entries'])
    for group in ['Verbs','Adjectives','Adverbs']:
        words={cards[k]['fr'] for k in active if cards[k].get('group')==group}
        report.append(f'- {group} · {len(words):,} distinct forms')
    report.extend(['','## Themed practice',''])
    for u in units:
        for j in u['core']+u['extra']:
            m=ms[j]
            if m.get('packs'):report.append('- '+levels[u['level']-1]+' · '+m['title']+' — '+', '.join(m['packs']))
    (root.parent/'vocabulary-audit.md').write_text('\n'.join(report),'utf8')
    print(totals,len(verbs),'paradigms')
