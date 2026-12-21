"""Course revision after legacy IDs have been assigned. No network access needed."""
from pathlib import Path
import re,json,collections
from library import resource
from advanced import topics,VERBS
root=Path(__file__).resolve().parents[1] / "data"

def lines(name):
    return [line for line in (root/name).read_text('utf8').splitlines() if line.strip()]

def cap(s):return s[0].upper()+s[1:]

def beginner(ms,verbs,english):
    banks={}
    def pair(j,p,a,en,cue):
        full=cap(p.replace('___',a))
        if p.startswith('___'):a=cap(a)
        banks.setdefault(j,[]).append([p,a,cue,'',''])
        english[full]=cap(en)
    for line in lines('beginner-lines.txt'):
        label,*frames,options=line.split('|')
        j=int(label)
        for n,frame in enumerate(frames):
            p,t=frame.split('=')
            for item in options.split(';'):
                fr,en=(item.split('/')+[item])[:2]
                if j==74 and n<2:fr=('le ' if fr=='français' else 'les ' if fr in ('maths','sciences') else 'la ')+fr
                if j==967 and n==1:en='to '+en[3:]
                if j==57 and n!=2:en='on '+en
                t=frame.split('=')[1]
                if j==62 and en in ('often','sometimes'):t=['I # walk.','Do you # cook?','We # read.'][n]
                if j==82 and fr.startswith('il '):p=p.replace('que #','qu’#')
                elif j==82:p=p.replace('qu’#','que #')
                pair(j,p.replace('#','___'),fr,t.replace('#',en),en)
    for line in lines('verb-lines.txt'):
        label,items=line.split('|')
        j=int(label)
        for n,item in enumerate(items.split(';')):
            phrase,en=item.split('/')
            v=next(v for v in ms[j]['verbs'] if phrase.startswith(v+' '))
            d=verbs[v]
            for p in range(3 if n<5 else 2):
                who=['Je','Tu','Nous'][p]
                # Alternate all three subjects across verbs without repeating the same clause.
                idx=[0,1,3][p]
                st=ms[j]['stage']
                gloss=en
                if st in (11,12):
                    aux=d['aux']
                    answer=verbs[aux]['present'][idx]+' '+d['pp']+('s' if p==2 and aux=='être' else '')
                else:
                    tense={13:'imperfect',14:'future',15:'conditional'}.get(st,'present')
                    answer=d[tense][idx]
                    if v!=d['base']:
                        pron=['me','te','nous'][p]
                        answer=(pron[0]+'’' if p!=2 and answer[0] in 'aeiouéh' else pron+' ')+answer
                    gloss={13:'used to ',14:'will ',15:'would '}.get(st,'')+gloss
                if p:
                    gloss=re.sub(r'\bmy\b',['my','your','our'][p],gloss).replace('am ','are ').replace('was born','were born')
                if v in ('grandir','apprendre') and st==13:gloss=('was ' if not p else 'were ')+('growing up in Lyon' if v=='grandir' else 'learning to read')
                if v=='s’appeler':gloss=['am','are','are'][p]+' called Sam'
                if v=='chanter' and p!=2:continue
                subject='J’' if not p and answer[0] in 'aeiouhé' else who+' '
                cue=v+(' · masculine' if st in (11,12) and d['aux']=='être' else '')
                pair(j,subject+'___'+phrase[len(v):]+'.',answer,['I','You','We'][p]+' '+gloss+'.',cue)
        # Spread the 15 questions across all target verbs, including the last ones.
        bank=banks[j]
        banks[j]=[q for k in range(3) for q in bank if q[0].startswith(('J','Tu','Nous')[k])][:15]
    for j,bank in banks.items():
        assert len(bank)==15,(j,len(bank))
        ms[j]['examples']=bank
    return banks

def revise(units,ms,cards,verbs,english):
    from course_coverage import expand_path
    expand_path(units,ms,cards,verbs)
    banks=beginner(ms,verbs,english)
    used=set()
    for u in units:
        for i in u['core']+u['extra']:
            m=ms[i]
            for p,a,*_ in m['examples']:
                s=p.replace('___',a)
                assert s.lower() not in used,(i,s)
                used.add(s.lower())
                assert english.get(s),s
    from tree import restructure
    restructure(units,ms,cards,english)
    print(len(banks),'revised banks')
