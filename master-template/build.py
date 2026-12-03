from pathlib import Path
from html import escape
import argparse
import json
import re
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
CORE = ROOT / 'core'
IDENTIFIER = re.compile(r'[A-Za-z][A-Za-z0-9_-]*\Z')

def local_path(value):
    if not re.fullmatch(r'[A-Za-z0-9_./-]+', value) or value.startswith('/') or '..' in Path(value).parts:
        raise ValueError(f'Invalid asset path: {value}')
    return value

def validate(b):
    if b['mode'] not in ('projects', 'catalog'):
        raise ValueError('mode must be projects or catalog')
    items = b['items']
    slugs = [item['slug'] for item in items]
    if len(set(slugs)) != len(slugs) or any(not IDENTIFIER.fullmatch(s) or s == 'index' for s in slugs):
        raise ValueError('Each item needs a unique URL slug')
    if b['sections']['works'] and not items:
        raise ValueError('The gallery requires at least one item')
    quote_ids = [section['id'] for section in b['quote']]
    fields = [field for section in b['quote'] for field in section['fields']]
    field_ids = [field['name'] for field in fields]
    if not quote_ids or len(set(quote_ids)) != len(quote_ids) or any(not IDENTIFIER.fullmatch(i) for i in quote_ids):
        raise ValueError('Specify unique quote type IDs')
    reserved = {'kind','company','contact','email','phone','notes','files','submit','reset','elements','action'}
    if len(set(field_ids)) != len(field_ids) or any(not IDENTIFIER.fullmatch(i) or i in reserved or i.endswith('Unknown') for i in field_ids):
        raise ValueError('Specify unique project field IDs, avoiding reserved form names')
    for field in fields:
        if field.get('type','text') not in ('text','date','email','tel') or field.get('format') not in (None,'decimal','integer'):
            raise ValueError(f"Unsupported quote field type: {field['name']}")
    for color in b['palette'].values():
        if not re.fullmatch(r'#[A-Fa-f0-9]{6}',color): raise ValueError(f'Invalid color {color}')
    if len(b['stages']) != 3 or any(len(b[name]) != 4 for name in ('processSteps','processImages','processDescriptions')):
        raise ValueError('The existing studio drawings support three assembly stages and four process steps')
    for path in [*b['media'].values(),*b['fonts']['body'],b['fonts']['display'],*b.get('images',{}).values()]:
        local_path(path)

def image(b,key):
    return local_path(b.get('images',{}).get(key,f'assets/{key}.webp'))

def quote_id(b,key):
    return next((q['id'] for q in b['quote'] if q['id']==key),b['quote'][0]['id'])

def render_detail(b,item,next_item):
    c=b['copy']
    def e(key):return escape(item[key])
    price=f'<p class="fine">{escape(item["price"])}</p>' if item.get('price') else ''
    return f'''<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>{e('name')} | {escape(b['identity']['name'])}</title><meta name="description" content="{e('description')}">
<link rel="icon" href="favicon.svg"><link rel="stylesheet" href="site.css"><link rel="stylesheet" href="quote.css">
<link rel="stylesheet" href="detail.css"><link rel="stylesheet" href="brand.css">
<script defer src="brand.js"></script><script defer src="quote.js"></script><script defer src="detail.js"></script></head>
<body class="study"><header class="study-nav"><a href="index.html#works">→ {escape(c['detailAll'])}</a>
<a dir="ltr" class="brand" href="index.html">{escape(b['identity']['wordmark'])}</a></header><main>
<section class="study-lead pad"><div class="section-tag">{escape(c['itemBadge'])} <em>{e('code')}</em></div>
<h1>{e('name')}<span>.</span></h1><p>{e('category')}</p>{price}</section>
<figure class="study-pic"><img src="{image(b,item['image'])}" alt="{e('name')} — {escape(c['itemBadge'])}"></figure>
<div class="study-body pad"><div><div class="section-tag">{escape(c['detailIdea'])}</div><h2>{e('category')}</h2><p>{e('description')}</p></div>
<div><div class="section-tag">{escape(c['detailScope'])}</div><p>{e('scope')}</p>
<button class="solid" data-quote="{quote_id(b,item.get('quote'))}" data-reference="{e('name')}">{escape(c['detailQuote'])} ↙</button>
<p class="fine">{escape(c['detailNote'])}</p></div></div>
<div class="pad study-next"><a href="{next_item['slug']}.html">{escape(c['detailNext'])} ←</a></div></main></body></html>'''

