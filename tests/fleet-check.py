"""Check a client preview without putting credentials in command history."""
import argparse,io,json,os,re
from getpass import getpass
from urllib.error import HTTPError
from urllib.request import Request,urlopen
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('url')
p.add_argument('--private',action='append',default=[])
p.add_argument('--video')
p.add_argument('--browser',choices=('edge','chrome','webkit'),action='append',default=[])
p.add_argument('--slow',action='store_true')
a=p.parse_args()
base=a.url.rstrip('/')
auth=os.environ.get('CLIENT_PREVIEW_AUTH') or getpass('Basic auth value (base64, hidden): ')
def request(path,status,headers=None,method='GET'):
    ua={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143 Safari/537.36'}
    try:r=urlopen(Request(base+path,headers={**ua,**(headers or {})},method=method),timeout=30)
    except HTTPError as err:r=err
    with r:
        assert r.status==status,(path,r.status,status)
        assert 'noindex' in r.headers.get('X-Robots-Tag',''),path
        return r.read(),r.headers
browse={'Authorization':'Basic '+auth}
request('/healthz',200)
robots,_=request('/robots.txt',200)
assert b'Disallow: /' in robots
agent={'User-Agent':'WhatsApp/2.26.1'}
page,_=request('/share',200,agent)
url=re.search(rb'<meta property="og:image" content="([^"]+)"',page)[1].decode()
assert url==base+'/og-preview.jpg',url
assert b'twitter:card' in page and b'og:title' in page
picture,_=request('/og-preview.jpg',200,agent)
assert Image.open(io.BytesIO(picture)).size==(1200,630)
for path in ['/', '/index.html', '/share.html', '/site.js', *a.private]:
    _,headers=request(path,401)
    assert 'Basic ' in headers.get('WWW-Authenticate','') and 'no-store' in headers.get('Cache-Control','')
request('/',401,{'Authorization':'Basic aW52YWxpZA=='})
request('/',405,browse,'POST')
request('/',200,browse)
if a.video:
    request(a.video,401,{'Range':'bytes=0-511'})
    data,h=request(a.video,206,{**browse,'Range':'bytes=0-511'})
    assert len(data)==512 and h['Content-Range'].startswith('bytes 0-511/')
print('HTTP, password gate, share crawler, noindex and available video range verified.',flush=True)

if a.browser:
    import base64
    from playwright.sync_api import sync_playwright, expect
    username,password=base64.b64decode(auth).decode().split(':',1)
    with sync_playwright() as t:
        for engine in a.browser:
            b=(t.webkit.launch() if engine=='webkit' else t.chromium.launch(channel='msedge' if engine=='edge' else 'chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']))
            for w,h in ((1440,900),(390,844)):
                pg=b.new_page(viewport={'width':w,'height':h},http_credentials={'username':username,'password':password})
                errors=[];writes=[]
                pg.on('pageerror',lambda err:errors.append(str(err)))
                pg.on('request',lambda r:writes.append(r.url) if r.method not in ('GET','HEAD') else None)
                if a.slow and engine!='webkit' and w==390:
                    c=pg.context.new_cdp_session(pg)
                    c.send('Network.enable')
                    c.send('Network.emulateNetworkConditions',{'offline':False,'latency':160,'downloadThroughput':160000,'uploadThroughput':70000})
                pg.goto(base,wait_until='load',timeout=35000)
                pg.wait_for_function('document.querySelector(".nv-cinema-img").naturalWidth>0')
                pg.locator('[data-hero-view="1"]').click()
                expect(pg.locator('[data-hero-view="1"]')).to_have_attribute('aria-pressed','true',timeout=20000)
                if engine!='webkit' and w==1440:pg.wait_for_selector('[data-renderer=webgl] canvas',timeout=22000)
                pg.locator('.hero-copy [data-quote]').evaluate('(el)=>el.click()')
                expect(pg.locator('.nv-quote')).to_be_visible()
                pg.locator('.q-next').click()
                expect(pg.locator('.nv-quote [data-page="1"]')).to_be_visible()
                assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert not writes and not errors,(writes,errors)
                print(f'{engine} {w}×{h}: hero, interactive scene, quote, sizing passed',flush=True)
                pg.close()
            b.close()

