import {bpm} from '@blueprint-modular/core'
import {renderToStaticMarkup} from 'react-dom/server'
import {performance} from 'node:perf_hooks'

const basis = {unit:'m',period:'day',source:'fixture',quality:'verified'}
const control = {reference:2,direction:'higher_is_better'}
const contexts = [control,{...control,reference:NaN},
  {...control,measures:{observed:basis,target:{...basis,unit:'s'}}}]
const data = [{x:1,y:3},{x:2,y:3}]
function cases(context){
  const now=Date.now()
  const common={context,value:3,label:'A'}
  return {
    metric:common,progress:{...common,max:5},progressRing:common,liveGauge:common,
    machineStatus:{...common,title:'A',state:'running'},statusBox:common,
    anomalyAlert:{context,expected:2,actual:3},labelValue:common,rating:common,
    sensorGrid:{sensors:[{...common,id:'1',status:'ok'}]},
    table:{columns:[{key:'a',label:'A',context}],data:[{a:3}]},
    comparison:{items:[{a:3},{a:3}],dimensions:['a'],contexts:{a:context}},
    sparkline:{context,values:[3,3]},
    liveChart:{context,data:[{timestamp:now-2000,value:3},{timestamp:now-1000,value:3}]},
    predictiveChart:{context,historical:data,predicted:[{x:3,y:3}]},
    lineChart:{context,data},barChart:{context,data},areaChart:{context,data},scatterChart:{context,data},
    heatmap:{context,data:[[3,3]],xLabels:['A','B'],yLabels:['C'],colorScale:{min:'#fff',max:'#000'}},
    treemap:{context,data:[{name:'A',value:3}]},
    waterfall:{context,data:[{label:'A',value:3,type:'start'}]},
    radarChart:{context,axes:['A','B','C'],values:[3,3,3],max:5}
  }
}
function check(name,props) {
  const input=Buffer.byteLength(JSON.stringify(props,(_,v)=>Number.isNaN(v)?'NaN':v))
  const start=performance.now()
  try {
    const html=renderToStaticMarkup(bpm[name](props))
    const ms=+(performance.now()-start).toFixed(3)
    const states=[...new Set(Array.from(html.matchAll(/data-judgment="([^"]+)"/g),m=>m[1]))]
    if(process.env.DUMP) console.error(name,html.slice(0,3500))
    return {states,unavailable:/Comparaison indisponible|Comparison unavailable/i.test(html),
      nonFinite:/NaN|Infinity/.test(html),dash:(html.match(/stroke-dasharray=/g)||[]).length,
      input,output:Buffer.byteLength(html),ms}
  } catch(e) {return {error:e.message,input}}
}
const records=contexts.map(context=>({
  numeric:Number.isFinite(context.reference)?3-context.reference>0?'favorable':'other':'abstain',
  rendered:Object.fromEntries(Object.entries(cases(context)).map(([k,p])=>[k,check(k,p)]))
}))
const extra=['progressRing','liveGauge'].flatMap(name=>[[],[null]].map(value=>({name,value,...check(name,{value,context:control})})))
extra.push({name:'sensorGrid',...check('sensorGrid',{sensors:[{label:'A',id:'1',value:'3 kg',status:'ok',context:control}]})})
console.log(JSON.stringify({records,extra},null,2))
