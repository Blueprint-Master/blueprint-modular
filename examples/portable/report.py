"""Publish an offline register using only the tested consumer and measured evidence."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
from html import escape as esc
import json
def read(p):return Path(p).read_text()
def base(b):return b64encode(b).decode()
def hash_script(s):return "'sha256-"+base(sha256(s.encode()).digest())+"'"
def script(s):return '<script>'+s+'</script>'
data=json.loads(read('evidence/audit.json'))
active=json.loads(read('evidence/active.json'))
meta=json.loads(read('node_modules/@blueprint-modular/core/dist/catalogue.json'))['components']
bench=set('searchField segmentedControl tagEditor quantityStepper copyField passwordField errorSummary undoNotice syncStatus conflictResolver creationMenu fontSpecimen reviewCard swatchPicker checklist worldClock'.split())
assert {v['name'][4:] for v in meta}==set(data) and len(data)==188
rows=[]
for item in sorted(meta,key=lambda v:v['name'].lower()):
    name=item['name']
    key=name[4:]
    trials=data[key]
    assert set(trials)=={'360-dark','360-light','1280-dark','1280-light'}
    tests=list(trials.values())
    risk=any(t['issues'] or t['errors'] or t.get('overflow') for t in tests)
    empty=not any(t.get('nodes') for t in tests)
    if empty:
        assert set(active[key])==set(trials)
        tests.extend(active[key].values())
        risk=risk or any(t['issues'] or t['overflow'] for t in active[key].values())
    topics=sorted({r for t in tests for r in t.get('manual',[])})
    status='Alerte à traiter' if risk else 'État actif testé' if empty else 'Vérification manuelle' if topics else 'Aucune alerte détectée'
    desc=esc(item['description'])
    group=esc(item['category'])
    rows.append(f"""<details data-bench="{int(key in bench)}" data-review="{int(risk or bool(topics))}" data-group="{group}"><summary><b>{esc(name)}</b> <span>{group}</span><small>{status}</small></summary>
    <p>{desc}</p><p>{'Présent dans le banc interactif.' if key in bench else 'Exemple minimal dans le banc de tests.'} {'Le composant est masqué au repos. Son état actif a été testé séparément en clair et sombre, sur les deux largeurs.' if empty else ''} {'Points à vérifier avec une personne · '+esc(', '.join(topics)) if topics else ''}</p>
    <b>Paramètres</b><pre>{esc(str(item.get('props') or 'Voir la déclaration TypeScript'))}</pre>
    <b>Exemple</b><pre>{esc(str(item.get('example') or 'Voir les tests'))}</pre></details>""")
js=read('site/screen.js')
assert '</script' not in js.lower()
ui="""
const one=q=>document.querySelector(q),dlg=one('#catalogue'),filterInput=one('#find');
one('#open').onclick=()=>{dlg.showModal();filterInput.focus()};
one('#close').onclick=()=>dlg.close();
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
function update(){
 let count=0;
 for(const d of dlg.querySelectorAll('details')){
 const show=norm(d.querySelector('summary').innerText+' '+d.querySelector('p').textContent).includes(norm(filterInput.value.trim())) &&
 (!one('#group').value||one('#group').value===d.dataset.group)&&
 (!one('#scope').value||d.dataset[one('#scope').value]==='1');
 d.hidden=!show;if(show)count++;
 }
 one('#total').textContent=count+' / 188';
}
for(const field of dlg.querySelectorAll('input,select'))field.oninput=update;
"""
css=read('site/screen.css').replace('./dm.woff2','data:font/woff2;base64,'+base(Path('site/dm.woff2').read_bytes()))
css+="""
#open,#catalogue{font-family:"DM Sans",sans-serif;font-size:1rem}
#open{width:100%;display:block;background:#143755;color:#fff;text-align:center;border:none;border-radius:0;font-weight:600;min-height:50px}
#catalogue{background:#fff;color:#10243b;width:min(94vw,980px);max-height:92dvh;border:0;border-radius:16px;padding:0 22px 18px;overflow:auto}
#catalogue::backdrop{background:#081c30a8}
#catalogue header{padding:12px 0;background:#fff;gap:6px;position:sticky;top:0;z-index:2;border-bottom:1px solid #c8d6dd}
#catalogue header h2{margin:0}#catalogue button,#catalogue input,#catalogue select{border:1px solid #708090;color:#143755;background:#fff;border-radius:9px;padding:.65rem;min-height:44px;font:inherit;max-width:100%}
#catalogue p{max-width:74ch;margin:16px 0;line-height:1.55}
#catalogue details{padding:14px 0;border-top:1px solid #c8d6dd;overflow-wrap:anywhere}
#catalogue pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f4f7fa;border-radius:9px;padding:14px;font-size:.88rem}
#catalogue summary{cursor:pointer;line-height:1.65}#catalogue summary span,#catalogue small{padding-left:12px;color:#425870}
#catalogue summary small{float:right}#catalogue details[open] summary{color:#085d83}
#catalogue nav{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:16px}
#catalogue input{flex:1;min-width:min(100%,170px)}
@media(max-width:720px){#catalogue summary small,#catalogue summary span{display:block;float:none;padding:0}#catalogue{padding-inline:14px}}
"""
options=''.join('<option>'+esc(x)+'</option>' for x in sorted(set(v['category'] for v in meta)))
policy="default-src 'none'; script-src "+hash_script(js)+" "+hash_script(ui)+"; style-src 'unsafe-inline'; font-src data:; img-src data:"
page=f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{policy}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>.modular · Catalogue et essais</title><style>{css}</style></head>
<body><button id="open" aria-haspopup="dialog">Explorer les 188 composants</button>
<dialog id="catalogue" aria-labelledby="titre"><header><h2 id="titre">Catalogue .modular</h2><button id="close">Fermer</button></header>
<p>Core 0.4.2 · Résultats sur des exemples minimaux, à 360 et 1 280 pixels, en clair et en sombre. Le contrôle automatique porte sur les erreurs de rendu, le débordement horizontal et une sélection de règles d’accessibilité. Il ne valide ni tous les états ni tous les appareils.</p>
<nav aria-label="Filtres"><input id="find" type="search" aria-label="Recherche" placeholder="Nom ou description"><select id="group" aria-label="Catégorie"><option value="">Toutes les catégories</option>{options}</select>
<select id="scope" aria-label="Sélection"><option value="">Tout le registre</option><option value="bench">Les seize composants portables</option><option value="review">Points à vérifier</option></select><output id="total">188 / 188</output></nav>
{''.join(rows)}</dialog><div id="app"></div>{script(js)}{script(ui)}
<details style="padding:18px;font:1rem sans-serif"><summary>Crédits et licences</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">{esc(read('site/NOTICE.txt'))}</pre></details></body></html>"""
Path('Modular-0.4.2.html').write_text(page)
