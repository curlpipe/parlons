"""Match short attributed Tatoeba examples to lesson headwords. Run after build.py."""
import json,bz2,re,collections,random
from lesson_data import merge, root
from immersion import templates
frames=templates()

course=json.loads((root/'generated/course.json').read_text(encoding='utf8'))
units,modules,cards,verbs=(course[k] for k in ['units','modules','cards','verbs'])
if not any(m.get('merged') for m in modules):merge(units,modules)
rng=random.Random(189)
labels=collections.defaultdict(dict)
def assign(j,w,cue,priority=1):
    w=w.lower().replace("'","’")
    if len(w)>=2 and w not in ('une','des','est','les','avec','son','dans','que','pour','nous','mon','pas','vous','sur','ont','aux','mes','elle','ils','elles','ses','par','du','la','un','le','une','lui','leur','fait'):
        labels[w][j]=(cue,priority)

indices=[]
by_level={}
for u in units:
    for j in u['core']+u['extra']:
        indices.append(j)
        by_level[j]=u['level']
        m=modules[j]
        if m['type'] in ('letter','number'):continue
        for k in m['keys']:
            c=cards[k]
            w=re.sub("^(les |le |la |du |de la |une? |l’|de l’|ma |mes |mon |cette |ces )","",c['fr'].lower())
            if w in verbs and m['type']=='verb':continue
            if w.isalpha() or '-' in w:
                assign(j,w,c['en'][0])
                if c['gender'] and not w.endswith(('s','x','z')):assign(j,w+'s',c['en'][0]+' · plural',2)
            elif m['type']=='lesson':
                for part in re.findall('[a-zéèûôêàîç]+',w):
                    if len(part)>3:assign(j,part,c['fr'],2)
        for v in m['verbs']:
            x=verbs[v]
            assign(j,x['base'],x['meaning'],3)
            assign(j,x['pp'],v+' · past participle',1 if m['stage'] in [11,12,16,17,19,20] else 3)
            for t in ['present','imperfect','future','conditional','subjunctive']:
                for w in x[t]:
                    if w:assign(j,w,v+' · '+t,0 if t=={13:'imperfect',14:'future',15:'conditional',18:'subjunctive'}.get(m['stage'],'present') else 2)
        if m['type']=='scene':
            for w in re.findall(r'[^\W\d_]{5,}',m['text'].lower()):
                assign(j,w,'From the dialogue')
        if j==0:
            for w in ['merci','bonjour','bonsoir','demain','salut','appelle','pardon','bienvenue']:assign(j,w,'Greetings',0)
candidates=collections.defaultdict(lambda:collections.defaultdict(list))
bad=re.compile(r'tom\b|m[âa]ri[ea]\b|boston|australie|porno|sex|salope|pédoph|suicid|meurtr|tuer|tué|pistolet|viol[ée]|morte?\b|assassin|pute\b|connard|idiot|stupide|conne|fout|merde|bordel|nazi|alcool|drogue|cocaïne|guerre|putain|racis|bombe|mourir|dieu|ha[iï]r|déteste|imbécile|cul\b|stupide|chi[ée]|baiser|pénis|bite\b|nègre|juif|violence|vagin|anus|esclave|chienne|terror|hitler|fusil|bagarre|arme\b|sang\b|pute\b|nue?\b|tue\b|bâtard|con\b|enfer\b|sévices|cigarette|torture|cannabis|héroïne|pute\b|péd[ée]|explos|couche avec|embrass|fumer|raclée|poignard|battre|gifle|nique\b|haine|crétin|débile|tuer|putain|lesbien|insulte|pervers|foireux|cochon|fesse|abruti|branle|sein\b|baise|dangereux|salopard|dégueul|coucher avec|meurt')
words=re.compile(r"[^\W\d_]+(?:-[^\W\d_]+)*")
with bz2.open(root/'sources'/'fra_sentences_detailed.tsv.bz2','rt',encoding='utf8') as source:
    for line in source:
        sid,_,text,user,*_=line.rstrip().split('\t')
        text=' '.join(text.replace("'","’").split())
        if len(text)<14 or len(text)>108 or not re.fullmatch(r"[A-ZÀ-Ü][\w ’,;:?!.-]*[.?!]",text) or any(x in text for x in ['_', '...', '?!','! ', '? ','. ']):continue
        lower=text.lower()
        if bad.search(lower) or any(w in lower for w in ("retounées","toilettes","merd","connar","suicid","tortur","racist","pédé","hitler","fascis","putain","tom ","pénis","prostit","viol ","viols ","massacre","nazis","arabe de","alcool","drogue","cigaret","allah","coran")):continue
        matches=list(words.finditer(lower))
        if len(matches)<4 or len(matches)>17:continue
        for match in matches:
            word=match[0]
            if word not in labels:continue
            for j,(cue,p) in labels[word].items():
                level=by_level[j]
                target=[0,6,8,9,11,12,13][level]
                score=abs(len(matches)-target)+p*2+rng.random()*3
                if len(options:=candidates[j][word])>30 and score-1>=options[-1][0]:continue
                if modules[j]['type']=='verb' and cue.split(' · ')[0].startswith(('se ','s’')) and not re.search(r"\b(?:me |te |se |[mst]’|nous nous |vous vous )",lower):continue
                options=candidates[j][word]
                if len(options)>30 and score>=options[-1][0]:continue
                prompt=text[:match.start()]+'___'+text[match.end():]
                options.append((score,prompt,text[match.start():match.end()],cue,sid,user))
                if len(options)>35:options.sort();del options[30:]