def build(brand):
    directory = ROOT/'brands'/brand
    b = json.loads((directory/'brand.json').read_text(encoding='utf-8'))
    validate(b)
    out = ROOT/'dist'/brand
    out.mkdir(parents=True,exist_ok=True)
    manifest = out/'.brand-pages.json'
    if manifest.exists():
        for slug in json.loads(manifest.read_text(encoding='utf-8')):
            if IDENTIFIER.fullmatch(slug): (out/f'{slug}.html').unlink(missing_ok=True)
    for name in ('assets','fonts','licenses','vendor'):
        shutil.copytree(CORE/name,out/name,dirs_exist_ok=True)
        if (directory/name).exists():shutil.copytree(directory/name,out/name,dirs_exist_ok=True)
    for f in [*CORE.glob('*.js'),*CORE.glob('*.css')]:shutil.copyfile(f,out/f.name)
    c=b['copy']
    slides=[]
    template=(CORE/'index.html').read_text(encoding='utf-8')
    for i,item in enumerate(b['items'] if b['sections']['works'] else []):
        srcset=''
        if item.get('smallImage'):
            srcset=f' srcset="{local_path(item["smallImage"])} 1200w, {image(b,item["image"])} 1910w" sizes="(max-width: 750px) 960px, 100vw"'
        price=f' · {escape(item["price"])}' if item.get('price') else ''
        if not (out/image(b,item['image'])).is_file(): raise ValueError(f"Image not found: {item['image']}")
        name=escape(item['name'])
        slides.append(f'<article class="slide"><a href="{item["slug"]}.html"><div class="slide-photo"><img src="{image(b,item["image"])}"{srcset} loading="lazy" alt="{name}"><span>{escape(c["itemBadge"])}</span></div><div class="slide-foot"><div><small>{escape(item["category"])}{price}</small><h3>{name}</h3></div><span class="detail-link">{escape(c["itemDetail"])} ↙</span></div></a></article>')
        (out/f'{item["slug"]}.html').write_text(render_detail(b,item,b['items'][(i+1)%len(b['items'])]),encoding='utf8')
    manifest.write_text(json.dumps([item['slug'] for item in b['items']] if slides else []),encoding='utf8')
    for section,enabled in b['sections'].items():
        if enabled:continue
        if section=='hero':
            template=re.sub(r'<div class="nv-hero-track">.*?</section>\s*</div>','',template,count=1,flags=re.S)
        else:
            template=re.sub(r'<section\b[^>]*\bid="'+re.escape(section)+r'"[^>]*>.*?</section>','',template,count=1,flags=re.S)
        template=re.sub(r'<a\b[^>]*href="#'+re.escape('home' if section=='hero' else section)+r'"[^>]*>(?:(?!</a>).)*</a>','',template)
    external=b.get('external')
    ext=''
    if external:
        if urlsplit(external['url']).scheme!='https': raise ValueError('External link must use HTTPS')
        ext=f'<a href="{escape(external["url"])}" target="_blank" rel="noopener">{escape(external["label"])}</a>'
    values={key:escape(str(val)) for key,val in {**c,**b['identity'],**b['palette'],**b['media']}.items()}
    values.update(slides=''.join(slides),external=ext)
    template=re.sub(r'{{(\w+)}}',lambda match:values[match[1]],template)
    template=template.replace('href="data:,"','href="favicon.svg"')
    template=re.sub(r'data-quote="([^"]*)"',lambda m:f'data-quote="{quote_id(b,m[1])}"',template)
    (out/'index.html').write_text(template,encoding='utf8')
    css=':root{'+''.join(f'--brand-{k}:{v};' for k,v in b['palette'].items())
    css+=''.join(f'--brand-{k}:url("{b["media"][k]}");' for k in ('sample','filmstrip','heroSmall','serviceFallback','contactFallback'))+'}'
    for weight,src in zip(('400','500','600 900'),b['fonts']['body'],strict=True):
        css+=f'@font-face{{font-family:Plex;src:url("{src}");font-weight:{weight};font-display:swap}}'
    css+=f'@font-face{{font-family:Space;src:url("{b["fonts"]["display"]}");font-weight:100 900;font-display:swap}}'
    (out/'brand.css').write_text(css,encoding='utf8')
    icon=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="{b["palette"]["ink"]}"/><text x="32" y="41" fill="{b["palette"]["paper"]}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="25">{escape(b["identity"]["initials"])}</text></svg>'
    (out/'favicon.svg').write_text(icon,encoding='utf8')
    js='window.SITE_BRAND = '+json.dumps(b,ensure_ascii=False,indent=2)+';\n'
    js+="SITE_BRAND.image = key => Object.hasOwn(SITE_BRAND.images || {}, key) ? SITE_BRAND.images[key] : 'assets/' + key + '.webp';\n"
    js+="SITE_BRAND.escape = value => String(value).replace(/[&<>\"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '\"':'&quot;', \"'\":'&#39;'}[char]));\n"
    (out/'brand.js').write_text(js,encoding='utf8')
    print(f'Built {out} ({len(slides)} {b["mode"]} entries)')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('brands', nargs='+')
    parser.add_argument('--stage-project', help='Prepare one brand for Cloudflare Pages without publishing.')
    parser.add_argument('--public-image',type=Path,help='Optional permission-cleared 1200×630 JPEG.')
    args=parser.parse_args()
    if args.stage_project and len(args.brands)!=1:parser.error('--stage-project requires exactly one brand')
    for brand in args.brands:
        if not IDENTIFIER.fullmatch(brand): parser.error('Use a valid brand folder name.')
        build(brand)
        if args.stage_project:
            import subprocess,sys
            identity=json.loads((ROOT/'brands'/brand/'brand.json').read_text(encoding='utf8'))['identity']
            command=[sys.executable,str(ROOT/'deployment'/'release.py'),'stage',str(ROOT/'dist'/brand),
                     str(ROOT/'releases'/args.stage_project),args.stage_project,
                     '--title',identity['title'],'--description',identity['description']]
            if args.public_image:command+=['--image',str(args.public_image)]
            subprocess.run(command,check=True)

