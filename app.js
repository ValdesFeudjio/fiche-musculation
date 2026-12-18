const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY='pm-v2',DAYMS=864e5,calm=matchMedia('(prefers-reduced-motion:reduce)');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return Number.isFinite(x)&&x>=0?Math.min(x,9999):0};
const fr=(v,d=1)=>v.toLocaleString('fr-FR',{maximumFractionDigits:d});
// programme enrichi
const DAYS=P.map(([id,name,sub,cls,ex])=>({id,name,sub,cls,label:name+', '+sub.toLowerCase().replace(/ ([abc])$/,x=>x.toUpperCase()),ex:ex.map((e,i)=>{
 const[lo,hi=lo]=e[3].match(/\d+/g).map(Number),two=e[4].startsWith('2 x'),bw=e[0]=='dips'||e[0]=='abs';
 return{key:e[0],name:e[1],n:e[2],reps:e[3],load:e[4],rest:e[5],sec:e[6],lo,hi,two,bw,raw:e[0]=='dips'?0:num(e[4].replace('2 x ','')),get kg0(){return this.raw?Math.max(this.d.i,Math.round(this.raw*S0.lv/this.d.i)*this.d.i):0},d:D[e[0]],slot:id+'-'+i}})}));
const day=id=>DAYS.find(d=>d.id==id),EX={};DAYS.forEach(d=>d.ex.forEach(e=>EX[e.key]??=e));
// données : nettoyées à la lecture comme à l'import
function clean(o){o=o&&typeof o=='object'?o:{};const arr=a=>Array.isArray(a)?a:[],st=a=>arr(a).slice(0,20).map(s=>[num(s?.[0]),Math.round(num(s?.[1]))]);
 const hist=arr(o.hist).filter(h=>h&&day(h.day)&&+h.t>0).map(h=>({day:h.day,t:+h.t,dur:Math.max(0,+h.dur||0),ex:day(h.day).ex.map((_,i)=>st(h.ex?.[i]))}));
 let cur=null;if(o.cur&&day(o.cur.day)&&+o.cur.t)cur={day:o.cur.day,t:+o.cur.t,i:0,sets:day(o.cur.day).ex.map((e,i)=>arr(o.cur.sets?.[i]).slice(0,20).map(s=>({k:num(s?.k),r:Math.round(num(s?.r)),ok:!!s?.ok}))),rest:o.cur.rest&&+o.cur.rest.end?{end:+o.cur.rest.end,total:+o.cur.rest.total||60,e:+o.cur.rest.e||0}:null};
 return{hist:hist.sort((a,b)=>a.t-b.t),cur,body:arr(o.body).filter(b=>+b?.[0]&&num(b?.[1])).map(b=>[+b[0],num(b[1])]).sort((a,b)=>a[0]-b[0]),sound:o.sound!==false,lv:[.6,1,1.3].includes(o.lv)?o.lv:1,goals:arr(o.goals).filter(g=>/^\d{4}-\d\d-\d\d$/.test(g?.[0])&&g[1]>=1&&g[1]<=31&&(g[2]=='w'||g[2]=='m')).map(g=>[g[0],Math.round(g[1]),g[2]]),extra:[...new Map(arr(o.extra).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x?.[0])&&day(x[1])).map(x=>[x[0],x[1]]))]}}
let S0=clean(get(KEY,{})),warned;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S0))}catch{if(!warned){warned=1;toast("Enregistrement impossible : stockage plein ou navigation privée")}}};
const old=get('fiche-kg',{}); // charges notées dans la première version
// calculs
const monday=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()};
const iso=t=>new Date(t).toLocaleDateString('fr-CA'),noon=d=>{const[y,m,j]=d.split('-').map(Number);return new Date(y,m-1,j,12).getTime()};
// objectif et décompte
const goalAt=t=>S0.goals.findLast(g=>g[0]<=iso(t))||S0.goals[0],goal=()=>S0.goals.at(-1);
const span=(t,per)=>{if(per=='w'){const a=monday(t),b=new Date(a);b.setDate(b.getDate()+7);return[a,b.getTime()]}const d=new Date(t);return[new Date(d.getFullYear(),d.getMonth(),1).getTime(),new Date(d.getFullYear(),d.getMonth()+1,1).getTime()]};
const all=()=>{const H=new Set(S0.hist.map(h=>iso(h.t)));return[...S0.hist.map(h=>[h.t,h.day]),...S0.extra.filter(x=>!H.has(x[0])).map(x=>[noon(x[0]),x[1]])].sort((a,b)=>a[0]-b[0])};
// période de lancement : l'objectif est ramené aux jours qui restent
function launch(t,n,per){const[a,b]=span(t,per),g=S0.goals[0],s=new Date(noon(g[0])).setHours(0,0,0,0);return s>a&&s<b&&!all().some(x=>x[0]<s)?Math.max(1,Math.ceil(n*(b-s)/(b-a))):n}
function quota(t=Date.now()){const[,full,per]=goal(),[a,b]=span(t,per),done=all().filter(x=>x[0]>=a&&x[0]<b),n=launch(t,full,per);return{n,full,per,done,fresh:t-a<DAYMS,left:Math.max(0,n-done.length),days:Math.max(1,Math.round((b-new Date(t).setHours(0,0,0,0))/DAYMS)),when:per=='w'?'cette semaine':'ce mois-ci'}}
const planIds=(g=goal())=>PLANS[Math.min(5,Math.max(2,g[2]=='w'?g[1]:Math.round(g[1]/4)))];
// la séance suivante reprend toujours là où on s'est arrêté : rien n'est « raté »
function next(skip=0){const P=planIds(),l=all().findLast(x=>P.includes(x[1])),i=l?P.indexOf(l[1])+1:0;return P[(i+skip)%P.length]}
function streak(){const[,n,per]=goal(),A=all(),ok=t=>{const[a,b]=span(t,per),g=goalAt(b-1);return A.filter(x=>x[0]>=a&&x[0]<b).length>=launch(t,g[2]==per?g[1]:n,per)};let c=ok(Date.now())?1:0,t=span(Date.now(),per)[0]-1;while(ok(t)){c++;t=span(t,per)[0]-1}return c}
const plur=(n,a,b=a+'s')=>`${n} ${n>1?b:a}`;
// jour -> séance : celles faites dans l'app, plus celles ajoutées à la main
const trained=()=>new Map([...S0.extra,...S0.hist.map(h=>[iso(h.t),h.day])]);
const score=(e,[k,r])=>e.bw?k*100+r:k*(1+r/30);
const vol=h=>h.ex.reduce((a,s,i)=>a+s.reduce((x,[k,r])=>x+k*r*(day(h.day).ex[i].two?2:1),0),0);
const runs=key=>S0.hist.flatMap(h=>{const s=h.ex.flatMap((x,i)=>day(h.day).ex[i].key==key?x:[]);return s.length?[{t:h.t,s}]:[]});
const top1=(e,s)=>s.reduce((a,b)=>!a||score(e,b)>score(e,a)?b:a,null),bestOf=e=>top1(e,runs(e.key).flatMap(r=>r.s));
const unit=e=>e.two?'kg par haltère':'kg',fset=(e,[k,r])=>e.bw&&!k?`${r} rép.`:`${fr(k,2)} kg × ${r}`;
const mins=d=>Math.round(d.ex.reduce((a,e)=>a+e.n*(e.sec+45)+60,0)/300)*5;
const list=(e,l)=>l.length>1&&l.every(s=>s+''==l[0]+'')?`${fset(e,l[0])}, ${l.length} fois`:l.map(s=>fset(e,s)).join(', ');
const lastSlot=(d,i)=>S0.hist.findLast(h=>h.day==d.id&&h.ex[i].length)?.ex[i];
function plan(d,i){const e=d.ex[i],l=lastSlot(d,i);
 if(!l){const v=old[e.slot+'-kg'],o=v!=null&&v!==''?num(v):null;return{k:()=>o??e.kg0,r:()=>e.lo,msg:o!=null?`Ta charge notée : <b>${fr(o,2)} kg</b>`:e.bw?'Commence au poids du corps.':`Départ conseillé : <b>${fr(e.kg0,2)} ${unit(e)}</b>. Trop lourd ou trop léger ? Ajuste avec − et +.`}}
 const up=l.length>=e.n&&l.every(s=>s[1]>=e.hi),at=j=>l[Math.min(j,l.length-1)],txt=list(e,l);
 return up?{k:j=>at(j)[0]+e.d.i,r:()=>e.lo,msg:`Haut de la fourchette atteint : <b>+${fr(e.d.i)} kg</b> aujourd'hui. Dernière fois : ${txt}`}:{k:j=>at(j)[0],r:j=>at(j)[1]||e.lo,msg:`Dernière fois : ${txt}. <b>Vise une répétition de plus.</b>`}}
