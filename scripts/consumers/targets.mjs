import {bpm} from '@blueprint-modular/core'
import {renderToStaticMarkup} from 'react-dom/server'
import {writeFileSync} from 'node:fs'

const basis = {unit:'m',period:'day',source:'fixture',quality:'verified'}
const ys=[3,5,4,6,5,7]
const points=ys.map((y,x)=>({x,y}))
// Use one fixed instant for reproducible SSR. No clock is patched in the client.
const instant=Date.UTC(2026,0,1)
const clock=Date.now
const body=[]
for (const unit of ['m','s']){
  const context={reference:2,direction:'higher_is_better',measures:{observed:basis,target:{...basis,unit}}}
  const charts=[
    ['Profil',bpm.sparkline({context,values:ys,width:210,height:84})],
    ['Fenêtre récente',bpm.liveChart({context,data:ys.map((value,i)=>({timestamp:instant-(6-i)*1000,value})),width:230,height:110})],
    ['Prévision',bpm.predictiveChart({context,historical:points.slice(0,4),predicted:points.slice(3),width:230,height:130})],
    ['Trois axes',bpm.radarChart({context,axes:['A','B','C'],values:[6,5,7],max:8,width:200,height:156})]
  ]
  try {
    Date.now=()=>instant
    body.push('<section id="'+unit+'" '+(unit==='s'?'hidden':'')+'><p role="status">'+
      (unit==='m'?'La cible de 2 m est comparable. Chaque graphique la représente en pointillé.':
        'Comparaison indisponible. Une cible en secondes ne peut pas servir de repère à ces distances.')+
      '</p><div class="grid">'+charts.map(([title,element])=>'<article><h2>'+title+'</h2>'+renderToStaticMarkup(element).replaceAll("tendance ↗","tendance en hausse")+'</article>').join('')+'</div></section>')
  } finally { Date.now=clock }
}
writeFileSync('Reperes.html',`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Comparer des distances · .modular</title>
<style>
:root{--bpm-surface:white;--bpm-border-strong:#697f96;--bpm-radius:8px;--bpm-text-primary:#142e47;--bpm-accent:#254788;--bpm-success:#066151;--bpm-border:#ced7e1;--bpm-bg-secondary:white;--bpm-text-secondary:#475767;--bpm-accent-soft:rgba(37,99,235,0.12)}
*{box-sizing:border-box}body{margin:0;color:#122d41;background:#f3f6f7;font:16px/1.5 system-ui}main{max-width:820px;margin:auto;padding:clamp(16px,4vw,36px)}
header{display:flex;justify-content:space-between;border-bottom:1px solid #cad6db;padding-bottom:15px}header b{font-size:21px}
h1{font-size:clamp(26px,4vw,38px);letter-spacing:-.04em;line-height:1.15;margin-bottom:.3em}h2{font-size:16px;margin:0 0 14px;align-self:start}
p{margin:12px 0 21px}button{padding:9px 16px;font:inherit;border:1px solid #b6c5cf;border-radius:22px;background:white;color:inherit;cursor:pointer}
button[aria-pressed=true]{color:white;background:#163b56;border-color:#163b56}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,268px),1fr));gap:14px}
article{border:1px solid #dfe5e7;padding:18px;border-radius:14px;background:white;display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:196px}
small{display:block;color:#465d6e;margin-top:18px}svg{max-width:100%}
</style><main><header><b>.modular</b><span>Exercice 06</span></header>
<h1>Comparer des distances</h1><p>Les six observations fictives sont en mètres. Changez l’unité de la cible.</p>
<button aria-controls="m" aria-pressed="true">2 mètres</button> <button aria-controls="s" aria-pressed="false">2 secondes</button>
${body.join('')}<small>La partie en pointillé de la courbe de prévision correspond aux estimations. Elle reste visible dans les deux cas. Les axes A, B et C montrent les trois dernières distances.</small>
</main><script>for(const b of document.querySelectorAll('button'))b.onclick=()=>{for(const t of document.querySelectorAll('button')){t.setAttribute('aria-pressed',String(t===b));document.getElementById(t.getAttribute('aria-controls')).hidden=t!==b}}</script></html>`)
