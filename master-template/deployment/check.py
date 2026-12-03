"""Verify the hosted invitation flow, assets, and share metadata without logging the token."""
import argparse,io,os,re
from getpass import getpass
from urllib.error import HTTPError
from urllib.request import Request,urlopen
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('url',help='Public project origin, without credentials')
p.add_argument('--private',action='append',default=[])
p.add_argument('--video')
p.add_argument('--browser',action='append',choices=['edge','chrome','webkit'])
p.add_argument('--slow',action='store_true')
a=p.parse_args()
base=a.url.rstrip('/')
token=os.environ.get('CLIENT_INVITE_TOKEN') or getpass('Invite token (hidden): ')
assert re.fullmatch(r'[a-zA-Z0-9_-]{43}',token)
ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36'
def request(path,status,headers=None,method='GET',data=None):
    req=Request(base+path,headers={'User-Agent':ua,**(headers or {})},method=method,data=data)
    try:r=urlopen(req,timeout=25)
    except HTTPError as err:r=err
    with r:
        assert r.status==status,(path,r.status,status)
        assert 'noindex' in r.headers.get('X-Robots-Tag',''),path
        return r.read(),r.headers
public={'User-Agent':'WhatsApp/2.26.1'}
request('/healthz',200)
page,_=request('/share',200,public)
assert token.encode() not in page and b'twitter:card' in page and b'og:title' in page
assert 'تصوّر مقترح غير رسمي'.encode() in page
image=re.search(rb'<meta property="og:image" content="([^"]+)"',page)[1].decode()
assert image==base+'/og-preview.jpg'
data,_=request('/og-preview.jpg',200,public)
assert Image.open(io.BytesIO(data)).size==(1200,630)
for path in ['/', '/index.html', *a.private]+([a.video] if a.video else []):
    _,h=request(path,401,{'Range':'bytes=0-511'})
    assert not h.get('WWW-Authenticate') and 'no-store' in h.get('Cache-Control','')
request('/session',403,{'Origin':base},'POST',b'x'*43)
request('/session',403,{'Origin':'https://unrelated.invalid'},'POST',token.encode())
_,h=request('/session',204,{'Origin':base},'POST',token.encode())
cookie=h['Set-Cookie']
assert all(a in cookie for a in ('__Host-preview=','Secure','HttpOnly','SameSite=Lax','Path=/'))
authenticated={'Cookie':cookie.split(';')[0]}
request('/',200,authenticated)
request('/',405,authenticated,'POST')
if a.video:
    body,h=request(a.video,206,{**authenticated,'Range':'bytes=0-511'})
    assert len(body)==512 and h['Content-Range'].startswith('bytes 0-511/')
print('Share crawler, noindex, invite, private assets and signed cookie passed.',flush=True)

if a.browser:
    from playwright.sync_api import sync_playwright,expect
    with sync_playwright() as t:
        for name in a.browser:
            b=t.webkit.launch() if name=='webkit' else t.chromium.launch(channel='msedge' if name=='edge' else 'chrome')
            for width,height in [(1440,900),(390,844)]:
                context=b.new_context(viewport=dict(width=width,height=height),reduced_motion='reduce' if width<500 else 'no-preference')
                page=context.new_page()
                issues=[]
                page.on('pageerror',lambda err:issues.append(str(err)))
                if a.slow and width<500 and name!='webkit':
                    cdp=context.new_cdp_session(page)
                    cdp.send('Network.enable')
                    cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':140,'downloadThroughput':180000,'uploadThroughput':90000})
                assert page.goto(base+'/').status==401
                try:
                    page.goto(base+'/share#invite='+token)
                    page.wait_for_url(base+'/',timeout=25000)
                except Exception:
                    raise RuntimeError(f'{name} {width}: invite navigation did not open the homepage') from None
                assert 'invite=' not in page.url
                expect(page.locator('footer').get_by_text('تصوّر مقترح غير رسمي.',exact=True)).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.reload()
                expect(page.locator('h1')).to_be_visible()
                if a.private:
                    assert page.goto(base+a.private[0]).status==200
                assert not issues
                print(f'{name} {width}: fresh context entered without login, session and refresh passed',flush=True)
                context.close()
            b.close()

