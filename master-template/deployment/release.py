"""Prepare, publish or restore a Cloudflare Pages private preview."""
import argparse, json, os, re, shutil, subprocess, tempfile
from datetime import datetime,timedelta,timezone
import base64,hashlib,secrets
from html import escape
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from cloudflare_api import account,api
from access_check import verify as verify_access
from monitor import configure as configure_monitor
from PIL import Image

kit=Path(__file__).parent
routes={'version':1,'include':['/*'],'exclude':[]}
def stage(site,dest,project,title,description,image=None):
    if not re.fullmatch(r'[a-z][a-z0-9-]{1,60}',project):raise ValueError('Invalid project name')
    if dest.exists() and any(dest.iterdir()):raise ValueError('Use an empty destination')
    dest.mkdir(parents=True,exist_ok=True)
    host=project+'.pages.dev'
    base='https://'+host
    for name in ('assets','fonts','vendor'):
        if (site/name).is_dir():shutil.copytree(site/name,dest/name)
    for f in site.iterdir():
        if f.is_file() and not f.name.startswith(('.','_')) and f.name not in ('share.html','social-art.html') and f.suffix in {'.html','.css','.js','.ico','.svg'}:
            shutil.copyfile(f,dest/f.name)
    if not (dest/'index.html').is_file():raise ValueError('Missing index.html')
    cover=image or kit/'share-illustration.jpg'
    with Image.open(cover) as poster:
        if poster.size!=(1200,630) or poster.format!='JPEG':
            raise ValueError('The approved public cover must be a 1200×630 JPEG')
        poster.verify()
    shutil.copyfile(cover,dest/'og-preview.jpg')
    og=base+'/og-preview.jpg'
    if (site/'share.html').exists():
        share=(site/'share.html').read_text(encoding='utf8')
        share=re.sub(r'(?:https://[^/" ]+)?/(?:og-next-vision|og-pro-stand|og-preview)\.jpg',og,share)
    else:
        e=lambda text:escape(text,quote=True)
        pairs=[('property','og:'+k,v) for k,v in {'type':'website','title':title,'description':description,'url':base+'/share','image':og,'image:secure_url':og,'image:width':'1200','image:height':'630','image:alt':'تصوّر معماري توضيحي'}.items()]
        pairs.extend(('name','twitter:'+k,v) for k,v in {'card':'summary_large_image','title':title,'description':description,'image':og}.items())
        tags=''.join(f'<meta {a}="{k}" content="{e(v)}">' for a,k,v in pairs)
        share=f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title>{tags}<style>body{{background:#101811;color:#f1e4c4;font:17px system-ui}}main{{margin:8vh auto;width:min(90vw,680px)}}img{{display:block;width:100%;height:auto}}a{{display:inline-block;background:#f1e4c4;color:#081711;padding:12px}}</style></head><body><main><img src="{og}" width="1200" height="630" alt="تصوّر معماري توضيحي"><h1>{e(title)}</h1><p>{e(description)}</p><a href="/">فتح المعاينة المحمية</a></main></body></html>'
    share=re.sub(r'<p>معاينة خاصة[^<]*</p>\s*<a href="/">[^<]*</a>', '<p>تصوّر مقترح غير رسمي.</p>',share)
    if 'تصوّر مقترح غير رسمي' not in share:share=share.replace('</main>','<p>تصوّر مقترح غير رسمي.</p></main>')
    share=share.replace('</main>','<p id="invite-status" role="status"></p><button id="invite-retry" type="button" hidden>أعد المحاولة</button></main><script defer src="/invite.js"></script>')
    (dest/'share.html').write_text(share,encoding='utf8')
    shutil.copyfile(kit/'invite.js',dest/'invite.js')
    for f in dest.glob('*.html'):
        if f.name=='share.html':continue
        s=f.read_text(encoding='utf8')
        s=re.sub(r'(<meta (?:property|name)="(?:og:image(?::secure_url)?|twitter:image)" content=")[^"]+',lambda m:m[1]+og,s)
        if 'تصوّر مقترح غير رسمي' not in s:
            s=re.sub(r'(<footer\b[^>]*>)',r'\1<p><small>تصوّر مقترح غير رسمي.</small></p>',s,count=1)
        f.write_text(s,encoding='utf8')
    shutil.copyfile(kit/'_worker.js',dest/'_worker.js')
    (dest/'_release.js').write_text(f'export const HOST={json.dumps(host)};\n')
    (dest/'_routes.json').write_text(json.dumps(routes))
    (dest/'robots.txt').write_text('User-agent: *\nAllow: /share$\nAllow: /og-preview.jpg$\nDisallow: /\n')
    print(f'Staged {project} at {dest}',flush=True)

def publish(args,dest):
    if not args.approve:raise ValueError('Explicit --approve required')
    if args.action!='revoke' and (args.invite_output is None or args.invite_output.exists()):raise ValueError('Choose a new private --invite-output file')
    if args.invite_output is not None and args.invite_output.resolve().is_relative_to(dest.resolve()):
        raise ValueError('Store the invitation outside the deployment directory')
    if args.backup.exists():raise ValueError('Choose a new backup path before deploying')
    if (dest/'_worker.js').read_bytes()!=(kit/'_worker.js').read_bytes() or json.loads((dest/'_routes.json').read_text())!=routes:
        raise ValueError('Release must use the current all-routes gate')
    if (dest/'_release.js').read_text()!=f'export const HOST={json.dumps(args.project+".pages.dev")};\n':
        raise ValueError('Release project mismatch')
    files=[f for f in dest.rglob('*') if f.is_file()]
    if len(files)>20000 or max(f.stat().st_size for f in files)>25*1024**2:raise ValueError('Pages asset limit exceeded')
    if any(f.is_symlink() or f.name.startswith('.') or 'credential' in f.name.lower() for f in files):raise ValueError('Unexpected release file')
    a=args.account_id or account([args.project])
    path=f'/accounts/{a}/pages/projects/{args.project}'
    if args.create:api(f'/accounts/{a}/pages/projects','POST',{'name':args.project,'production_branch':'main'})
    project=api(path)
    if project.get('source'):raise ValueError('Expected Direct Upload project')
    token=secrets.token_urlsafe(32)
    expires_at=datetime.now(timezone.utc)+timedelta(days=0 if args.action=='revoke' else args.days)
    expiry=expires_at.isoformat()
    digest=base64.urlsafe_b64encode(hashlib.sha256(token.encode()).digest()).decode().rstrip('=')
    gate=json.dumps({'digest':digest,'key':secrets.token_urlsafe(32),'expires':expiry})
    if args.action!='revoke':
        args.invite_output.parent.mkdir(parents=True,exist_ok=True)
        with args.invite_output.open('x',encoding='utf8') as invitation:
            invitation.write(f'https://{args.project}.pages.dev/share#invite={token}\n')
    api(path,'PATCH',{'deployment_configs':{k:{'fail_open':False,'env_vars':{'PREVIEW_GATE':{'type':'secret_text','value':gate}}} for k in ('production','preview')}})
    for config in api(path)['deployment_configs'].values():
        if config.get('fail_open') is not False:raise ValueError('Cloudflare did not confirm fail closed')
    print(f'{args.project}: fail closed verified, expiry {expiry}',flush=True)
    env={**os.environ,'CLOUDFLARE_ACCOUNT_ID':a,'WRANGLER_SEND_METRICS':'false'}
    subprocess.run(['node',args.wrangler,'pages','deploy',str(dest.resolve()),'--project-name',args.project,'--branch',project['production_branch']],check=True,env=env)
    if args.backup:
        args.backup.parent.mkdir(parents=True,exist_ok=True)
        with ZipFile(args.backup,'x',ZIP_DEFLATED) as z:
            for f in files:z.write(f,f.relative_to(dest))
        with ZipFile(args.backup) as z:assert z.testzip() is None
    verify_access(args.project, a, revoked=args.action=='revoke')
    if args.action!='revoke':
        if os.environ.get('UPTIMEROBOT_API_KEY') and os.environ.get('UPTIMEROBOT_ALERT_CONTACTS'):
            origin = f'https://{args.project}.pages.dev'
            configure_monitor([
                {'name': f'{args.project} health', 'url': origin + '/healthz'},
                {'name': f'{args.project} share', 'url': origin + '/share'},
            ])
        else:
            print(f'{args.project}: monitoring setup needs the UptimeRobot key and approved email contact.',flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    actions=parser.add_subparsers(dest='action',required=True)
    s=actions.add_parser('stage')
    s.add_argument('site',type=Path);s.add_argument('dest',type=Path);s.add_argument('project')
    s.add_argument('--title',required=True);s.add_argument('--description',required=True);s.add_argument('--image',type=Path)
    for action in ('publish','rollback','revoke'):
        r=actions.add_parser(action)
        r.add_argument('source',type=Path);r.add_argument('project');r.add_argument('--wrangler',required=True)
        r.add_argument('--account-id');r.add_argument('--create',action='store_true');r.add_argument('--approve',action='store_true')
        r.add_argument('--invite-output',type=Path)
        r.add_argument('--backup',type=Path,required=True);r.add_argument('--days',type=int,choices=range(1,91),default=30)
    args=parser.parse_args()
    if args.action=='stage':stage(args.site,args.dest,args.project,args.title,args.description,args.image)
    elif args.action in ('publish','revoke'):publish(args,args.source)
    else:
        with tempfile.TemporaryDirectory() as scratch,ZipFile(args.source) as bundle:
            target=Path(scratch)
            for member in bundle.infolist():
                if not (target/member.filename).resolve().is_relative_to(target):raise ValueError('Unsafe archive path')
            bundle.extractall(target)
            publish(args,target)
if __name__=='__main__':main()

