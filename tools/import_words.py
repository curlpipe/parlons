"""Extract glosses from the April 2025 Kaikki-to-Yomitan French archive."""
from collections import Counter
from zipfile import ZipFile
import json,re
from library import src, resource

def extract(expanded=False):
    freq={l.split()[0]:i for i,l in enumerate((src/'freq.txt').read_text(encoding='utf8').splitlines())}
    gender=resource('gender.tgz','words.json')
    forms=resource('verbs.tgz','conjugations.json')
    blocked=re.compile(r"\b(sex|sexual|buttocks|fuck|shit|cunt|tits|ass|penis|anus|nigger|cock|naked|bitch|slut|whore|bastard|pussy|dick|vagina|fag|rape|negro|prostitute|screw|porn|breast|genital|urinate|damn|vulgar|offensive|slur|archaic|obsolete|derogatory|vulg|obs|vr|dated|rare)\b")
    words={}
    with ZipFile(src/'fr-en.zip') as z:
        for file in z.namelist():
            if not file.startswith('term_bank_'):continue
            for w,_,tags,pos,_,defs,*rest in json.loads(z.read(file)):
                if w in words or (not expanded and w not in freq) or pos not in ('n','adj','adv','v') or len(w)<3 or not w.isalpha() or not w.islower():continue
                if blocked.search(tags) or re.search('fout|merd|putain|sexual|pénis|vagin|encul|nègre|couille|connard|baiser|salope|bordel|porn|chier|bite$|pute$|cul$|branl',w):continue
                g=''
                if pos=='n':
                    g='m' if 'masc' in tags else 'f' if 'fem' in tags else ''
                    if not g or gender.get(w,g.upper())!=g.upper():continue
                if pos=='v' and (w not in forms or not w.endswith(('er','ir','re'))):continue
                answers=[]
                for entry in defs:
                    if not isinstance(entry,dict):continue
                    for ol in entry['content']:
                        if not isinstance(ol,dict) or ol.get('tag')!='ol':continue
                        for li in ol['content']:
                            body=li['content'][0]['content']
                            if not isinstance(body,list) or blocked.search(str(body).lower()):continue
                            for phrase in body:
                                if not isinstance(phrase,str) or re.search('form of|participle|plural of|spelling of|feminine of|diminutive of|synonym of|alternative|inflection',phrase,re.I):continue
                                for part in re.split('[,;]',re.sub(r'\([^)]*\)','',phrase)):
                                    a=part.strip().lower()
                                    if pos=='v' and not a.startswith('to '):continue
                                    if re.fullmatch("[a-z][a-z '-]{1,29}",a) and len(a.split())<=4 and a not in answers:answers.append(a)
                if answers:words[w]=(freq.get(w,100000),pos,g,answers[:6])
    print(Counter(x[1] for x in words.values()))
    (src/('expanded.json' if expanded else 'glosses.json')).write_text(json.dumps(words,ensure_ascii=False),encoding='utf8')

if __name__=='__main__':
    import sys
    extract('--expanded' in sys.argv)
