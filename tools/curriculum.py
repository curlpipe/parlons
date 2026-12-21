"""Assemble stable lesson IDs and shared card references in teaching order."""
import re
from pathlib import Path
from collections import defaultdict

root = Path(__file__).resolve().parents[1] / "data"


def rows(name):
    for line in (root / (name + ".txt")).read_text(encoding="utf8").splitlines():
        if line.strip():
            i, *fields = line.split("|")
            yield int(i), fields


def assemble(modules, cards, verbs, spell):
    units = []
    order = [0,18,1,19,2,3,4,5,6,7,20,8,9,10,11,12,13,14,15]
    for i in order:
        anchor = i if i<16 else {18:0,19:1,20:7}[i]
        units.append(dict(id=i, level=1 if anchor<8 else 2, core=[i], extra=[]))
    by_id = {u["id"]:u for u in units}
    for n in range(16,21):
        modules.append(dict(title={18:"Alphabet",19:"Days & time",20:"Numbers 101–1,000,000"}.get(n,"Library"),
                            icon="Hash" if n==20 else "Clock" if n==19 else "Languages",verbs=[],
                            grammar={18:"Listen for the names of é, i and y. Spell your name letter by letter. W is double vé and Y is i grec.",
                                     19:"Use le plus a weekday for a routine and the weekday alone for a specific day. Le lundi means every Monday. Lundi means on Monday.",
                                     20:"Cent takes s when multiplied and final. Deux cents, but deux cent un. Mille never takes s. Say mille for 1,000 and un million for 1,000,000."}.get(n,"")))
    for n in list(range(101,1000))+[1000,1001,1010,1100,1200,1500,1789,1900,1945,1980,1999,2000,2001,2010,2024,2025,2026,2030,2500,3000,4321,5000,6789,8000,9999,10000,12000,20500,21000,30000,42000,50000,75000,80000,99999,100000,101000,120000,200000,250000,300000,500000,750000,800000,999999,1000000]:
        cards["num-"+str(n)] = dict(fr=spell(n),en=[str(n)],kind="number",module=20,gender="")
    for u in units:
        i=u["id"]
        m=modules[i]
        m.update(unit=i,stage=i if i<16 else {18:0,19:1,20:7}[i],
                 keys=[k for k,c in cards.items() if c["module"]==i],
                 type="number" if i in (1,20) else "letter" if i==18 else "lesson")
    def add(i,title,keys,guide,kind="topic",vs=None,**fields):
        idx=len(modules)
        by_id[i]["extra" if kind=="extension" else "core"].append(idx)
        modules.append(dict(title=title,unit=i,stage=modules[i]["stage"],icon={"verb":"PenLine","scene":"MessagesSquare","number":"Hash","extension":"Layers"}.get(kind,modules[i]["icon"]),
                            type=kind,verbs=vs or [],keys=list(dict.fromkeys(keys)),grammar=guide,**fields))
    for i,ranges in [(1,[(0,10),(11,20),(21,39),(40,59),(60,79),(80,100)]),
                     (20,[(101,120),(121,199),(200,399),(400,599),(600,799),(800,999),(1000,1999),(2000,9999),(10000,99999),(100000,1000000)])]:
        for a,b in ranges:
            keys=[k for k in modules[i]["keys"] if a<=int(cards[k]["en"][0])<=b]
            add(i,f"{a:,}–{b:,}",keys,modules[i]["grammar"],"number")
        by_id[i]["core"] = by_id[i]["core"][1:]+[i]
    lookup={re.sub("^(le |la |les |une? |du |l’|de l’)", "",c["fr"].lower()): k for k,c in cards.items() if c["kind"]=="word"}
    meanings=dict(line.split("=") for line in (root/"context.txt").read_text(encoding="utf8").splitlines())
    for i,(title,items,guide,sample,gap) in rows("topics"):
        keys=[]
        for item in items.split():
            word,*info=item.replace("_"," ").split(":")
            k=lookup.get(word)
            if not k or (info and (cards[k]["gender"]!=info[0].strip() or (word=="meilleur" and cards[k]["fr"]!=word))):
                g,en=info
                k="topic-"+word+"-"+g
                cards[k]=dict(fr=word,en=[en],gender=g.strip(),kind="word",module=len(modules))
                lookup[word]=k
            if word in meanings:
                cards[k]["en"]=meanings[word].split("/")
            keys.append(k)
        fr,*en=sample.split("/")
        k="example-"+fr
        cards[k]=dict(fr=fr,en=en,gender="",kind="word",module=len(modules))
        sentence=re.sub(r"(?<!\w)"+re.escape(gap)+r"(?!\w)", "___",fr,count=1)
        assert "___" in sentence,fr
        add(i,title,keys+[k],guide,sample=k,gap=gap,sentence=sentence)
    for i,(title,items) in rows("actions"):
        vs=[v.replace("_"," ") for v in items.split()]
        keys=[]
        for v in vs:
            k=next((k for k,c in cards.items() if c["fr"]==v), "verb-"+v)
            if k not in cards:
                cards[k]=dict(fr=v,en=["to "+verbs[v]["meaning"]],gender="",kind="word",module=len(modules))
            keys.append(k)
        add(i,title,keys,"Start with the infinitives. Compare the highlighted tense below, then practise the verb with different subjects.","verb",vs)
    for i,(title,text,q,a,b,c,task,x,y,z,why) in rows("situations"):
        add(i,title,[],why,"scene",text=text,checks=[[q,a,b,c],[task,x,y,z]])
    for u in units:
        i=u["id"]
        if i in (1,18,20):continue
        # Alternate context and verb work before the final conversation.
        groups=[[j for j in u["core"] if modules[j]["type"]==kind] for kind in ("topic","verb")]
        u["core"]=[i]+[g[n] for n in range(max(map(len,groups))) for g in groups if n<len(g)]+[u["core"][-1]]
    covered={k for u in units for j in u["core"] for k in modules[j]["keys"]}
    remaining={c["fr"]:k for k,c in cards.items() if c["module"]==17 and k not in covered}
    # Keep previously saved card IDs valid, but omit unsuitable standalone prompts.
    for word in ("nègre","anal","érotique","sexuel"):
        cards[remaining.pop(word)]["archived"]=True
    for i,(title,words) in rows("extensions"):
        ks=[remaining.pop(w) for w in words.split()]
        count=(len(ks)+13)//14
        for n in range(count):
            subset=ks[n*len(ks)//count:(n+1)*len(ks)//count]
            add(i,title+(f" · {n+1}" if count>1 else ""),subset,modules[i]["grammar"],"extension")
    assert not remaining,remaining
    assert set(verbs)=={v for m in modules for v in m["verbs"]}
    return units
