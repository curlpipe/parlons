"""Keep original IDs as aliases so that older progress files remain readable."""
def restructure(units,ms,cards,english):
    import re
    from pathlib import Path
    def authored(fr,en):
        answer=re.search(r'\[(.*?)\]',fr)[1]
        prompt=fr.replace('['+answer+']','___')
        english[prompt.replace('___',answer)]=en
        return [prompt,answer,en,'','']
    for line in (Path(__file__).resolve().parents[1]/'data'/'advanced-notes.txt').read_text('utf8').splitlines():
        i,title,rule,a,ea,b,eb,tip=line.split('|')
        m=ms[int(i)]
        m['guide']=[title,rule,re.sub(r'[\[\]]','',a),ea,re.sub(r'[\[\]]','',b),eb,tip]
        m['examples'][:2]=[authored(a,ea),authored(b,eb)]
    for n,row in enumerate(ms[1166]['examples']):
        if 'antisémite' in row:
            ms[1166]['examples'][n]=authored('Leur accord [tacite] a facilité les échanges.','Their tacit agreement made discussions easier.')
    # Replace mismatched corpus examples with new bilingual prompts; check the slot before editing.
    reviewed=[
        (1474,6,'avons','C’est à la présidente que nous [avons] adressé cette requête.','It was to the president that we addressed this request.'),
        (810,14,'envolées','Les dernières feuilles se sont [envolées] au premier coup de vent.','The last leaves blew away with the first gust of wind.'),
        (1464,5,'accord','Une fois l’[accord] signé, les travaux ont enfin pu commencer.','Once the agreement was signed, work could finally begin.'),
        (1244,14,'toupie','La [toupie] vacilla avant de tomber sur le côté.','The spinning top wobbled before falling on its side.'),
        (1111,0,'glissière','La fermeture à [glissière] de sa veste brillait sous le réverbère.','The zip on his jacket gleamed under the street lamp.'),
        (1166,1,'train','La foule était en [train] de se disperser quand la pluie a cessé.','The crowd was dispersing when the rain stopped.'),
        (729,5,'rousseur','On distinguait à peine ses taches de [rousseur] sur le cliché.','You could barely make out her freckles in the photograph.'),
        (867,0,'catin','Les ouvriers ont installé une [rampe] près de l’entrée du bâtiment.','The workers installed a ramp near the entrance to the building.'),
        (731,11,'éveil','La lecture joue un rôle dans l’[éveil] de la curiosité.','Reading helps to awaken curiosity.'),
        (1023,8,'encodage','Une erreur d’[encodage] risquait de fausser les résultats.','An encoding error could have skewed the results.'),
        (1467,10,'passager','Le dernier [passager] descendit sans se retourner.','The last passenger stepped off without looking back.')]
    old=list(units)
    units.clear()
    def merge(i,others):
        m=ms[i]
        for j in others:
            src=ms[j]
            src['alias']=i
            m['keys']=list(dict.fromkeys(m['keys']+src['keys']))
            m['verbs']=list(dict.fromkeys(m['verbs']+src['verbs']))
            m['examples']+=src['examples']
            for title,group in src.get('packs',{}).items():
                pack=m.setdefault('packs',{}).setdefault(title,[])
                pack.extend(k for k in group if k not in pack)
        return i
    def add(ids,title=None):
        if not ids:return
        units.append(dict(id=ids[0],source=root,title=title or ms[ids[0]]['title'],level=u['level'],core=ids,extra=[]))
        for i in ids:ms[i]['unit']=ids[0]
    numbers={int(cards[k]['en'][0]):k for j in (1,20) for k in ms[j]['keys']}
    for n,fr in [(10**9,'un milliard'),(10**12,'mille milliards')]:
        key='large-'+str(n)
        cards[key]=dict(kind='number',module=20,fr=fr,en=[str(n)],gender='')
        numbers[n]=key
    for i,title,ns in [
        (21,'0–9 · Digits',range(10)),(22,'10–19 · Teens',range(10,20)),
        (23,'20–29 · Counting patterns',range(20,30)),
        (24,'Multiples of ten',[*range(0,100,10),*range(100,1001,100),2000]),
        (1,'0–99 · Level 1',range(100)),(27,'0–999 · Level 2',range(1000)),
        (20,'0–999+ · Up to a trillion',sorted(numbers))]:
        ms[i].update(title=title,keys=[numbers[n] for n in ns])
    for j in [25,26,*range(28,37)]:ms[j]['alias']=1 if j<27 else 27 if j<33 else 20
    pets=ms[56]['packs'].pop('Pets & farm animals')
    ms[56]['keys']=[k for k in ms[56]['keys'] if k not in pets]
    ms[299]['keys']=list(dict.fromkeys(pets+ms[299]['keys']))
    ms[299]['title']='Pets & farm animals'
    merge(56,[1475,1476,1477,1478])
    ms[56]['title']='Sports & training'
    ms[6]['title']='Weather forecasts'
    ms[55]['title']='Seasons & the outdoors'
    splits={0:(38,'Staying in touch'),2:(44,'Appearance & feelings'),3:(47,'At the market'),4:(52,'In the neighbourhood'),6:(56,'Leisure & plans'),7:(59,'Directions & tickets'),8:(63,'Getting things done'),9:(65,'Comparing & returning goods'),10:(68,'Medical appointments'),11:(71,'On the journey'),12:(73,'Settling in'),13:(75,'Music & media'),14:(78,'At the office'),15:(81,'Requests & favours')}
    domains=['Ideas & communication','Workplace organisation','Feelings & character','Wildlife & landscapes','Tools & processes','Events & places','Transactions & quantities','Change & judgement','People & public life','Wealth & proportions','Competition & society','Information & events','Materials & movement','Life & discovery','Social interaction','Reasoning & comparison']
    for u in old:
        root=u['id']
        if root==20:continue
        if root==1:
            add([21,22,23,24,1,27,20],'Numbers')
            # Deck 1 remains the public number unit shortcut.
            units[-1]['id']=1
            for j in units[-1]['core']:ms[j]['unit']=1
            continue
        ids=[i for i in u['core'] if 'alias' not in ms[i]]
        workshops=[i for i in ids if ms[i]['type']=='verb']
        if workshops:
            w=merge(workshops[0],workshops[1:])
            ms[w]['title']='Verb workshop'
            ids=[i for i in ids if i not in workshops]
            ids.insert(len(ids)-1,w)
        if root in splits:
            first,title=splits[root]
            cut=ids.index(first)
            add(ids[:cut],'Weather & seasons' if root==6 else None)
            add(ids[cut:],title)
        elif 365<=root<=425:
            ext=[i for i in ids if ms[i]['type']=='extension']
            add([i for i in ids if i not in ext])
            add(ext,domains[(root-365)//4])
        else:add(ids)
        extra=list(u['extra'])
        if root==6:
            add(extra,'Animals & nature')
            continue
        if len(extra)==1 and len(units[-1]['core'])<5:
            j=extra[0]
            units[-1]['core'].append(j)
            ms[j]['unit']=units[-1]['id']
        else:
            for n in range(0,len(extra),4):
                group=extra[n:n+4]
                name=ms[root]['title']+' · Vocabulary'+(' '+str(1+n//4) if len(extra)>4 else '')
                add(group,name)
    for u in units:
        for i in u['core']:
            m=ms[i]
            if m['type']=='extension':
                m['title']=m['title'].replace(' and more','')
            if m.get('packs') and len(m['packs'])>1 and len(set(sum(m['packs'].values(),[])))<=100:
                m['packs']={m['title']:list(dict.fromkeys(sum(m['packs'].values(),[])))}
    from themes_tree import regroup
    regroup(units,ms,cards)
    for i,n,old_answer,fr,en in reviewed:
        assert ms[i]['examples'][n][1]==old_answer,(i,n)
        ms[i]['examples'][n]=authored(fr,en)
    from integrate import integrate
    integrate(units,ms)
    assert len(set(i for u in units for i in u['core']))==sum(len(u['core']) for u in units)