// schémas animés
const svgf=(key,t)=>`<svg class="f" viewBox="0 -20 160 168" aria-hidden="true">${scene(key,t)}</svg>`;
let anim=null;const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
function play(el,key,opt={}){anim={el,key,t0:performance.now(),n:0,cue:'',...opt};if(calm.matches){el.innerHTML=svgf(key,1);anim=null}else el.innerHTML=svgf(key,0)}
function frame(now){requestAnimationFrame(frame);if(!anim||!anim.el.isConnected||anim.stop)return;
 const d=D[anim.key],low=/^Desc/.test(d.v[0]),A=low?1700:950,Z=low?950:1700,H=300,C=A+Z+2*H,x=now-anim.t0,c=x%C,n=Math.floor(x/C);
 if(anim.next&&n>=2){const k=anim.next();anim.key=k;anim.t0=now;return}
 const t=c<A?ease(c/A):c<A+H?1:c<A+H+Z?1-ease((c-A-H)/Z):0;
 anim.el.firstChild.innerHTML=scene(anim.key,t);
 const q=d.v[c<A+H?0:1];if(anim.cueEl&&q!=anim.cue)anim.cueEl.textContent=anim.cue=q}
requestAnimationFrame(frame);
// petits utilitaires d'écran
const I={back:'<path d="M5 9l7 7 7-7"/>',ok:'<path d="M5 13l4.5 4.5L19 7"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',home:'<path d="M3 12h18M6 6v12M18 6v12"/>',glow:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/>',list:'<path d="M4 6h16M4 12h16M4 18h10"/>',up:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'},ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}
const date=(t,o={weekday:'short',day:'numeric',month:'short'})=>new Date(t).toLocaleDateString('fr-FR',o);
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const dlg=$('#dlg');function sheet(h,cls=''){dlg.className=cls;dlg.innerHTML=`<div>${h}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target==dlg)dlg.close()};dlg.onclose=()=>{anim=null;if(S0.cur&&!$('#player').hidden)playSlide();else if(tab=='home'&&$('#sum').hidden)heroFig()};
const bar=(done,n,fresh)=>{const N=Math.max(n,done.length),c=(N-1)/2,up=planIds(),k=planIds().indexOf(next());return`<div class="bar ${N>7?'many':''}" role="img" aria-label="${plur(done.length,'séance faite','séances faites')} sur ${n}">${Array.from({length:N},(_,i)=>{const x=done[i],d=day(x?x[1]:up[(k+i-done.length)%up.length]);return`<i class="pl ${d.cls} ${x?'done':''} ${fresh&&i==done.length-1?'new':''}" style="--h:${Math.round(108-Math.abs(i-c)/(c||1)*40)}px"></i>`}).join('')}</div>`};
// écrans
let tab='home',pick=null;
// progression d'un exercice : première séance, meilleure récente, gain lisible
function gain(key){const e=EX[key],R=runs(key);if(R.length<2)return null;const a=top1(e,R[0].s),z=top1(e,R.slice(-2).flatMap(x=>x.s)),dk=z[0]-a[0],dr=z[1]-a[1];
 const pct=e.bw?(dk||!a[1]?null:z[1]/a[1]-1):score(e,a)?score(e,z)/score(e,a)-1:null;return{e,a,z,pct,txt:dk?`${dk>0?'+':'−'}${fr(Math.abs(dk),2)} kg`:dr?`${dr>0?'+':'−'}${Math.abs(dr)} rép.`:'stable'}}
const gains=()=>Object.keys(EX).map(gain).filter(g=>g&&g.pct!=null).sort((a,b)=>b.pct-a.pct);
const force=()=>{const g=gains();return g.length?Math.round(g.reduce((a,x)=>a+x.pct,0)/g.length*100):null};
const pc=v=>`${v>0?'+':v<0?'−':''}${Math.abs(v)} %`;
function exRows(d){return`<ul class="rows ${d.cls}">${d.ex.map(e=>`<li><button data-a="info" data-k="${e.slot}"><span class="th">${svgf(e.key,1)}</span><span><h3>${e.name}</h3><span class="soft">${e.d.m}</span></span><span class="r num">${e.n} × ${e.reps}</span></button></li>`).join('')}</ul>`}
function heroFig(){const el=$('.post .stage');if(!el)return;const d=day(pick);let i=0;const cap=()=>$('.post .cap').textContent=d.ex[i].name;cap();play(el,d.ex[0].key,{next:()=>{i=(i+1)%d.ex.length;cap();return d.ex[i].key}})}
function render(){
 if(!S0.goals.length)return onboard();
 $('#onb').hidden=true;$('#onb').innerHTML='';$('#tabs').hidden=false;
 $('#tabs').innerHTML=[['home',"S'entraîner",'home'],['stats','Ma progression','up']].map(([k,n,i])=>`<button data-a="tab" data-t="${k}" ${tab==k?'aria-current="page"':''}>${ico(i)}${n}</button>`).join('');
 const c=S0.cur,r=$('#resume');r.hidden=!c;if(c){r.className=day(c.day).cls;r.innerHTML=`Reprendre ma séance<span class="num" id="rt"></span>`;tick()}
 anim=null;const v=$('#view');if(tab=='stats'){stats(v);toEnd();return}
 const q=quota(),id=pick=c?c.day:pick||next(),d=day(id),now=iso(Date.now()),did=all().some(x=>iso(x[0])==now),st=streak(),f=force(),g=gains()[0];
 v.innerHTML=`<div class="head"><div><p class="lead">${q.left?'Il te reste':q.per=='w'?'Semaine bouclée':'Mois bouclé'}</p><h1 class="left num ${q.left>9?'lg':''}">${q.left?plur(q.left,'séance'):'Bravo'}</h1></div><button class="ic" data-a="set" aria-label="Réglages">${ico('gear')}</button></div>
 <p class="lead2">${!q.left?'Repose-toi, ou fais une séance bonus.':q.n<q.full&&!q.done.length?`${q.per=='w'?'Semaine':'Mois'} de lancement : ${q.n} pour commencer, puis ${q.full} ${q.per=='w'?'dès lundi':'le mois prochain'}.`:q.left==1?`Encore une et ${q.per=='w'?'ta semaine':'ton mois'} est ${q.per=='w'?'bouclée':'bouclé'}.`:q.left>q.days?`Encore ${plur(q.days,'jour')}. Fais la prochaine, une à la fois.`:q.fresh?`${q.per=='w'?'Nouvelle semaine':'Nouveau mois'}, tout est possible.`:`${plur(q.days,'jour')} pour les faire.`}${st>1?` <b>${q.per=='w'?plur(st,'semaine'):st+' mois'} d'affilée.</b>`:''}</p>
 ${bar(q.done,q.n)}
 <section class="post ${d.cls}"><p class="sub">${did?'Déjà entraîné aujourd’hui. La suite :':q.left?'Ta prochaine séance':'En bonus'}</p><h1>${d.name}</h1><p class="sub num">${d.sub}, ${mins(d)} min environ</p><div class="stage"></div><p class="cap"></p>
 <button class="big" data-a="start" data-d="${d.id}">${c?'Reprendre':'Commencer'}</button><div class="lnk"><button data-a="exos" data-d="${d.id}">Voir les exercices</button>${c?'':'<button data-a="swap">Changer de séance</button>'}</div></section>
 <button class="win" data-a="tab" data-t="stats">${f==null?`<span><b>Ta progression s'affichera ici</b><span class="soft">${S0.hist.length?'Refais une même séance pour voir ce que tu as gagné.':'Ta première séance donne ton point de départ.'}</span></span>`:`<strong class="num">${pc(f)}</strong><span><b>de force depuis le début</b>${g.pct>0?`<span class="soft num">${g.e.name} : ${g.txt}</span>`:''}</span>`}</button>`;heroFig()}
// premier lancement et changement d'objectif
let ob;function onboard(step=1){ob??={n:goal()?.[1]??4,per:goal()?.[2]??'w'};const o=$('#onb');o.hidden=false;$('#tabs').hidden=true;$('#resume').hidden=true;$('#view').innerHTML='';anim=null;
 const N=ob.per=='w'?[2,3,4,5]:[8,12,16,20];
 o.innerHTML=step==1?`<div><h1>Combien de séances vises-tu ?</h1><p class="soft">Choisis un rythme que tu peux tenir. Tu pourras le changer quand tu veux.</p><div class="tog"><button data-a="ob" data-per="w" aria-pressed="${ob.per=='w'}">Par semaine</button><button data-a="ob" data-per="m" aria-pressed="${ob.per=='m'}">Par mois</button></div><div class="nums num">${N.map(n=>`<button data-a="ob" data-n="${n}" aria-pressed="${ob.n==n}">${n}</button>`).join('')}</div>
 <div class="bar ${ob.n>7?'many':''}" aria-hidden="true">${Array.from({length:ob.n},(_,i)=>{const c=(ob.n-1)/2,P=planIds(['',ob.n,ob.per]);return`<i class="pl ${day(P[i%P.length]).cls}" style="--h:${Math.round(108-Math.abs(i-c)/(c||1)*40)}px"></i>`}).join('')}</div><p class="say">Chaque séance charge un disque. Il n'y a qu'à compter ce qu'il reste.</p><button class="big" data-a="ob-ok">${S0.hist.length||goal()?'Valider':'Continuer'}</button></div>`
 :`<div><h1>Où en es-tu ?</h1><p class="soft">On règle tes premières charges. Elles s'ajustent ensuite toutes seules.</p><div class="lv">${[[.6,'Je débute','Ou je reprends après une pause'],[1,'Quelques mois','Je connais les mouvements de base'],[1.3,'Plus d’un an','Je m’entraîne régulièrement']].map(([v,a,b])=>`<button data-a="ob-lv" data-v="${v}"><h2>${a}</h2><span class="soft">${b}</span></button>`).join('')}</div><button class="soft bk" data-a="ob-back">Retour</button></div>`}
