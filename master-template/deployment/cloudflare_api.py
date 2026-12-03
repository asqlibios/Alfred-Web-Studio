from pathlib import Path
import tomllib,json,os,urllib.request,urllib.error

API='https://api.cloudflare.com/client/v4'
def token():
    path=Path.home()/'.wrangler/config/default.toml'
    return os.environ.get('CLOUDFLARE_API_TOKEN') or tomllib.loads(path.read_text(encoding='utf8'))['oauth_token']
def api(path,method='GET',data=None):
    req=urllib.request.Request(API+path, data=json.dumps(data).encode() if data is not None else None,
        headers={'Authorization':'Bearer '+token(),'Content-Type':'application/json','User-Agent':'Codex Cloudflare Pages release manager'},method=method)
    try:
        response=urllib.request.urlopen(req,timeout=30)
    except urllib.error.HTTPError as e:
        response=e
    with response:
        obj=json.load(response)
        if response.status>=400 or obj.get('success') is False:
            msg='; '.join(str(e.get('message','')) for e in obj.get('errors',[]))
            raise RuntimeError(f'{method} {path.split("?")[0]} HTTP {response.status}: {msg}')
        return obj.get('result',obj)
def account(projects):
    found=[]
    for a in api('/accounts?per_page=50'):
        try:
            existing={api(f"/accounts/{a['id']}/pages/projects/{name}")['name'] for name in projects}
        except RuntimeError:continue
        if set(projects)<=existing:found.append(a['id'])
    if len(found)!=1:raise RuntimeError('Expected exactly one account containing the registered Pages projects.')
    return found[0]

