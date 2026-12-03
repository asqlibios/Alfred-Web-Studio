from pathlib import Path
from playwright.sync_api import sync_playwright,expect

root=Path('master-template/dist').resolve()
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for name,word in [('next-vision','NEXT VISION'),('atlas-demo','ATLAS STUDIO')]:
  for width in (1440,390):
   pg=b.new_page(viewport={'width':width,'height':900 if width>500 else 844})
   problems=[];posts=[]
   pg.on('pageerror',lambda e:problems.append(str(e)))
   pg.on('requestfailed',lambda req:problems.append(req.url) if req.failure!='net::ERR_ABORTED' else None)
   pg.on('request',lambda req:posts.append(req.method) if req.method!='GET' else None)
   pg.goto((root/name/'index.html').as_uri())
   expect(pg.locator('.nav-inner .brand')).to_have_text(word)
   if width==1440:pg.wait_for_selector('[data-renderer="webgl"] canvas',timeout=18000)
   sel=pg.locator('[data-hero-view="1"]');sel.click();expect(sel).to_have_attribute('aria-pressed','true')
   if name=='next-vision':
    pg.locator('.projection').scroll_into_view_if_needed()
    pg.locator('.projection [data-play]').click()
    pg.wait_for_function('document.querySelector(".projection video").currentTime > .15')
    pg.locator('.process-open').first.click();expect(pg.locator('.phase-dialog')).to_be_visible();pg.keyboard.press('Escape')
   else:
    assert pg.locator('#assembly,#process').count()==0
    expect(pg.locator('#works h2')).to_contain_text('كتالوج')
    assert pg.locator('.slide').count()==2
   pg.locator('#next').click()
   reference='riwaq' if name=='next-vision' else 'reception-seating'
   pg.goto((root/name/(reference+'.html')).as_uri())
   if name=='next-vision':pg.locator('.detail-pin').nth(1).click()
   pg.locator('.study-body [data-quote]').click()
   pg.locator('.q-next').click()
   fields={'boothName':'Expo','boothCity':'Riyadh','boothDate':'2027-04-12','boothArea':'96'} if name=='next-vision' else {'product':'Seating','quantity':'3','deliveryCity':'Riyadh'}
   pg.locator('.q-next').click()
   assert pg.locator('[aria-invalid=true]').count()>0
   for field,value in fields.items():pg.locator('#nq-'+field).fill(value)
   pg.locator('.q-next').click()
   for field,value in {'company':'Demo','contact':'Team','email':'test@example.com'}.items():pg.locator('#nq-'+field).fill(value)
   pg.locator('.q-next').click()
   pg.locator('.q-next').click()
   expect(pg.locator('.q-review')).to_contain_text(next(iter(fields.values())))
   pg.locator('.q-next').click()
   expect(pg.locator('.q-success-text')).to_be_visible()
   assert not problems and not posts,(problems,posts)
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print(name,width,'PASS',flush=True)
   pg.close()