function setGoal(){const t=iso(Date.now());S0.goals=S0.goals.filter(g=>g[0]!=t);S0.goals.push([t,ob.n,ob.per]);ob=null;pick=null;save();render();scrollTo(0,0)}
// graphiques
function line(p,u,id){if(!p.length)return'';const W=340,H=150,a=Math.min(...p.map(x=>x.v)),b=Math.max(...p.map(x=>x.v)),pa=(b-a)*.15||1,lo=a-pa,hi=b+pa,X=i=>p.length>1?34+i*(W-48)/(p.length-1):W/2,Y=v=>H-24-(v-lo)/(hi-lo)*(H-40);
 return`<p class="read num" id="${id}-r">${p.at(-1).l}</p><svg class="ch" data-ch="${id}" data-p="${p.map((x,i)=>n1(X(i))+','+n1(Y(x.v))).join(' ')}" data-l="${p.map(x=>x.l).join('|')}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution, de ${p[0].l} à ${p.at(-1).l}">${(a==b?[a]:[a,b]).map(v=>`<line x1="34" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}">${fr(v)}</text>`).join('')}<polyline points="${p.map((x,i)=>X(i)+','+Y(x.v)).join(' ')}" fill="none" stroke="var(--m)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><line class="cr" y1="8" y2="${H-20}" x1="${X(p.length-1)}" x2="${X(p.length-1)}" stroke="var(--soft)" stroke-dasharray="2 3"/><circle class="dt" r="5" cx="${X(p.length-1)}" cy="${Y(p.at(-1).v)}" fill="var(--m)" stroke="var(--p1)" stroke-width="2"/><text x="34" y="${H-4}">${date(p[0].t,{day:'numeric',month:'short'})}</text>${p.length>1?`<text x="${W}" y="${H-4}" text-anchor="end">${date(p.at(-1).t,{day:'numeric',month:'short'})}</text>`:''}</svg>`}
let year=new Date().getFullYear(),ym=null;
const p2=n=>String(n).padStart(2,'0'),mName=(m,o='long')=>new Date(2026,m,1).toLocaleDateString('fr-FR',{month:o}),cap1=x=>x[0].toUpperCase()+x.slice(1);
const cells=(y,m,f)=>{const pad0=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();return'<i class="no"></i>'.repeat(pad0)+Array.from({length:n},(_,i)=>f(`${y}-${p2(m+1)}-${p2(i+1)}`,i+1)).join('')};
// progression : pour chaque jour, volume, écart avec la même séance précédente et records battus
function progress(){const R=new Map(),best={},prev={},mx={};
 for(const[d,k]of S0.extra)R.set(d,{day:k,v:0,pr:[],lv:1});
 for(const h of S0.hist){const D=day(h.day),v=vol(h),pr=[],seen={};
  D.ex.forEach((e,i)=>{if(h.ex[i].length)seen[e.key]=[...(seen[e.key]||[]),...h.ex[i]]});
  for(const k in seen){const e=EX[k],m=top1(e,seen[k]);if(best[k]&&score(e,m)>score(e,best[k])+1e-6)pr.push(e.name);best[k]=top1(e,best[k]?[best[k],m]:[m])}
  const p=prev[h.day];R.set(iso(h.t),{day:h.day,v,pr,dl:p?Math.round((v/p-1)*100):null});if(v)prev[h.day]=v;mx[h.day]=Math.max(mx[h.day]||0,v)}
 // intensité : part du meilleur volume atteint sur cette même séance
 for(const x of R.values())if(x.v){const q=x.v/mx[x.day];x.lv=q>=.97?4:q>=.85?3:q>=.65?2:1}
 return R}
let PR;
function dayText(d){const x=PR.get(d),t=cap1(date(noon(d),{weekday:'short',day:'numeric',month:'long'}));if(!x)return`<b>${t}</b>Pas de séance`;
 const g=x.dl==null?'':x.dl>0?`, +${x.dl} % par rapport à la précédente`:x.dl<0?`, ${x.dl} % par rapport à la précédente`:', comme la précédente';
 return`<b>${t}</b>${day(x.day).label}${x.v?` : ${fr(x.v,0)} kg${g}`:', sans charges notées'}${x.pr.length?`<br>Record : ${x.pr.join(', ')}`:''}`}
function trend(){const n=Date.now(),V=(a,b)=>S0.hist.filter(h=>h.t>n-a*DAYMS&&h.t<=n-b*DAYMS).reduce((x,h)=>x+vol(h),0),p=V(56,28),c=V(28,0);if(!p||!c)return'';const x=Math.round((c/p-1)*100);return`<p class="trend num"><b>${x>0?'+':''}${x} %</b> de volume sur 4 semaines, par rapport aux 4 précédentes</p>`}
function calendar(){PR=progress();const t=iso(Date.now()),now=new Date().getFullYear(),n=[...PR.keys()].filter(d=>+d.slice(0,4)==year).length,
 last=[...PR.keys()].filter(d=>+d.slice(0,4)==year).sort().at(-1),s=new Date(year,0,1),off=(s.getDay()+6)%7,N=Math.round((new Date(year+1,0,1)-s)/DAYMS),W=Math.ceil((off+N)/7);let c='',m='';
 for(let i=0;i<N;i++){const D=new Date(year,0,1+i),d=`${year}-${p2(D.getMonth()+1)}-${p2(D.getDate())}`,x=PR.get(d);if(D.getDate()==1)m+=`<span style="grid-column:${Math.floor((off+i)/7)+1}">${cap1(mName(D.getMonth(),'short'))}</span>`;
  c+=`<i data-d="${d}" class="${x?'l'+x.lv:''}${x?.pr.length?' pr':''}${d==t?' now':''}${d>t?' fut':''}${d==last?' sel':''}" ${i?'':`style="grid-row:${off+1}"`}></i>`}
 return`<section class="box cal"><div class="yr"><button class="ic" data-a="yr" data-s="-1" aria-label="Année précédente">${ico('back')}</button><h2 class="num">${year}</h2><button class="ic" data-a="yr" data-s="1" aria-label="Année suivante" ${year>=now?'disabled':''}>${ico('back')}</button><p class="num"><b>${n}</b> jour${n>1?'s':''}</p></div>${year==now?trend():''}
 <div class="git"><div class="dl" aria-hidden="true"><span>L</span><span>M</span><span>V</span><span>D</span></div><div class="sc" tabindex="0" role="group" aria-label="Calendrier ${year} : ${n} jours d'entraînement. Le détail par jour est dans la vue par mois."><div class="mo" style="grid-template-columns:repeat(${W},15px)">${m}</div><div class="gr">${c}</div></div></div>
 <div class="key">Moins <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Plus<i class="l4 pr"></i> Record</div>
 <p class="dayr num" id="dayr" aria-live="polite">${last?dayText(last):'Ta première séance allumera sa case ici.'}</p><button class="big g" data-a="month" data-m="${year==now?new Date().getMonth():11}">Ajouter une séance passée</button></section>`}
function month(m){ym=m;const T=trained(),t=iso(Date.now());sheet(`<div class="yr"><button class="ic" data-a="month" data-m="${m-1}" aria-label="Mois précédent" ${m?'':'disabled'}>${ico('back')}</button><h2>${cap1(mName(m))} ${year}</h2><button class="ic" data-a="month" data-m="${m+1}" aria-label="Mois suivant" ${m>10||`${year}-${p2(m+2)}`>iso(Date.now()).slice(0,7)?'disabled':''}>${ico('back')}</button></div><p class="soft">Touche un jour vide pour y ajouter une séance.</p><div class="big7 num">${[...'LMMJVSD'].map(x=>`<b aria-hidden="true">${x}</b>`).join('')}${cells(year,m,(d,j)=>`<button data-a="cday" data-d="${d}" class="${T.has(d)?'on '+day(T.get(d)).cls:''} ${d==t?'now':''}" ${d>t?'disabled':''} aria-label="${date(noon(d),{weekday:'long',day:'numeric',month:'long'})}${T.has(d)?', '+day(T.get(d)).label:''}">${j}</button>`)}</div><ul class="leg">${planIds().map(day).map(d=>`<li class="${d.cls}"><i></i>${d.label}</li>`).join('')}</ul><button class="big g" data-a="shut">Fermer</button>`)}
function cday(d){const i=S0.hist.findIndex(h=>iso(h.t)==d);if(i>=0)return act.hist({dataset:{i}});const x=S0.extra.find(q=>q[0]==d);
 sheet(`<h2>${cap1(date(noon(d),{weekday:'long',day:'numeric',month:'long'}))}</h2><p class="soft">Quelle séance as-tu faite ?</p>${planIds().map(day).map(q=>`<button class="big c ${q.cls}" data-a="past" data-d="${d}" data-k="${q.id}">${q.label}</button>`).join('')}${x?`<button class="big x" data-a="past" data-d="${d}">Retirer cette séance</button>`:''}<button class="big g" data-a="month" data-m="${ym}">Retour</button>`)}
const toEnd=()=>{const sc=$('.sc');if(sc){const x=$('.now',sc)||$('.sel',sc);sc.scrollLeft=x?x.offsetLeft-sc.clientWidth+40:0}};
document.addEventListener('click',e=>{const c=e.target.closest('.gr i:not(.fut)');if(!c)return;$('.gr .sel')?.classList.remove('sel');c.classList.add('sel');$('#dayr').innerHTML=dayText(c.dataset.d)});
const redraw=()=>{const y=scrollY;render();scrollTo(0,y)};
const rest0=G=>Object.keys(EX).filter(k=>runs(k).length&&!G.some(g=>g.e.key==k));
function exList(n){const G=gains(),K=rest0(G);return`<ul class="rows red">${[...G.map(g=>[g.e,g.txt,`de ${fset(g.e,g.a)} à ${fset(g.e,g.z)}`,g.pct>0]),...K.map(k=>[EX[k],'départ',fset(EX[k],bestOf(EX[k])),0])].slice(0,n).map(([e,t,u,up])=>`<li><button data-a="exo" data-k="${e.key}"><span class="th">${svgf(e.key,1)}</span><span><h3>${e.name}</h3><span class="soft num">${u}</span></span><span class="r num ${up?'up':''}">${t}</span></button></li>`).join('')}</ul>`}
function stats(v){const f=force(),G=gains(),B=S0.body,K=rest0(G);
 v.innerHTML=`<h1>Ma progression</h1><section class="hero2"><strong class="num">${f==null?'Jour 1':pc(f)}</strong><p>${f==null?(S0.hist.length?'Ton point de départ est posé. Refais une même séance et ton premier gain apparaît ici.':'Fais ta première séance : elle donne ton point de départ.'):f>0?'de force depuis ta première séance, en moyenne sur tes exercices.':'Tes charges sont stables. Vise une répétition de plus à la prochaine séance.'}</p></section>
 ${calendar()}
 ${S0.hist.length?`<section class="box"><h2>Exercice par exercice</h2>${exList(4)}${G.length+K.length>4?'<button class="big g" data-a="allx">Voir tous les exercices</button>':''}</section>`:''}
 <section class="box"><h2>Poids du corps</h2><form class="frm" data-f="body"><input type="text" inputmode="decimal" name="kg" placeholder="Poids du jour, en kg" aria-label="Poids du jour en kg" autocomplete="off"><button>Ajouter</button></form>${line(B.map(([t,k])=>({t,v:k,l:`${date(t,{day:'numeric',month:'short'})} : ${fr(k)} kg`})),'kg','bw')}${B.length?'<button class="soft" data-a="delbw">Supprimer la dernière pesée</button>':''}</section>
 ${S0.hist.length?`<button class="big g" data-a="hists">Voir mes ${plur(S0.hist.length,'séance')}</button>`:''}`}
function exo(k){const e=EX[k],R=runs(k),b=bestOf(e);sheet(`<h2>${e.name}</h2><p class="last num" style="margin:0">Meilleure série : <b>${fset(e,b)}</b>${e.two?' (par haltère)':''}</p>${line(R.map(r=>{const s=top1(e,r.s);return{t:r.t,v:e.bw&&!s[0]?s[1]:s[0],l:`${date(r.t,{day:'numeric',month:'short'})} : ${fset(e,s)}`}}),'kg','ex')}<button class="big g" data-a="shut">Fermer</button>`,'red')}
function settings(){const g=goal();sheet(`<h2>Réglages</h2><button class="big g sp" data-a="regoal">Mon objectif<span>${g[1]} par ${g[2]=='w'?'semaine':'mois'}</span></button><label class="sw">Son à la fin du repos<input type="checkbox" data-a="sound" ${S0.sound?'checked':''}></label><button class="big g" data-a="export">Sauvegarder mes données</button><button class="big g" data-a="import">Restaurer une sauvegarde</button><p class="soft">Tes données restent sur ce téléphone. Fais une sauvegarde de temps en temps.</p><details><summary><h3>Bien s'entraîner</h3></summary><div class="in"><p class="soft"><b>Charge.</b> La bonne est celle qui te laisse 1 à 2 répétitions en réserve, technique propre.</p><p class="soft"><b>Échauffement.</b> Avant le premier gros exercice : 10 répétitions très légères, puis 6 à la moitié de ta charge, puis 3 aux trois quarts.</p><p class="soft"><b>Douleur vive.</b> Arrête l'exercice.</p></div></details><button class="big" data-a="shut">Fermer</button>`)}
const hover=e=>{const s=e.target.closest?.('[data-ch]');if(!s)return;const bx=s.getBoundingClientRect(),x=(e.clientX-bx.left)/bx.width*340,p=s.dataset.p.split(' ').map(q=>q.split(',').map(Number));let i=0;p.forEach((q,j)=>{if(Math.abs(q[0]-x)<Math.abs(p[i][0]-x))i=j});
 $('#'+s.dataset.ch+'-r').textContent=s.dataset.l.split('|')[i];const c=$('.dt',s);if(c){c.setAttribute('cx',p[i][0]);c.setAttribute('cy',p[i][1]);$('.cr',s).setAttribute('x1',p[i][0]);$('.cr',s).setAttribute('x2',p[i][0])}else $$('.br',s).forEach((b,j)=>b.setAttribute('opacity',j==i?1:.45))};
addEventListener('pointermove',hover);addEventListener('pointerdown',hover);
// séance
let ac,lock;const sound=(f,t=0,l=.12)=>{if(!S0.sound||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.25,s);g.gain.exponentialRampToValueAtTime(.001,s+l);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+l)};
const wake=async()=>{try{if(S0.cur&&!$('#player').hidden&&!document.hidden)lock=await navigator.wakeLock?.request('screen')}catch{}};document.addEventListener('visibilitychange',wake);
// mode veille sport : écran noir gardé allumé, lumière qui respire
const IDLE=30e3;let seen=Date.now();
function amb(on){const a=$('#amb');if(on&&S0.cur){a.className=day(S0.cur.day).cls;a.hidden=false;if(anim)anim.stop=anim.stop||performance.now();wake();ambTick();a.focus({preventScroll:true})}else if(!a.hidden){a.hidden=true;seen=Date.now();if(S0.cur&&!$('#player').hidden)playSlide()}}
function ambTick(){const a=$('#amb'),c=S0.cur;if(a.hidden){if(c&&!$('#player').hidden&&!dlg.open&&!document.hidden&&!document.activeElement?.matches('.stp input')&&Date.now()-seen>IDLE)amb(1);return}
 if(!c)return amb(0);const d=day(c.day),i=c.sets.findIndex((s,q)=>q>=(c.rest?.e??c.i)&&s.some(x=>!x.ok)),n=i<0?c.sets.findIndex(s=>s.some(x=>!x.ok)):i,s=c.rest?Math.max(0,Math.ceil((c.rest.end-Date.now())/1000)):null,over=s===0;
 a.classList.toggle('go',over);const m=Math.floor(Date.now()/6e4)%4;a.firstElementChild.style.transform=`translate(${[0,8,0,-8][m]}px,${[0,10,-10,0][m]}px)`;
 $('#am-t').textContent=s==null?clock(Math.floor((Date.now()-c.t)/1000)):over?'Go':clock(s);$('#am-l').textContent=s==null?'Séance en cours':over?'Repos terminé':'Repos';
 $('#am-n').textContent=n<0?'Toutes les séries sont faites':`${d.ex[n].name}, série ${c.sets[n].findIndex(x=>!x.ok)+1}`;
 $('#am-w').textContent=lock&&!lock.released?'Touche pour revenir':"Touche pour revenir. L'écran risque de se verrouiller seul sur ce téléphone."}
setInterval(ambTick,250);
for(const t of['pointerdown','keydown','scroll'])addEventListener(t,()=>{seen=Date.now();if(t=='pointerdown'&&S0.cur&&(!lock||lock.released))wake()},{capture:true,passive:true});
const buzz=p=>navigator.vibrate?.(p);
function start(id){if(S0.cur&&S0.cur.day!=id){return sheet(`<h2>Séance en cours</h2><p>Elle n'est pas terminée : ${day(S0.cur.day).label}.</p><button class="big c" data-a="open">La reprendre</button><button class="big x" data-a="switch" data-d="${id}">L'abandonner et commencer l'autre</button>`,day(S0.cur.day).cls)}
 if(!S0.cur){const d=day(id);S0.cur={day:id,t:Date.now(),i:0,rest:null,sets:d.ex.map((e,i)=>{const p=plan(d,i);return Array.from({length:e.n},(_,j)=>({k:p.k(j),r:p.r(j),ok:false}))})};save()}open()}
