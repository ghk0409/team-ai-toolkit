import re,glob,os,json,collections,sys
ATLAS=os.environ.get('ATLAS_DIR','atlas')
CL=os.path.join(ATLAS,'src/entities/pattern/catalog')
os.makedirs('entries',exist_ok=True);os.makedirs('out',exist_ok=True)
pat=re.compile(r'loadPreview:\s*(?:withSerifFont\(\s*)?\(\)\s*=>\s*import\(\s*"([^"]+)"\s*\)\s*\.then\(\s*\(m\)\s*=>\s*m\.(\w+)\s*,?\s*\)',re.S)
slugre=re.compile(r'\bslug:\s*"([^"]+)"');catre=re.compile(r'\bcategory:\s*"([^"]+)"')
by=collections.defaultdict(dict);miss=[]
for f in sorted(glob.glob(CL+'/*/*.ts*')):
    s=open(f).read()
    if 'loadPreview' not in s or '.test.' in f: continue
    sm=slugre.search(s);cm=catre.search(s);pm=pat.search(s)
    if not(sm and cm and pm): miss.append(f);continue
    by[cm.group(1)][sm.group(1)]=(pm.group(1),pm.group(2))
n=0
for cat,items in by.items():
    lines=['import { Fragment } from "react";']
    reg=[]
    for i,(slug,(path,name)) in enumerate(sorted(items.items())):
        lines.append(f'import {{ {name} as C{i} }} from "{path}";');reg.append(f'"{slug}": C{i}');n+=1
    lines.append('void Fragment;')
    lines.append('(window as any).__PV.reg({'+', '.join(reg)+'});')
    open(f'entries/{cat}.tsx','w').write('\n'.join(lines)+'\n')
json.dump({c:sorted(v) for c,v in by.items()},open('out/index.json','w'),ensure_ascii=False)
print('cats',len(by),'demos',n,'miss',len(miss));print(miss[:10])