used=set()
banks={j:[] for j in indices}
def add(j,p,a,h,sid='',user=''):
    key=p.replace('___',a).lower()
    if key in used:return False
    used.add(key)
    banks[j].append([p,a,h,sid,user])
    return True
for line in (root/'authored.txt').read_text(encoding='utf8').splitlines():
    id,*lines=line.split('|')
    for full in lines:
        a=re.search(r'\[(.+?)\]',full)[1]
        assert add(int(id),full.replace('['+a+']','___'),a,modules[int(id)]['title'])
for j in indices:
    m=modules[j]
    if len(banks[j])==15:continue
    if m.get('sample'):add(j,m['sentence'],m['gap'],cards[m['sample']]['en'][0])
    if m['type']=='scene':
        for line in re.split('(?<=[.!?]) +',m['text']):
            matched=[x for x in words.finditer(line) if len(x[0])>=5]
            if matched:
                x=matched[-1]
                add(j,line[:x.start()]+'___'+line[x.end():],x[0],'From the dialogue')
    if m['type']=='number':
        contexts=['La salle ___ est libre.','Le bus ___ arrive.','Le billet porte le numéro ___.','Le code de la porte est ___.','Vous habitez au numéro ___.','La réponse est ___.','Mon numéro de dossier est ___.','La page ___ manque.','Le candidat numéro ___ attend.','Le train numéro ___ est annoncé.','Le nombre choisi est ___.','Le reçu porte le numéro ___.','Le prochain numéro est ___.','Il faut écrire ___ en lettres.','Je lis le nombre ___.']
        for p in contexts:
            for k in rng.sample(m['keys'],len(m['keys'])):
                if add(j,p,cards[k]['fr'],'Write '+cards[k]['en'][0]+' in French'):break
    if m['type']=='letter':
        for p,a in frames['18']:add(j,p,a,'Alphabet')
    if m['type']=='grammar':
        for p,a in frames[next(u['bank'] for u in units if u['id']==j)][:6]:add(j,p,a,m['title'])
for j in sorted(indices,key=lambda j:len(candidates[j])):
    options=sorted((x for a in candidates[j].values() for x in a))
    counts=collections.Counter()
    for maximum in (1,2,4,15):
        for _,p,a,cue,sid,user in options:
            if len(banks[j])>=15:break
            group=cue.split(' · ')[0] if modules[j]['type']=='verb' else a.lower()
            if counts[group]>=maximum:continue
            if add(j,p,a,cue,sid,user):counts[group]+=1
        if len(banks[j])>=15:break
    if len(banks[j])<15:print(j,modules[j]['title'],len(banks[j]))
print(len(banks),len(used))
(root/'sources'/'lesson-examples.json').write_text(json.dumps(banks,ensure_ascii=False,indent=1),encoding='utf8')