function row(e,i,j,s){const st=(f,v,n)=>`<div class="stp"><button data-a="step" data-f="${f}" data-s="-1" aria-label="${n} : moins">−</button><input data-f="${f}" inputmode="${f=='k'?'decimal':'numeric'}" value="${fr(v,2).replace(/\s/g,'')}" aria-label="${n}, série ${j+1}" autocomplete="off"><button data-a="step" data-f="${f}" data-s="1" aria-label="${n} : plus">+</button></div>`;
 return`<div class="set num ${s.ok?'ok':''}" data-i="${i}" data-j="${j}"><b>${j+1}</b>${st('k',s.k,'Charge')}${st('r',s.r,'Répétitions')}<button class="chk" data-a="check" aria-pressed="${s.ok}" aria-label="Série ${j+1} faite">${ico('ok')}</button></div>`}
const setsHtml=i=>S0.cur.sets[i].map((s,j)=>row(day(S0.cur.day).ex[i],i,j,s)).join('');
function open(){dlg.open&&dlg.close();const c=S0.cur,d=day(c.day),p=$('#player');if(p.hidden){history.pushState({p:1},'')}p.className=d.cls;p.hidden=false;document.body.style.overflow='hidden';
 p.innerHTML=`<div class="top"><button class="ic" data-a="close" aria-label="Réduire la séance">${ico('back')}</button><b class="num" id="el">0:00</b><button class="ic" data-a="amb" aria-label="Mode veille sport">${ico('glow')}</button><button class="end" data-a="finish">Terminer</button></div><div class="seg">${d.ex.map((e,i)=>`<button data-a="go" data-i="${i}" aria-label="${e.name}"><i><u></u></i></button>`).join('')}</div>
 <div class="track">${d.ex.map((e,i)=>`<article class="slide"><div><button class="demo" data-a="pause" aria-label="Démonstration : ${e.name}. Toucher pour mettre en pause"><span class="fg" style="display:block;height:100%">${svgf(e.key,0)}</span><span class="cue">${e.d.v[0]}</span><span class="mus">${e.d.m}</span></button><h2>${e.name}</h2><p class="meta num">${e.n} × ${e.reps}, repos ${e.rest}</p><p class="last num">${plan(d,i).msg}</p>${S0.hist.length||i?'':'<p class="how1">Règle ta charge, fais ta série, puis touche le rond. Le repos démarre tout seul.</p>'}<div class="hd"><span></span><span>${unit(e)}</span><span>répétitions</span><span></span></div><div class="sets">${setsHtml(i)}</div><div class="add"><button data-a="del" data-i="${i}">Retirer une série</button><button data-a="add" data-i="${i}">Ajouter une série</button></div><p class="tip">${e.d.t}</p></div></article>`).join('')}</div><div id="rest" hidden></div>`;
 const t=$('.track',p);let q;t.onscroll=()=>{clearTimeout(q);q=setTimeout(()=>{const i=Math.round(t.scrollLeft/t.clientWidth);if(S0.cur&&i!=S0.cur.i){S0.cur.i=i;save();segs();playSlide()}},70)};
 const i=c.sets.findIndex(s=>s.some(x=>!x.ok));c.i=i<0?0:i;t.scrollLeft=c.i*t.clientWidth;segs();playSlide();rest();tick();wake();seen=Date.now()}
