from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import sys,os,json

base=sys.argv[1].rstrip('/')+'/'
key=os.environ.get('PRO_PREVIEW_PASSWORD')
credentials={'username':'prostand','password':key} if key else None
projects=['curved-timber','dark-entrance','green-pavilion','gold-arches','angled-frame','blue-frame']
def audit(page):
 page.add_script_tag(path='tests/axe.js')
 return page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
def address(page,path):
 page.goto(base+path,wait_until='load',timeout=30000)
def fit(page):
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
with sync_playwright() as t:
 browser=t.chromium.launch(channel='msedge',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 sizes=[(1440,900),(390,844)] if base.startswith('https:') else [(1440,900),(1024,800),(390,844),(320,640)]
 for w,h in sizes:
  page=browser.new_page(viewport={'width':w,'height':h},http_credentials=credentials,
                        reduced_motion='reduce' if w==320 else 'no-preference')
  failures=[];writes=[];missing=[]
  page.on('pageerror',lambda e:failures.append(str(e)))
  page.on('requestfailed',lambda r:failures.append((r.failure,r.resource_type,r.url)) if r.failure not in ('net::ERR_ABORTED',None) else None)
  page.on('response',lambda r:missing.append((r.status,r.url)) if r.status>=400 and r.status!=401 else None)
  page.on('request',lambda r:writes.append(r.url) if r.method not in ('GET','HEAD') else None)
  address(page,'index.html')
  expect(page.locator('.nv-cinema-img')).to_be_visible()
  page.wait_for_function('document.querySelector(".nv-cinema-img").naturalWidth>0')
  if w>=1024:
   page.evaluate('scrollTo({top:(document.querySelector(".nv-hero-track").offsetHeight-innerHeight)*.46,behavior:"instant"})')
   page.wait_for_selector('.nv-webgl canvas',timeout=23000)
   expect(page.locator('[data-hero-view="1"]')).to_have_attribute('aria-pressed','true',timeout=16000)
   page.evaluate('scrollTo({top:(document.querySelector(".nv-hero-track").offsetHeight-innerHeight)*.88,behavior:"instant"})')
   page.wait_for_function('document.querySelector(".nv-cinema-film").currentTime>2.7',timeout=20000)
   page.evaluate('scrollTo({top:(document.querySelector(".nv-hero-track").offsetHeight-innerHeight)*.74,behavior:"instant"})')
   page.wait_for_function('document.querySelector(".nv-cinema-film").currentTime<1.7',timeout=20000)
  else:
   page.locator('[data-hero-view="1"]').click()
   expect(page.locator('[data-hero-view="1"]')).to_have_attribute('aria-pressed','true')
   page.locator('[data-hero-view="2"]').click()
   page.wait_for_function('document.querySelector(".nv-cinema-film").currentTime>.1',timeout=15000)
   expect(page.locator('#film-scrub')).to_be_enabled()
  fit(page)
  cover=page.locator('.pro-project-archive .folder__front')
  cover.click();expect(cover).to_have_attribute('aria-expanded','true')
  page.locator('.pro-project-archive .paper-2').focus()
  page.keyboard.press('Escape');expect(cover).to_be_focused()
  if w in (1440,390):
   assert not (issues:=audit(page)),issues
  address(page,'portfolio.html')
  expect(page.locator('.project-rail button')).to_have_count(6)
  page.get_by_role('button',name='خشب وكسوة').click()
  expect(page.locator('.project-rail button')).to_have_count(2)
  if w!=320:
   folder=page.locator('.case-folder .folder-key-toggle')
   folder.focus();folder.press('Enter');expect(folder).to_have_attribute('aria-expanded','true')
  fit(page)
  if w in (1440,390):assert not (issues:=audit(page)),issues
  for slug in (projects if w in (1440,390) else projects[:1]):
   address(page,'project-'+slug+'.html')
   expect(page.locator('#view-design')).to_be_visible()
   page.locator('[data-project-view=built]').click()
   page.wait_for_function('Array.from(document.querySelectorAll("#view-built img")).every(i=>i.complete&&i.naturalWidth>0)')
   page.locator('[data-project-view=board]').click()
   page.locator('#view-board img').scroll_into_view_if_needed()
   page.wait_for_function('document.querySelector("#view-board img").naturalWidth>0')
   page.locator('[data-project-view=compare]').click()
   control=page.locator('.aceternity-compare input')
   expect(control).to_have_value('52')
   control.focus();control.press('ArrowRight');expect(control).to_have_value('53')
   fit(page)
   if w in (1440,390):assert not (issues:=audit(page)),(slug,issues)
  address(page,'project-curved-timber.html')
  page.locator('.project-actions a').click()
  form=page.locator('#planner-form')
  expect(page.locator('#project-selection')).to_contain_text('واجهة خشبية منحنية')
  form.locator('[name=width]').fill('8')
  form.locator('[name=depth]').fill('4')
  expect(page.locator('#area')).to_contain_text('٣٢')
  for sid in ['custom','buy','rent','retail','fixture']:
   page.locator('[data-plan-service="'+sid+'"]').click()
   expect(form.locator('[name=service]')).to_have_value(sid)
  form.locator('[name=service]').select_option('rent')
  form.locator('[name=rentalStart]').fill('2027-02-05')
  form.locator('[name=rentalEnd]').fill('2027-02-04')
  form.locator('#use-plan').click()
  expect(page.locator('.nv-quote')).to_be_hidden()
  form.locator('[name=rentalEnd]').fill('2027-02-08')
  expect(page.locator('#duration')).to_contain_text('٤')
  form.locator('[name=addons]').first.check()
  form.locator('#use-plan').click()
  expect(page.locator('.q-reference')).to_contain_text('واجهة خشبية منحنية')
  page.locator('.q-next').click()
  expect(page.locator('#nq-rent_width')).to_have_value('8')
  expect(page.locator('#nq-rent_depth')).to_have_value('4')
  page.locator('#nq-rent_city').fill('الرياض')
  page.locator('.q-next').click()
  for k,v in [('company','Demo'),('contact','Team'),('email','test@example.com')]:
   page.locator('#nq-'+k).fill(v)
  page.locator('.q-next').click()
  page.locator('#nq-files').set_input_files({'name':'layout.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4 private test'})
  page.locator('.q-next').click()
  expect(page.locator('.q-review')).to_contain_text('layout.pdf')
  expect(page.locator('.q-review')).to_contain_text('مدة التأجير')
  expect(page.locator('.q-review')).to_contain_text('التركيب')
  with page.expect_download() as download:page.locator('.q-export').click()
  exported=Path(download.value.path()).read_text(encoding='utf-8-sig')
  assert 'واجهة خشبية منحنية' in exported and 'layout.pdf' in exported
  page.locator('.q-next').click();expect(page.locator('.q-success-text')).to_be_visible()
  if w in (1440,390):assert not (issues:=audit(page)),issues
  assert not failures and not writes and not missing,(failures,writes,missing)
  print(f'{w}x{h}: hero, portfolio, project comparison, planner, lease, quote/export PASS',flush=True)
  page.close()
 browser.close()


