"""Extract UI Pattern Atlas catalog into a compact JSON list.
Usage: python3 -I extract_atlas.py <repo_dir> <out_json>
Reads src/entities/pattern/catalog/index.ts (registered patterns), each catalog/<slug>/pattern.tsx,
and model/category.ts. Text only; nothing in the repo is executed."""
import json,re,sys,os
repo,out=sys.argv[1],sys.argv[2]
cat_dir=os.path.join(repo,'src/entities/pattern/catalog')
idx=open(os.path.join(cat_dir,'index.ts'),encoding='utf-8').read()
reg=re.findall(r'import \{ \w+ \} from "@/entities/pattern/catalog/([a-z0-9-]+)/([A-Za-z0-9]+)"',idx)
cats_src=open(os.path.join(repo,'src/entities/pattern/model/category.ts'),encoding='utf-8').read()
cats=[dict(id=a,en=b,ko=c,desc=d) for a,b,c,d in re.findall(r'id: "([^"]+)",\s*label: "([^"]+)",\s*labelKo: "([^"]+)",\s*description:\s*"([^"]*)"',cats_src)]
en_path=os.path.join(repo,'src/entities/pattern/i18n/en/patterns.json')
en=json.load(open(en_path,encoding='utf-8')) if os.path.exists(en_path) else {}
def sfield(src,key):
    m=re.search(r'\b'+key+r':\s*\n?\s*(["\'])((?:(?!\1)[^\\]|\\.)*)\1',src)
    return m.group(2).replace('\\"','"').replace("\\'","'") if m else ""
items=[];missing=[]
for slug,fn in reg:
    p=next((os.path.join(cat_dir,slug,fn+ext) for ext in ('.tsx','.ts') if os.path.exists(os.path.join(cat_dir,slug,fn+ext))),None)
    if not p: missing.append(slug); continue
    s=open(p,encoding='utf-8').read()
    al=re.search(r'aliases:\s*\[(.*?)\]',s,re.S)
    aliases=re.findall(r'"((?:[^"\\]|\\.)*)"',al.group(1)) if al else []
    srcs=sorted(set(re.findall(r'import\("@/([^"?]+)\?raw"\)',s)))
    srcs=['src/'+x for x in srcs]
    comp=os.path.join(repo,'src/shared/ui/patterns',slug)
    items.append(dict(slug=slug,kind="concept" if re.search(r'kind:\s*"concept"',s) else "pattern",
        name=sfield(s,'name'),ko=sfield(s,'nameKo'),cat=sfield(s,'category'),sum=sfield(s,'summary'),
        en=en.get(slug,{}).get('summary',''),al=[a for a in aliases if a][:6],
        files=srcs or (['src/shared/ui/patterns/'+slug] if os.path.isdir(comp) else [])+['src/entities/pattern/catalog/'+slug]))
json.dump(dict(cats=cats,items=items),open(out,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('registered',len(reg),'extracted',len(items),'missing',missing[:10],'concepts',sum(i['kind']=='concept' for i in items),'cats',len(cats))