function segs(){const c=S0.cur;$$('.seg button').forEach((b,i)=>{const s=c.sets[i];$('u',b).style.width=(s.length?s.filter(x=>x.ok).length/s.length*100:0)+'%';b.toggleAttribute('aria-current',i==c.i)})}
function playSlide(){const s=$$('.slide')[S0.cur.i];if(s)play($('.fg',s),day(S0.cur.day).ex[S0.cur.i].key,{cueEl:$('.cue',s)})}
const goTo=i=>{const t=$('.track');t.scrollTo({left:i*t.clientWidth,behavior:calm.matches?'auto':'smooth'})};
const allOk=()=>S0.cur.sets.every(s=>s.every(x=>x.ok));
function rest(){const c=S0.cur,r=$('#rest');if(!r)return;r.className='';
 if(allOk()){r.hidden=false;r.className='fin';r.innerHTML='<div><p><b>Toutes les séries sont faites</b>Enregistre ta séance pour charger la barre.</p><button class="big" data-a="finish">Terminer la séance</button></div>';return}
 if(!c.rest){r.hidden=true;return}
 let i=c.rest.e;if(!c.sets[i]||c.sets[i].every(x=>x.ok))i=c.sets.findIndex(s=>s.some(x=>!x.ok));const e=day(c.day).ex[i],j=c.sets[i].findIndex(x=>!x.ok),s=c.sets[i][j];
 r.hidden=false;r.innerHTML=`<div><div class="ring"><svg viewBox="0 0 116 116"><circle cx="58" cy="58" r="52"/><circle class="p" cx="58" cy="58" r="52" stroke-dasharray="326.7"/></svg><b class="num" id="rc"></b></div><p><span id="rl">Repos</span><b>${e.name}</b>Série ${j+1}, ${fset(e,[s.k,s.r])}</p><div class="ctl"><button data-a="t-" aria-label="Retirer 15 secondes">−15 s</button><button class="go" data-a="skip">Passer</button><button data-a="t+" aria-label="Ajouter 15 secondes">+15 s</button></div></div>`;tick()}
