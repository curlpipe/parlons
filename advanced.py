"""Append B-level packs without renumbering existing course or review IDs."""
from collections import defaultdict
from zipfile import ZipFile
import json,re
from library import src,root,resource

def topics():
    # WordNet lexicographer file numbers give broad noun and verb topics.
    result={}
    with ZipFile(src/'wordnet.zip') as z:
        for pos,file in [('n','noun'),('v','verb')]:
            cats={l.split()[0]:int(l.split()[1]) for l in z.read('wordnet/data.'+file).decode().splitlines() if l[0].isdigit()}
            for line in z.read('wordnet/index.'+file).decode().splitlines():
                if line.startswith(' '):continue
                parts=line.split()
                result[pos,parts[0].replace('_',' ')]=cats[parts[-int(parts[2])]]
    return result

def new_verbs(verbs,extra,forms):
    reflexive=[]
    for j,line in enumerate((root/'reflexives.txt').read_text(encoding='utf8').splitlines()):
        for item in line.split(';'):
            v,en=item.split('=')
            if v in verbs:continue
            base=re.sub('^(se |s’)', '',v)
            reflexive.append(v)
            verbs[v]=dict(family="Reflexive verbs",base=base,meaning=en,glosses=[en],aux="être",
                          persons=[3,4,5] if j==6 else list(range(6)),invariable=j==6)
    regular=[]
    for _,v,pos,g,answers in extra:
        if pos!='v' or v not in forms or not v.endswith('er') or v in verbs:continue
        if v in "passer tomber monter demeurer décéder retourner retomber rentrer rester arriver entrer rentrer ressembler échapper remonter tomber rentrer descendre retourner rentrer décéder".split():continue
        row=forms[v]
        if not all(all(x and x!='NA' for x in row[t]) for t in 'PIFCS') or not row['K'][0]:continue
        glosses=[a.removeprefix('to ') for a in answers]
        verbs[v]=dict(family="More -er verbs",base=v,meaning=glosses[0],glosses=glosses,aux="avoir",persons=list(range(6)))
        regular.append(v)
        if len(regular)==384:break
    for name,v in verbs.items():
        row=forms[v['base']]
        if 'present' not in v:
            v.update(present=row['P'],future=row['F'],imperfect=row['I'],conditional=row['C'],pp=row['K'][0])
        v['subjunctive']=row['S']
        assert all(v['subjunctive'][p] not in (None,'NA') for p in v['persons']),name
    return reflexive,regular

NOUNS=['Things & concepts','Activities','Animals','Objects & equipment','Qualities','The body','Thought & knowledge','Communication','Events','Emotions','Food & drink','Groups & institutions','Places','Motives','Landscapes','People & roles','Natural events','Plant life','Money & possessions','Processes','Amounts','Parts & proportions','Shapes','States & conditions','Materials','Time']
VERBS=['Physical actions','Change','Thinking','Communication','Competition','Food & consumption','Contact','Creation','Emotions','Movement','Perception','Ownership','Social life','States','Weather']

