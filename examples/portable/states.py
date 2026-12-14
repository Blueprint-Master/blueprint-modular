"""Supplement first render checks with the three states hidden at rest."""
from pathlib import Path
import json,os,subprocess
from playwright.sync_api import sync_playwright
d=Path('audit')
if not d.exists():subprocess.run(['node','audit.mjs'],check=True)
states="""
Object.assign(FIXTURES,{
  tour:{isActive:true,steps:[{target:'h1',title:'Préparer',content:'Étape 1'},{target:'h1',title:'Créer',content:'Étape 2'}],onClose:()=>window.closedTest=true},
  commandPalette:{isOpen:true,commands:[{id:'one',label:'Ouvrir',action:()=>window.picked='open'},{id:'two',label:'Fermer',action:()=>window.picked='close'}],onClose:()=>window.closedTest=true},
  offlineIndicator:{}
})
"""
base=Path('audit.jsx').read_text()
import tempfile
with tempfile.NamedTemporaryFile(dir='.',suffix='.jsx',delete=False) as generated:
 tmp=Path(generated.name)
tmp.write_text(base+states)
js=Path('audit.mjs').read_text().replace('audit.jsx',tmp.name).replace('audit/render.js','audit/states.js')
try:
 subprocess.run(['node','--input-type=module','-e',js],check=True)
finally:
 tmp.unlink()
(d/'states.html').write_text((d/'index.html').read_text().replace('render.js','states.js'))
result={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--headless='+os.getenv('HEADLESS_MODE','new'),'--disable-gpu','--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(4000)
 p.route("http://**/*",lambda r:r.abort())
 p.route("https://**/*",lambda r:r.abort())
 for w,t in [(360,'light'),(1280,'light'),(360,'dark'),(1280,'dark')]:
  p.set_viewport_size(dict(width=w,height=820))
  for key in ['commandPalette','offlineIndicator','tour']:
   p.goto((d/'states.html').resolve().as_uri())
   p.locator("main").evaluate("(el,t)=>el.dataset.theme=t",t)
   p.evaluate('k=>window.mount(k)',key)
   p.wait_for_timeout(170)
   if key=='offlineIndicator':
    p.evaluate("window.dispatchEvent(new Event('offline'))")
    p.get_by_text('Hors ligne',exact=False).first.wait_for()
   if key=='tour':
    p.locator('#host button').last.click()
    assert p.locator('#host').inner_text().find('Étape 2')>=0
   if key=='commandPalette':
    box=p.get_by_role('combobox')
    assert p.get_by_role('listbox',name='Palette de commandes').count()==1
    assert box.get_attribute("aria-controls")==p.get_by_role("listbox").get_attribute("id")
    box.press('ArrowDown')
    assert box.get_attribute('aria-activedescendant')==p.get_by_role('option').last.get_attribute('id')
    box.fill('ZZZZ')
    assert box.get_attribute('aria-expanded')=='false'
    assert p.get_by_role("status").inner_text()=='Aucune commande'
    box.fill('Fermer')
    assert p.locator('[role=option]').count()==1
   info=p.evaluate("""async()=>{const r=await axe.run(document.querySelector('#host'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']});return {issues:r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),manual:r.incomplete.map(x=>x.id),overflow:document.documentElement.scrollWidth-innerWidth}}""")
   if key=='commandPalette':
    box.press('Enter')
    assert p.evaluate("window.picked==='close'")
   elif key=='offlineIndicator':
    p.evaluate("window.dispatchEvent(new Event('online'))")
    p.locator('#host span').first.wait_for(state='detached')
   else:
    p.locator('#host button').first.click()
    assert p.evaluate('window.closedTest')
   result.setdefault(key,{})[str(w)+'-'+t]=info
   print(w,t,key,info)
 b.close()
Path('evidence/active.json').write_text(json.dumps(result,indent=2))

if any(t['issues'] or t['overflow'] for cases in result.values() for t in cases.values()):
    raise SystemExit('Active control review required')