let lastS=null;
function tick(){const c=S0.cur;if(!c)return;const el=clock(Math.max(0,Math.floor((Date.now()-c.t)/1000)));for(const x of['#el','#rt']){const n=$(x);if(n)n.textContent=el}
 if(!c.rest||!$('#rc'))return;const ms=c.rest.end-Date.now(),s=Math.max(0,Math.ceil(ms/1000));$('#rc').textContent=clock(s);$('.ring .p').style.strokeDashoffset=326.7*(1-Math.min(1,Math.max(0,ms/1000/c.rest.total)));
 if(s!=lastS){if(s<=3&&s>0&&lastS>s)sound(660);if(!s){$('#rest').classList.add('over');$('#rl').textContent='Repos terminé';if(lastS>0){sound(990,0,.3);sound(1320,.18,.45);buzz([200,90,200])}}lastS=s}
 if(ms<-9000){c.rest=null;save();rest()}}
setInterval(tick,200);
function check(el){const r=el.closest('.set'),i=+r.dataset.i,j=+r.dataset.j,c=S0.cur,e=day(c.day).ex[i],s=c.sets[i][j];ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.();
 s.ok=!s.ok;r.classList.toggle('ok',s.ok);r.classList.toggle('pop',s.ok);el.setAttribute('aria-pressed',s.ok);
 if(s.ok){if(!s.r){s.r=e.lo;$('input[data-f=r]',r).value=s.r}buzz(30);sound(220,0,.09);
  const b=bestOf(e),mine=c.sets.flatMap((x,a)=>day(c.day).ex[a].key==e.key?x.filter(y=>y.ok&&y!=s).map(y=>[y.k,y.r]):[]),ref=top1(e,b?[b,...mine]:[]);
  if(ref&&score(e,[s.k,s.r])>score(e,ref)+1e-6){toast(`Record : ${e.name}, ${fset(e,[s.k,s.r])}`);buzz([40,50,40,50,120]);sound(880,.1,.2);sound(1175,.25,.35)}
  c.rest={end:Date.now()+e.sec*1000,total:e.sec,e:i};lastS=null;
  if(c.sets[i].every(x=>x.ok)&&!allOk()){const n=c.sets.findIndex((q,a)=>a>i&&q.some(x=>!x.ok));setTimeout(()=>S0.cur&&!$('#player').hidden&&goTo(n<0?c.sets.findIndex(q=>q.some(x=>!x.ok)):n),600)}}
 else c.rest=null;
 save();segs();rest()}
