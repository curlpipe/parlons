"""Optional refresh of the offline glosses using Argos fr_en 1.9."""
from pathlib import Path
import sys,json
root=Path(__file__).resolve().parents[1] / "data"
sys.path.insert(0,str(root.parent/'.translate/lib'))
import ctranslate2,sentencepiece
model=root.parent/'.translate/translate-fr_en-1_9'
sp=sentencepiece.SentencePieceProcessor(model_file=str(model/'sentencepiece.model'))
tr=ctranslate2.Translator(str(model/'model'),device='cpu',compute_type='int8',inter_threads=3,intra_threads=2)
c=json.loads((root/'generated/course.json').read_text('utf8'))
out=root/'sources/english.json'
data=json.loads(out.read_text('utf8')) if out.exists() else {}
todo=[]
banks=json.loads((root/'sources/lesson-examples.json').read_text('utf8'))
for rows in banks.values():
 for p,a,*_ in rows:
    todo.append(p.replace('___',a))
for m in c['modules']:
 if m.get('checks'):
    todo.append(m['text'])
    for _,a,*_ in m['checks']:todo.append(a)
todo=sorted(set(todo)-data.keys(),key=lambda s:(len(s),s))
for i in range(0,len(todo),384):
 batch=todo[i:i+384]
 results=tr.translate_batch(sp.encode([s.replace('’',"'") for s in batch],out_type=str),beam_size=3,max_batch_size=32,max_decoding_length=140)
 for s,r in zip(batch,results):data[s]=' '.join(''.join(r.hypotheses[0]).replace('▁',' ').split())
 out.write_text(json.dumps(data,ensure_ascii=False,indent=1),'utf8')
 print(len(data),flush=True)
