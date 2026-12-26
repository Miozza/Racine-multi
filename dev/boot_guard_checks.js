#!/usr/bin/env node
/* Racine — garde de démarrage : jamais d'écran vide muet, jamais de perte (V5.4.25). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');let failed=0;
function assert(ok,msg){ if(!ok){failed++;console.error(' - '+msg);} }
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const src=(html.match(/<script>\n\/\/ ─── Garde de démarrage[\s\S]*?<\/script>/)||[''])[0].replace(/<\/?script>/g,'');
assert(src,'Le garde existe dans index.html.');
assert(html.indexOf('__racineBootErrors = []')<html.indexOf('<script src='),'Les erreurs sont captées avant le premier script.');
assert(!/localStorage\.(setItem|removeItem|clear)/.test(src),'Le garde n\'écrit et n\'efface rien dans localStorage.');
assert(/switchView\("training"\);\s*window\.__racineBootOk = true/.test(app),'app.js signale la fin du démarrage.');
assert(!/efface le cache/i.test(html),'Aucun conseil d\'effacer le cache.');

function run(opt){
  const store=Object.assign({},opt.store),sess=Object.assign({},opt.sess),els=[];let reloads=0,shared=null;
  const mem=o=>({getItem:k=>k in o?o[k]:null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];},key:i=>Object.keys(o)[i],get length(){return Object.keys(o).length;}});
  const el=t=>({tag:t,style:{},kids:[],setAttribute(){},appendChild(c){this.kids.push(c);},remove(){},click(){}});
  const ctx={JSON,Date,String,Array,Object,console,URL:{createObjectURL:()=>''},Blob:function(p){this.p=p;},File:function(p){this.p=p;},
    setTimeout:f=>f(),addEventListener(){},localStorage:mem(store),sessionStorage:mem(sess),location:{reload(){reloads++;}},
    navigator:{canShare:()=>true,share:o=>{shared=o.files[0].p[0];return {catch(){}};}},
    document:{readyState:'complete',createElement:el,body:{appendChild:e=>els.push(e)}}};
  ctx.window=ctx;if(opt.ok)ctx.__racineBootOk=true;ctx.__racineBootErrors=opt.errs||[];
  const before=JSON.stringify(store);vm.runInNewContext(src,ctx);
  const box=els.find(e=>e.id==='racineBootGuard');
  const exp=box&&box.kids.find(k=>/Exporter/.test(k.textContent));if(exp)exp.onclick();
  return {reloads,box,shared:shared&&JSON.parse(shared),same:before===JSON.stringify(store),text:box?box.kids.map(k=>k.textContent).join(' '):''};
}
const store={racineProfileRegistry:JSON.stringify({profiles:[{id:'a',name:'A'}],activeProfileId:'a'}),'racineState::a':JSON.stringify({history:[{},{}]}),
  'racineState::a::brain-memory-v1':'{"x":1}',racine_github_backup_v1:'"SECRET"',racineCoachAiKey:'"SECRET"'};
let r=run({ok:true,store});assert(!r.box&&!r.reloads,'Démarrage réussi : rien ne s\'affiche, rien ne recharge.');
r=run({ok:true,store,errs:['fichier non chargé : x.js']});assert(r.reloads===1,'Fichier manquant : échec, même si l\'app a démarré.');
r=run({store});assert(r.reloads===1&&!r.box,'Premier échec : un rechargement, sans message.');
r=run({store,sess:{racineBootRetry:'1'}});
assert(!r.reloads&&r.box,'Deuxième échec : message, pas de boucle.');
assert(/2 séances/.test(r.text)&&/Recharger/.test(r.text),'Le message rassure et propose de recharger.');
assert(r.same,'Aucune donnée touchée.');
assert(r.shared&&r.shared.profile.id==='a'&&r.shared.state.history.length===2&&r.shared.stateExtras['brain-memory-v1'].x===1,'Export de secours complet.');
assert(!/SECRET/.test(JSON.stringify(r.shared)),'Ni jeton ni clé dans l\'export.');
r=run({store:Object.assign({},store,{'racineState::a':'{cassé'}),sess:{racineBootRetry:'1'}});
assert(r.shared&&r.shared.rawState==='{cassé','État illisible : le texte brut est exporté.');
if(failed){console.error('ÉCHEC boot_guard_checks.js');process.exit(1);}
console.log('OK boot_guard_checks.js');
