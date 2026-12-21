"""The learning path groups existing exercise banks without renumbering progress slots."""
from collections import defaultdict
import re

# Lesson, short pack name, previous bank IDs. Keep themes within their original CEFR band.
PACKS = """
37|Origins|352
42|Time and frequency|340
43|Relatives|347
45|Relationships|232
48|Cooking and flavours|177
4|Household items|159
50|Furniture and equipment|165
51|Rooms and furnishings|171
54|Colours and fabrics|356
299|Wildlife|305
55|Plants and landscapes|216
58|Travel and places|184
62|Frequency and manner|358
64|Money and quantities|292
67|Anatomy|276
68|Symptoms|204
71|Flying and sailing|180
73|Building materials|281
13|Childhood activities|306 146
75|Arts and storytelling|201 154
78|Teams and tools|254 227
77|Jobs and roles|196 221
81|Speaking and writing|258 264
80|Describing people|247 253 319
15|Describing situations|325 331
82|Ideas and opinions|337 238 244
373|Emotions and character|429 430 431
393|Conditions and outcomes|432 498
365|Thinking and learning|562 436
381|Communication|607 617
369|Organisations and roles|693 434 437
389|Payments and services|435 469
373|People and relationships|475 481
378|Changes in the environment|569 439 573
382|Sharing information|440 441 442
370|Working with others|544 568 608
386|Making and experiencing art|620 630 449
374|Social activities|447 450 451
390|Purchases and property|496 661 680
394|States and decisions|452 499
369|Measuring and counting|578 596
365|Study terms|585 591
444|Animals and habitats|666
445|Landforms and natural events|454
446|Plants and living things|455
377|Construction and materials|456 457 531
381|Equipment|507 513
385|Objects and design|519 525
369|Activities at work|537 543
385|Events and activities|622 459 460
971|Events and timing|461 462
393|Describing possibilities|495 576
373|Describing character|656 682
385|Describing a work|464 465
389|Describing a problem|466 467
365|Academic adjectives|487
972|Reporting and emphasis|493 636
393|Adverbs of manner|644
409|Communication|698 699
397|Institutions and public life|700 701 839
401|Money and occupations|758 880
405|People and roles|892 703
421|Participants and representatives|704 705
402|Economic change|706 711
410|Communicating information|757 840
422|Making contact|932 744
418|Creating and observing|708 881
406|Actions and responsibilities|709 738
414|Moving and travelling|710
397|Public activities|893 917
405|Conduct and events|713 714
417|Processes and experiments|715 716
417|Biology and health|759 719
401|Agriculture and food|767 927
413|Land and vegetation|718
401|Amounts and proportions|720 841
425|Concepts and comparisons|721 760
413|Materials and buildings|855 861 726
417|Laboratory equipment|867 873
409|Tools and equipment|901 723
413|Furnishings and fittings|724 725
421|Emotions and attitudes|761 846
405|Status and conditions|933 728
425|Knowledge and reasoning|729 730 731
426|Qualifying a claim|750 847 911
397|Describing public affairs|958 733
401|Describing trends|734 735
421|Describing positions|736 751
405|Describing circumstances|773 778
409|Descriptive language|783 789
417|Technical adjectives|794 799
425|Qualities and comparisons|805 810
989|Planning activities|1023
990|Time and events|1203
998|Describing risk|1233 1071
997|Qualifying statements|1185 1113
977|Formal adjectives|1066 1186
1004|Expressing uncertainty|1216 1102
991|Adverbs in a narrative|1078 1084
996|Adverbs of emphasis|1067 1223
1003|Modifying a claim|1121 1157
998|Adverbs of manner|1079 1085
1000|Living things and landscapes|1098 1212 1068
999|Feelings and motives|1074
987|Conditions and qualities|1080
1002|Knowledge and evidence|1050
980|Communication|1165
993|Institutions and roles|1213 1243
988|Quantities and concepts|1075
1000|Objects and places|1177 1111 1166
995|Change and debate|1214
1003|Verbs of communication|1100
1001|Actions in a story|1124 1082
989|Decisions and actions|1112
1007|Actions and events|1244 1412 1442
1011|Implied qualities|1376 1364
1012|Describing tone|1268 1245
1022|Formal and informal adjectives|1443 1359
1017|Precise descriptions|1257 1365
1015|Describing disagreement|1281 1318
1009|Emphatic adverbs|1432
1010|Adverbs and transitions|1462
1020|Public communication|1294 1348
984|Participants in negotiations|1330 1385
1005|Character and motives|1427 1457
1006|Thought and possibility|1295
981|Nature in literature|1409 1331 1392
1014|Quantities and conditions|1422 1452
1019|Describing objects|1344 1380
1008|Objects and locations|1368 1285
1021|Persuasion and change|1423 1459
1016|Actions and ownership|1255 1417
1013|Social interaction|1303
"""

