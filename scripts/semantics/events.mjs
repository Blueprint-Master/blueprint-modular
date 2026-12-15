/** Run from each isolated install. Output is a test harness with a simulated adapter. */
import {build} from "esbuild";
import {writeFileSync} from "node:fs";
const code=`
import React from "react";
import {createRoot} from "react-dom/client";
import {bpm} from "@blueprint-modular/core/portable";
const root=createRoot(document.querySelector("main"));
window.events=[];
const copy=text=>{
  events.push(text);
  if(window.mode==='missing')return;
  if(window.mode==='reject')return Promise.reject(Error("denied"));
  return Promise.resolve();
};
const onReview=value=>events.push(value);
window.render=(id)=>root.render(<>
  {bpm.copyField({value:id,label:"Code",copy})}
  {bpm.reviewCard({question:id,answer:"Réponse "+id,onReview})}
</>);
render("90");`;
const out=await build({stdin:{contents:code,loader:"jsx",resolveDir:process.cwd()},bundle:true,
  write:false,minify:true,legalComments:"inline",define:{"process.env.NODE_ENV":'"production"'}});
const html='<!doctype html><meta charset="utf-8"><title>Essai local</title><main></main><script>'+out.outputFiles[0].text.replaceAll("</script","<\\/script")+'</script>';
writeFileSync("events.html",html);