function setVal(r,f,v){const i=+r.dataset.i,j=+r.dataset.j,a=S0.cur.sets[i],ov=a[j][f];v=f=='r'?Math.round(v):Math.round(v*100)/100;a[j][f]=v;
 // les séries suivantes non faites qui avaient la même valeur suivent
 for(let q=j+1;q<a.length;q++)if(!a[q].ok&&a[q][f]===ov){a[q][f]=v;$(`.set[data-i="${i}"][data-j="${q}"] input[data-f=${f}]`).value=fr(v,2).replace(/\s/g,'')}save();if(S0.cur.rest)rest()}
function hide(){amb(0);$('#player').hidden=true;$('#player').innerHTML='';document.body.style.overflow='';lock?.release?.().catch(()=>{});lock=null;render()}
const closeP=()=>history.state?.p?history.back():hide();addEventListener('popstate',()=>{if(!$('#player').hidden)hide()});
function finish(sure){const c=S0.cur,left=c.sets.flat().filter(x=>!x.ok).length,n=c.sets.flat().length-left;
 if(!sure&&left)return sheet(`<h2>${n?`Il te reste ${left} série${left>1?'s':''}`:'Aucune série cochée'}</h2><p class="soft">${n?'Seules les séries cochées seront enregistrées.':"Il n'y a rien à enregistrer pour l'instant."}</p><button class="big c" data-a="shut">Continuer la séance</button>${n?'<button class="big g" data-a="force">Terminer et enregistrer</button>':''}<button class="big x" data-a="drop">Abandonner sans enregistrer</button>`,day(c.day).cls);
 const d=day(c.day),prs=[];const ex=c.sets.map(s=>s.filter(x=>x.ok).map(x=>[x.k,x.r]));
 const seen=new Set();d.ex.forEach((e,i)=>{if(seen.has(e.key)||!ex[i].length)return;seen.add(e.key);const b=bestOf(e),m=top1(e,ex[i]);if(b&&score(e,m)>score(e,b)+1e-6)prs.push([e,m])});
 const h={day:c.day,t:c.t,dur:Date.now()-c.t,ex};S0.hist.push(h);S0.cur=null;save();dlg.open&&dlg.close();closeP();
 $('#toast').classList.remove('on');const s=$('#sum');s.className=d.cls;s.hidden=false;document.body.style.overflow='hidden';const q=quota(h.t),fo=force();pick=null;
 s.innerHTML=`<div><p class="lead">Séance faite</p><h1 class="num">${q.left?`Plus que <span class="roll">${q.left}</span>`:q.per=='w'?'Semaine bouclée':'Mois bouclé'}</h1><p class="sub">${q.left?`${plur(q.left,'séance')} ${q.when}. ${q.left==1?'Tu y es presque.':'Tu avances.'}`:'Objectif atteint. Tout ce qui suit est du bonus.'}</p>${bar(q.done,q.n,1)}<div class="facts num"><div><b data-n="${Math.round(vol(h))}">0</b><span>kg soulevés</span></div><div><b data-n="${n}">0</b><span>séries</span></div><div><b data-n="${Math.max(1,Math.round(h.dur/6e4))}">0</b><span>min</span></div></div>${prs.length?`<div class="prs"><h3>${prs.length>1?'Nouveaux records':'Nouveau record'}</h3><ul class="num">${prs.map(([e,m])=>`<li><span>${e.name}</span><span>${fset(e,m)}</span></li>`).join('')}</ul></div>`:''}${fo>0?`<div class="prs"><h3>${pc(fo)} de force depuis ta première séance</h3></div>`:''}<button class="big" data-a="done">Continuer</button>${navigator.share?`<button class="big x" style="color:inherit" data-a="share" data-x="Séance faite : ${d.name}, ${fr(vol(h),0)} kg soulevés. ${q.left?`Plus que ${q.left} ${q.when}.`:'Objectif atteint.'}">Partager</button>`:''}</div>`;
 const t0=performance.now(),D0=calm.matches?1:1100;(function f(t){const x=Math.min(1,Math.max(0,(t-t0)/D0)),z=1-(1-x)**3;$$('[data-n]',s).forEach(b=>b.textContent=fr(b.dataset.n*z,0));if(x<1)requestAnimationFrame(f)})(t0);
 sound(660,.3,.2);sound(880,.45,.2);sound(1320,.6,.5);$('#sum .big').focus({preventScroll:true})}