def integrate(units,ms):
    from pathlib import Path
    for line in (Path(__file__).resolve().parents[1]/'data'/'culture-notes.txt').read_text('utf8').splitlines():
        i,*fields=line.split('|')
        assert len(fields) in (4,5) and all(fields) and 'culture' not in ms[int(i)],line
        ms[int(i)]['culture']=fields
    before={i:u['level'] for u in units for i in u['core']}
    grouped=defaultdict(list)
    scenes={}
    for u in units:
        for i in u['core']:
            m=ms[i]
            if m['type']=='scene':
                scenes[u['source']]=i
            elif m['type']!='extension' or 987<=i<=1022 or i in (299,444,445,446):
                grouped[u['source']].append(i)
    for line in PACKS.strip().splitlines():
        host,label,ids=line.split('|')
        host=int(host)
        for j in map(int,ids.split()):
            assert before[host]==before[j] and 'alias' not in ms[j],j
            ms[j]['alias']=host
            ms[j]['packTitle']=label
            ms[host].setdefault('banks',[]).append(j)
    # The short grammar checkpoints belong with the units that introduce their subject.
    for dest,check in [(0,967),(7,968),(8,969),(15,970),(377,971),(393,972),(397,973),(425,974)]:
        grouped[dest].extend(grouped.pop(check))
    units.clear()
    for root,ids in grouped.items():
        if root in scenes:
            scene=scenes[root]
            host=next((i for i in ids if ms[i]['type']=='verb'),ids[-1])
            ms[host]['dialogue']=scene
            ms[scene]['alias']=host
        if root==6:ids.insert(ids.index(56),ids.pop(ids.index(299)))
        if root==377:ids.sort(key=lambda i:[377,444,445,446,378,971].index(i))
        title={1:'Numbers',3:'Eating out and shopping for food',4:'Home and neighbourhood',6:'Weather, nature and leisure',7:'Travel and directions',13:'School and leisure',377:'Cities and the natural world'}.get(root,ms[root]['title'])
        units.append(dict(id=root,source=root,title=title,level=before[root],core=ids,extra=[]))
        for i in ids:ms[i]['unit']=root
    for i,title in {444:'Animals and their habitats',445:'Geography and landscapes',446:'Trees and plants',299:'Pets and wildlife',19:'Days and time',56:'Sports and training',62:'Habits and frequency',984:'Negotiating an agreement'}.items():ms[i]['title']=title
    for i,m in enumerate(ms):
        if 'alias' in m:
            while 'alias' in ms[m['alias']]:m['alias']=ms[m['alias']]['alias']
            m['unit']=ms[m['alias']]['unit']
    after=[j for u in units for i in u['core'] for j in [i,*ms[i].get('banks',[]),*([ms[i]['dialogue']] if 'dialogue' in ms[i] else [])]]
    assert set(after)==set(before) and len(after)==len(before),set(before)-set(after)

