from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from PIL import Image
from io import BytesIO
p=Path('projects/pro-stand-studio/index.html').resolve()
out=Image.new('RGB',(1120,760),'#252b27')
with sync_playwright() as run:
 b=run.chromium.launch(channel='msedge')
 for w,h in [(1440,900),(1024,800),(820,900),(390,844),(320,640)]:
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
  errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(p.as_uri()+'?project=curved-timber#planner')
  form=pg.locator('#planner-form')
  fields=form.locator('input:visible:not([type=checkbox]),select:visible')
  expect(pg.locator('#project-selection')).to_contain_text('واجهة خشبية منحنية')
  expect(form.locator('[name=designStatus]')).to_have_value('عندي مرجع بصري')
  pos=pg.locator('.workbench').evaluate('e=>{const form=e.querySelector("form").getBoundingClientRect();const plan=e.querySelector(".dimensions-view").getBoundingClientRect();return [form.top,plan.top,plan.bottom,getComputedStyle(e.firstElementChild).position]}')
  assert pos[3]=='absolute',pos
  assert (abs(pos[0]-pos[1])<1 if w>960 else abs(pos[0]-pos[2])<1),pos
  assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), w
  form.locator('[name=width]').fill('8')
  form.locator('[name=depth]').fill('4')
  expect(pg.locator('#area')).to_contain_text('٣٢')
  form.locator('[name=service]').select_option('rent')
  start=form.locator('[name=rentalStart]')
  finish=form.locator('[name=rentalEnd]')
  start.fill('2027-02-05');finish.fill('2027-02-03')
  form.locator('#use-plan').click()
  expect(pg.locator('.nv-quote')).to_be_hidden()
  form.locator('[name=service]').select_option('buy')
  expect(finish).to_be_disabled()
  form.locator('#use-plan').click()
  expect(pg.locator('.nv-quote')).to_be_visible()
  pg.keyboard.press('Escape')
  form.locator('[name=service]').select_option('rent')
  expect(start).to_have_value('2027-02-05')
  finish.fill('2027-02-08')
  expect(pg.locator('#duration')).to_contain_text('٤')
  assert fields.evaluate_all('(els)=>els.every(e=>{const b=e.getBoundingClientRect(),f=e.closest("form").getBoundingClientRect();return b.height>=44&&b.left>=f.left&&b.right<=f.right})'),w
  if w in (1440,390):
   shot=Image.open(BytesIO(pg.locator('.workbench').screenshot()))
   shot.thumbnail((750,710) if w==1440 else (350,755));out.paste(shot,(0,0) if w==1440 else (765,0))
  form.locator('#use-plan').click()
  expect(pg.locator('.q-reference')).to_contain_text('واجهة خشبية منحنية')
  pg.locator('.q-next').click()
  expect(pg.locator('#nq-rent_width')).to_have_value('8')
  expect(pg.locator('#nq-rent_depth')).to_have_value('4')
  expect(pg.locator('#nq-rent_rentalEnd')).to_have_value('2027-02-08')
  assert not errors,errors
  print(w,h,'PASS',flush=True)
  pg.close()
 report=Path('.local/planner-after.jpg')
 report.parent.mkdir(exist_ok=True)
 out.save(report,quality=90)