function info(slot){const[di,i]=slot.split('-'),d=day(di),e=d.ex[i],b=bestOf(e);sheet(`<button class="demo" data-a="pause" aria-label="Démonstration. Toucher pour mettre en pause"><span class="fg" style="display:block;height:100%"></span><span class="cue"></span><span class="mus">${e.d.m}</span></button><h2>${e.name}</h2><p>${e.d.t}</p><dl class="num"><div><dt>Séries</dt><dd>${e.n} × ${e.reps}</dd></div><div><dt>Départ</dt><dd>${e.kg0?fr(e.kg0,2)+' kg':'Poids du corps'}</dd></div><div><dt>Repos</dt><dd>${e.rest}</dd></div></dl>${b?`<p class="last num" style="margin:0">Ton record : <b>${fset(e,b)}</b></p>`:''}<button class="big g" data-a="exos" data-d="${d.id}">Retour aux exercices</button>`,d.cls);play($('.fg',dlg),e.key,{cueEl:$('.cue',dlg)})}
// actions
const act={
 tab:b=>{tab=b.dataset.t;pick=null;render();scrollTo(0,0)},set:settings,regoal:()=>{dlg.close();ob=null;onboard()},
 ob:b=>{const x=b.dataset;if(x.per&&x.per!=ob.per){ob.n=x.per=='m'?Math.min(20,ob.n*4):Math.min(5,Math.max(2,Math.round(ob.n/4)));ob.per=x.per}if(x.n)ob.n=+x.n;onboard();$(x.n?`[data-n="${x.n}"]`:`[data-per=${x.per}]`).focus({preventScroll:true})},
 'ob-ok':()=>{if(S0.hist.length||goal())setGoal();else{onboard(2);$('#onb').scrollTop=0}},'ob-back':()=>onboard(),'ob-lv':b=>{S0.lv=+b.dataset.v;setGoal()},
 exos:b=>{const d=day(b.dataset.d);anim=null;sheet(`<h2>${d.label}</h2><p class="soft">Touche un exercice pour voir le mouvement.</p>${exRows(d)}<button class="big g" data-a="shut">Fermer</button>`,d.cls)},
 swap:()=>sheet(`<h2>Changer de séance</h2>${planIds().map(day).map(d=>`<button class="big c sp ${d.cls}" data-a="pick" data-d="${d.id}">${d.label}<span class="num">${mins(d)} min</span></button>`).join('')}<button class="big g" data-a="shut">Annuler</button>`),
 pick:b=>{pick=b.dataset.d;dlg.close();render()},exo:b=>exo(b.dataset.k),share:b=>navigator.share({text:b.dataset.x}).catch(()=>{}),
 allx:()=>sheet(`<h2>Tous les exercices</h2>${exList(99)}<button class="big g" data-a="shut">Fermer</button>`),
 hists:()=>sheet(`<h2>Mes séances</h2><ul class="hist">${S0.hist.map((h,i)=>[h,i]).slice(-60).reverse().map(([h,i])=>`<li class="${day(h.day).cls}"><button data-a="hist" data-i="${i}"><i></i><span><h3>${day(h.day).label}</h3><span class="soft">${date(h.t)}, ${Math.round(h.dur/6e4)} min</span></span><span class="num" style="flex:none">${fr(vol(h),0)} kg</span></button></li>`).join('')}</ul><button class="big g" data-a="shut">Fermer</button>`),
 amb:()=>amb(1),wakeup:()=>amb(0),start:b=>start(b.dataset.d),open:()=>open(),switch:b=>{S0.cur=null;dlg.close();start(b.dataset.d)},close:closeP,finish:()=>finish(),force:()=>finish(1),shut:()=>dlg.close(),
 drop:()=>{S0.cur=null;save();dlg.close();closeP()},done:()=>{$('#sum').hidden=true;$('#sum').innerHTML='';document.body.style.overflow='';pick=null;render();scrollTo(0,0)},
 go:b=>goTo(+b.dataset.i),info:b=>info(b.dataset.k),check,pause:()=>{if(anim){if(anim.stop)anim.t0+=performance.now()-anim.stop,anim.stop=0;else anim.stop=performance.now()}},
 step:b=>{const r=b.closest('.set'),f=b.dataset.f,s=S0.cur.sets[+r.dataset.i][+r.dataset.j],e=day(S0.cur.day).ex[+r.dataset.i],v=Math.max(0,s[f]+b.dataset.s*(f=='k'?e.d.i:1));setVal(r,f,v);$(`input[data-f=${f}]`,r).value=fr(v,2).replace(/\s/g,'')},
 add:b=>{const i=+b.dataset.i,a=S0.cur.sets[i],l=a.at(-1);if(a.length<10)a.push({k:l?.k??0,r:l?.r??8,ok:false});redo(i)},del:b=>{const i=+b.dataset.i,a=S0.cur.sets[i];if(a.length<2)return;if(a.at(-1).ok)return toast('Décoche la dernière série avant de la retirer');a.pop();redo(i)},
 yr:b=>{year+=+b.dataset.s;redraw()},month:b=>month(+b.dataset.m),cday:b=>cday(b.dataset.d),
 past:b=>{const d=b.dataset.d;S0.extra=S0.extra.filter(x=>x[0]!=d);if(b.dataset.k)S0.extra.push([d,b.dataset.k]);save();redraw();month(ym)},
 skip:()=>{S0.cur.rest=null;save();rest()},'t+':()=>more(15),'t-':()=>more(-15),
 hist:b=>{const i=+b.dataset.i,h=S0.hist[i],d=day(h.day);sheet(`<h2>${d.label}</h2><p class="soft">${date(h.t,{weekday:'long',day:'numeric',month:'long'})}, ${Math.round(h.dur/6e4)} min</p>${d.ex.map((e,q)=>h.ex[q].length?`<div><h3>${e.name}</h3><p class="soft num">${list(e,h.ex[q])}</p></div>`:'').join('')}<button class="big g" data-a="shut">Fermer</button><button class="big x" data-a="delh" data-i="${i}">Supprimer cette séance</button>`,d.cls)},
 delh:b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Toucher encore pour supprimer définitivement';return}S0.hist.splice(+b.dataset.i,1);save();dlg.close();render()},
 delbw:()=>{S0.body.pop();save();render()},
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...S0,cur:null})],{type:'application/json'}));a.download=`prise-de-masse-${new Date().toLocaleDateString('fr-CA')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},
 import:()=>$('#file').click(),'imp-ok':()=>{S0={...pend,cur:S0.cur};save();dlg.close();render();toast('Sauvegarde restaurée')}};
let pend;const redo=i=>{save();$$('.slide')[i].querySelector('.sets').innerHTML=setsHtml(i);segs();rest()};
const more=s=>{const r=S0.cur.rest;r.end=Math.max(Date.now(),Math.max(r.end,Date.now())+s*1000);r.total=Math.max(r.total,(r.end-Date.now())/1000);$('#rest').classList.remove('over');$('#rl').textContent='Repos';lastS=null;save();tick()};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(b)act[b.dataset.a]?.(b)});
document.addEventListener('focusin',e=>{if(e.target.matches('.stp input'))e.target.select()});
document.addEventListener('change',e=>{const t=e.target;if(t.matches('.stp input')){const r=t.closest('.set');setVal(r,t.dataset.f,num(t.value));t.value=fr(S0.cur.sets[+r.dataset.i][+r.dataset.j][t.dataset.f],2).replace(/\s/g,'')}
 if(t.dataset.a=='track'){track=t.value;const y=scrollY;render();scrollTo(0,y)}if(t.dataset.a=='sound'){S0.sound=t.checked;save()}
 if(t.id=='file'&&t.files[0])t.files[0].text().then(x=>{const o=JSON.parse(x);if(!Array.isArray(o?.hist))throw 0;pend=clean(o);sheet(`<h2>Restaurer cette sauvegarde ?</h2><p>Séances : ${pend.hist.length+pend.extra.length}, pesées : ${pend.body.length}. Elle remplacera les données de ce téléphone (séances : ${S0.hist.length+S0.extra.length}, pesées : ${S0.body.length}).</p><button class="big" data-a="imp-ok">Restaurer</button><button class="big g" data-a="shut">Annuler</button>`)}).catch(()=>toast("Ce fichier n'est pas une sauvegarde de l'app")).finally(()=>t.value='')});
document.addEventListener('submit',e=>{e.preventDefault();const k=num(e.target.kg.value);if(k<30||k>250)return toast('Entre un poids entre 30 et 250 kg');S0.body.push([Date.now(),k]);save();const y=scrollY;render();scrollTo(0,y)});
if(history.state?.p)history.replaceState(null,'');
render();if(S0.cur&&Date.now()-S0.cur.t<4*36e5)open();
