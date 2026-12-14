"""Minimal renders on two widths. Findings require review and are not certifications."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright
out=Path('evidence')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--headless='+os.getenv('HEADLESS_MODE','new'),'--disable-gpu','--no-sandbox'])
    results={}
    for width,theme in [(360,"light"),(1280,"light"),(360,"dark"),(1280,"dark")]:
        pg=browser.new_page()
        pg.route('http://**/*',lambda route:route.abort())
        pg.route('https://**/*',lambda route:route.abort())
        errors=[]
        pg.on("pageerror",lambda e: errors.append(str(e)[:140]))
        pg.goto(Path("audit/index.html").resolve().as_uri())
        keys=pg.evaluate("window.keys")
        assert len(keys)==188
        pg.locator("main").evaluate("(e,t)=>e.dataset.theme=t",theme)
        pg.set_viewport_size(dict(width=width,height=820))
        for key in keys:
            errors.clear()
            try:
                pg.evaluate("key=>window.mount(key)",key)
                pg.evaluate("document.fonts.ready")
                report=pg.evaluate("""async()=> {
                  await new Promise(resolve=>requestAnimationFrame(resolve));
                  const root=document.querySelector('#host')
                  const res=await axe.run(root,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']})
                  return {nodes:root.querySelectorAll('*').length, overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
                      issues:res.violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target)]), manual:res.incomplete.map(v=>v.id)}
                }""")
            except Exception as e:
                report={"issues":[]}
                errors.append(str(e)[:150])
            report['errors']=list(errors)
            results.setdefault(key,{})[str(width)+"-"+theme]=report
            if errors or report['issues'] or report.get('overflow'):
                print(width,theme,key,str(report)[:180])
        pg.close()
        (out/'audit.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
        print("Finished",width,theme,len(results))
    browser.close()
findings=[(k,w) for k,states in results.items() for w,r in states.items()
          if r['issues'] or r['errors'] or r.get('overflow')]
if findings:
    raise SystemExit(f'Unresolved examples: {findings}')