def extend(units,modules,cards,verbs):
    data=json.loads((src/'glosses.json').read_text(encoding='utf8'))
    exclude={re.sub('^(le |la |les |une? |du |l’|de l’)', '',c["fr"].lower()) for c in cards.values()}|set(verbs)
    forms=resource('verbs.tgz','conjugations.json')
    participles={r['K'][0] for r in forms.values() if 'K' in r}
    exclude.update('une nous moi rien par pour soit son ton contre vers passe ceci avec cela ceux celle comme vous mon ses leur toute ceux son voilà sauf ici notre notre cette grosse plusieurs rien personne bonne petite mec gens nouvelle anglais donner saint française compte fait envie tout quelle quand quoi chaque grosse depuis même aussi rien encore tous toute plus sans votre elles cette vous nous sexe sexy tue tuer dingue dégueulasse salopard saleté conne nègre foutu bordel'.split())
    extra=[]
    for w,(rank,pos,g,en) in data.items():
        if w in exclude or len(w)<4 or (pos=='adj' and w in participles):continue
        if re.search(r'porno|sexu|nudité|cochonne|prostit|pédoph|suicid|connasse|salaud|nazi|pénis|érot|violer|fellation|orgasm|anal$|crève|pute$|sperme|raciste|putain|pédé|vulgair|masturb|salope|sodom|clitoris',w):continue
        if re.search(r'\b(anal|sex|porno|hell|damned|asshole|crap|bastard|stupid|idiot|nude|piss|genitals|testicle|intercourse|slang|vulgar|lesbianism|semen|goddamn|shitty|fucking)\b',' '.join(en)):continue
        if (w.endswith('s') and w[:-1] in data) or (w.endswith('e') and w[:-1] in data and pos=='adj'):continue
        extra.append((rank,w,pos,g,[' '.join(x.split()) for x in en]))
    extra=sorted(extra)[:7200]
    assert len(extra)==7200
    reflexive,regular=new_verbs(verbs,extra,forms)
    categories=topics()
    glossary={re.sub('^(le |la |les |une? |du |l’|de l’)', '',c["fr"].lower()):k for k,c in cards.items() if c['kind']=='word' and not c.get('archived')}
    packs=defaultdict(list)
    for j,(_,w,pos,g,en) in enumerate(extra):
        k='lex-'+w
        assert k not in cards
        glossary[w]=k
        cards[k]=dict(fr=w,en=en,gender=g,kind="word",module=17,group={'v':'Verbs','adj':'Adjectives','n':'Nouns','adv':'Adverbs'}[pos])
        cat=next((categories[pos,a.removeprefix('to ')] for a in en if (pos,a.removeprefix('to ')) in categories),None)
        topic={'adj':'Describing & comparing','adv':'Adverbs & emphasis','n':'Further nouns','v':'Further verbs'}[pos]
        if pos=='n' and cat:topic=NOUNS[cat-3]
        if pos=='v' and cat:topic='Verbs · '+VERBS[cat-29]
        packs[3+j//3600,topic].append(k)
    for v in reflexive:
        k=glossary[v]='lex-'+v
        cards[k]=dict(fr=v,en=['to '+verbs[v]['meaning']],gender='',kind='word',module=17,group='Verbs')
    def add(u,title,keys,kind,guide,stage,vs=None,optional=False,**fields):
        i=len(modules)
        u['extra' if optional else 'core'].append(i)
        modules.append(dict(title=title,unit=u['id'],stage=stage,icon='PenLine' if vs else 'BookOpen',
                            type=kind,verbs=vs or [],keys=keys,grammar=guide,**fields))
    context={}
    for line in (root/'b-meanings.txt').read_text(encoding='utf8').splitlines():
        w,g,meanings=line.split(':')
        k=glossary.get(w)
        if k and cards[k]['gender']==g and cards[k].get('group')!='Verbs':
            cards[k]['en']=list(dict.fromkeys(meanings.split('/')+cards[k]['en']))
        else:
            k='context-'+w
            cards[k]=dict(fr=w,en=meanings.split('/'),gender=g,kind='word',module=-2)
        context[w]=k
    glossary.update(context)
    levels={3:[],4:[]}
    for j,line in enumerate((root/'b-path.txt').read_text(encoding='utf8').splitlines()):
        level,title,guide,sample,en,gap,items=line.split('|')
        level=int(level)
        u=dict(level=level,id=len(modules),core=[],extra=[])
        units.append(u)
        levels[level].append(u)
        stage=[16,17,18,18,18,18,18,18,19,19,19,20,20,20,20,20][j]
        ks=list(dict.fromkeys(glossary[w] for w in items.split() if w in glossary))
        assert len(ks)>=6,(title,ks)
        k='example-'+sample
        cards[k]=dict(fr=sample,en=[en],gender='',kind='word',module=u['id'])
        add(u,title,ks+[k],'topic',guide,stage,sample=k,gap=gap,sentence=sample.replace(gap,'___',1))
        group=reflexive[j*len(reflexive)//16:(j+1)*len(reflexive)//16]
        add(u,'Reflexive verbs · '+str(j+1),[glossary[v] for v in group],'verb',
            'Match the reflexive pronoun to the subject. In compound tenses use être. '+('Indirect reciprocal pronouns do not trigger agreement, as in elles se sont parlé.' if j>=14 else 'Compare the forms before and after elision, as in je me lève and je m’installe.'),stage,group)
        for n in range(2):
            group=regular[j*24+n*12:j*24+n*12+12]
            add(u,'Verb workshop · '+str(2*j+n+1),[glossary[v] for v in group],'verb',guide,stage,group)
    # Match each unit with related topics before allocating optional packs.
    preferences=[
        ['Thought & knowledge','Communication','People & roles','Verbs · Thinking'],
        ['Activities','Groups & institutions','Verbs · Creation','Time'],
        ['Emotions','Verbs · Emotions','People & roles','Qualities'],
        ['Animals','Landscapes','Plant life','Materials'],
        ['Objects & equipment','Communication','Verbs · Contact','Processes'],
        ['Events','Verbs · Perception','Describing & comparing','Places'],
        ['Money & possessions','Verbs · Ownership','Verbs · Communication','Amounts'],
        ['Verbs · Change','States & conditions','Adverbs & emphasis','Thought & knowledge'],
        ['Groups & institutions','People & roles','Verbs · Social life','Events'],
        ['Money & possessions','Amounts','Parts & proportions','Verbs · Ownership'],
        ['Activities','Verbs · Competition','People & roles','States & conditions'],
        ['Communication','Verbs · Communication','Events','Thought & knowledge'],
        ['Places','Objects & equipment','Materials','Verbs · Movement'],
        ['Processes','Natural events','The body','Verbs · Thinking'],
        ['Verbs · Social life','Emotions','Adverbs & emphasis','Qualities'],
        ['Thought & knowledge','Describing & comparing','Verbs · Communication','Adverbs & emphasis']]
    scenes=(root/'b-scenes.txt').read_text(encoding='utf8').splitlines()
    for level,group in levels.items():
        available=defaultdict(list)
        for (l,topic),ks in sorted(packs.items()):
            if level!=l:continue
            if len(ks)<7:
                fallback="Further verbs" if topic.startswith("Verbs") else "Further nouns"
                packs[l,fallback].extend(ks)
                ks.clear()
        for (l,topic),ks in sorted(packs.items()):
            if level!=l or not ks:continue
            count=(len(ks)+14)//15
            for n in range(count):
                available[topic].append((topic+' · '+str(n+1),ks[n*len(ks)//count:(n+1)*len(ks)//count]))
        for j,u in enumerate(group):
            pos=(level-3)*8+j
            m=modules[u['id']]
            for wanted in preferences[pos]:
                source=available[wanted] or max(available.values(),key=len)
                title,subset=source.pop(0)
                add(u,title,subset,'extension',m['grammar'],m['stage'])
            title,text,q,a,b,c,task,x,y,z,why=scenes[pos].split('|')
            add(u,title,[],'scene',why,m['stage'],text=text,checks=[[q,a,b,c],[task,x,y,z]])
        for topic,items in available.items():
            aligned=[u for j,u in enumerate(group) if topic in preferences[(level-3)*8+j]]
            for title,subset in items:
                u=min(aligned or group,key=lambda u:len(u['extra']))
                m=modules[u['id']]
                add(u,title,subset,'extension',m['grammar'],m['stage'],optional=True)
    assert set(verbs)=={v for u in units for i in u['core'] for v in modules[i]['verbs']}
    taught={k for u in units for i in u['core']+u['extra'] for k in modules[i]['keys']}
    single={c['fr'] for k,c in cards.items() if c['module']==17 and not c.get('archived') and c['fr'].isalpha() and k in taught}
    assert len(single)>=10000
    print(len(single),"single words,",len(verbs),"verbs")
