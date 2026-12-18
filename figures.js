// Mannequin paramétrique : des articulations (pose) vers une silhouette musclée, animable entre deux poses.
const n1=v=>Math.round(v*10)/10,mix=(a,b,t)=>a+(b-a)*t;
const ln=(a,b,c,w)=>`<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const ci=(p,r,f,x='')=>`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" fill="${f}" ${x}/>`;
// courbe fermée lissée passant par les points
function blob(p,f,x=''){const n=p.length;let d=`M${n1(p[0][0])} ${n1(p[0][1])}`;
 for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];
 d+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(b[1]+(c[1]-a[1])/6)} ${n1(c[0]-(e[0]-b[0])/6)} ${n1(c[1]-(e[1]-b[1])/6)} ${n1(c[0])} ${n1(c[1])}`}
 return`<path d="${d}Z" fill="${f}" ${x}/>`}
// matériel
const tube=(a,b,w=4)=>ln(a,b,'var(--st2)',w)+ln([a[0]-w*.15,a[1]-w*.15],[b[0]-w*.15,b[1]-w*.15],'var(--st)',w*.45);
const pad=(a,b,w=9)=>ln(a,b,'var(--pad)',w)+ln([a[0],a[1]-w*.27],[b[0],b[1]-w*.27],'var(--pad2)',w*.2);
const plate=p=>ci(p,17,'var(--rub)','stroke="var(--st2)" stroke-width="1.2"')+ci(p,12.5,'none','stroke="var(--st2)" stroke-width="1" opacity=".6"')+ci(p,6,'var(--st2)')+ci(p,3,'var(--st)');
const db=p=>tube([p[0]-8,p[1]],[p[0]+8,p[1]],4)+[-1,1].map(d=>`<rect x="${n1(p[0]+d*9-3.5)}" y="${n1(p[1]-7)}" width="7" height="14" rx="2" fill="var(--rub)" stroke="var(--st2)"/>`).join('');
const stack=(x,y,h)=>`<rect x="${x-7}" y="${y}" width="14" height="${h}" rx="2" fill="var(--rub)" stroke="var(--st2)"/>`+Array.from({length:Math.floor(h/7)},(_,i)=>ln([x-5,y+6+i*7],[x+5,y+6+i*7],'var(--st2)',.8)).join('');
// coude / genou calculés pour garder des membres de longueur constante
function ik(a,b,l,g){let x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;const m=Math.min(d,2*l-.5);x*=m/d;y*=m/d;const h=Math.sqrt(l*l-m*m/4);return[[a[0]+x/2-y/m*h*g,a[1]+y/2+x/m*h*g],[a[0]+x,a[1]+y]]}
// repère le long d'un os : t = avancée (0 à 1), o = écart côté face avant du corps
const bone=(a,b,g=1)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return(t,o)=>[a[0]+x*t+y/l*o*g,a[1]+y*t-x/l*o*g]};
const pts=(q,l)=>l.map(a=>q(a[0],a[1]));
const THIGH=[[-.12,0],[-.02,7.5],[.35,8.6],[.75,6.2],[1,5],[1.08,0],[.98,-4.4],[.7,-5.6],[.3,-8],[0,-7.5]];
const QUAD=[[.1,4],[.3,8],[.62,7],[.9,4.6],[.84,1.4],[.5,.8]],HAM=[[.14,-5],[.34,-7.6],[.68,-5.6],[.94,-3.6],[.8,-1.2],[.45,-.8]];
const SHIN=[[-.08,0],[0,4.6],[.3,4],[.75,2.8],[1,3],[1.04,0],[1,-3],[.72,-3.2],[.32,-7],[.05,-5]],CALF=[[.04,-3.8],[.24,-6.8],[.45,-5.8],[.68,-3],[.45,-.8],[.18,-.8]];
const UARM=[[-.12,0],[0,5.2],[.4,5.4],[.8,4],[1.02,3.4],[1.1,0],[1,-3.6],[.6,-5],[.2,-5.4]];
const BI=[[.3,2.2],[.48,5.2],[.7,4.8],[.94,2.2],[.7,.5],[.45,.4]],TRI=[[.26,-2.6],[.48,-5.2],[.7,-4.6],[.96,-2.6],[.75,-.5],[.45,-.5]];
const DELT=[[-.22,0],[-.08,5.8],[.22,5],[.46,.4],[.22,-5],[-.08,-5.8]];
const FARM=[[-.1,0],[0,3.8],[.28,4.4],[.7,2.9],[1,2.4],[1.05,0],[1,-2.4],[.7,-2.9],[.28,-4.2],[0,-3.6]];
const TORSO=[[-.16,0],[-.1,7],[.1,7.5],[.35,7],[.62,9.8],[.85,9.6],[1.03,4.5],[1.1,-1],[1,-7],[.78,-9.6],[.5,-8],[.28,-6],[.1,-8.6],[-.08,-9.6]];
const PEC=[[.97,4],[.88,9],[.7,10],[.58,7.4],[.66,2.4],[.84,1]],LAT=[[.93,-6],[.78,-9.3],[.52,-8],[.27,-5.5],[.46,-1.4],[.76,-1]],ABS=[[.56,8],[.34,6.9],[.08,7.2],[-.04,5],[.12,2.6],[.4,2.6]];
const GLU=[[.18,-6],[.06,-9.6],[-.1,-10],[-.24,-6],[-.14,.5],[.06,1.5]],TRAP=[[1.16,-2.5],[1.04,-6.6],[.84,-9],[.78,-5],[.94,-1]];
const B='var(--b)',BF='var(--bf)',M='var(--m)',mus=(q,s)=>blob(pts(q,s),M,'class="mu"');
const shoe=(f,t,c)=>{const q=bone(f,t);return blob(pts(q,[[-.5,3],[.1,5],[.75,3],[1.15,0],[1.1,-3.2],[.3,-3.6],[-.5,-3.4]]),c)};
function leg(h,k,f,t,w,g,far){const c=far?BF:B,q=bone(h,k,g),r=bone(k,f,g),W=x=>!far&&w.includes(x);
 return shoe(f,t,far?BF:'var(--sh)')+blob(pts(r,SHIN),c)+(W('ca')?mus(r,CALF):'')+blob(pts(q,THIGH),c)+(W('qu')?mus(q,QUAD):'')+(W('ha')?mus(q,HAM):'')}
function arm(s,e,m,w,g,far){const c=far?BF:B,q=bone(s,e,g),r=bone(e,m,g),W=x=>!far&&w.includes(x);
 return blob(pts(q,UARM),c)+blob(pts(r,FARM),c)+(W('fa')?mus(r,[[.02,2.8],[.28,4],[.62,2.6],[.5,-.6],[.15,-.6]]):'')+ci(m,4.2,c)+(W('bi')?mus(q,BI):'')+(W('tr')?mus(q,TRI):'')+(W('de')?mus(q,DELT):'')}
function side(p,w){const{s,h}=p,g=p.fr||1;
 const[k,f]=p.k?[p.k,p.f]:ik(h,p.f,32,p.kg||-1),[e,m]=p.e?[p.e,p.w]:ik(s,p.w,22,p.eg||1);
 const u=bone(h,s,-g),toe=p.t||[f[0]+12,f[1]+1],of=a=>[a[0]+3.5,a[1]-1.5];
 const nk=u(1.16,-.5),hd=p.hd||u(1.42,1.5);
 let k2,f2,t2;if(p.f2){[k2,f2]=ik(h,p.f2,32,-1);t2=[f2[0]+mix(12,8,p.lg??1),f2[1]+mix(1,5,p.lg??1)]}else{k2=of(k);f2=of(f);t2=of(toe)}
 const gear=p.g=='plate'?plate(p.at||m):p.g=='db'?db(m):'';
 const H=bone(nk,hd,-g),body=`<g class="bd">${arm(of(s),of(e),of(m),w,g,1)}${leg(h,k2,f2,t2,w,g,1)}`+
 blob(pts(u,[[.95,3.6],[1.3,3.4],[1.34,-3.4],[.95,-4.5]]),B)+blob(pts(H,[[.1,3],[.45,7.6],[1,8.6],[1.6,6.5],[1.85,0],[1.55,-6.8],[.9,-8],[.3,-5]]),B)+
 blob(pts(H,[[1.15,7.8],[1.6,6.8],[1.92,0],[1.6,-7.4],[.8,-8.4],[.45,-6],[.95,-2],[1.35,2]]),'var(--hair)')+
 blob(pts(u,TORSO),B)+(w.includes('la')?mus(u,LAT):'')+(w.includes('tz')?mus(u,TRAP):'')+(w.includes('pe')?mus(u,PEC):'')+(w.includes('ab')?mus(u,ABS):'')+
 leg(h,k,f,toe,w,g)+(w.includes('gl')?mus(u,GLU):'')+'</g>',A=`<g class="bd">${arm(s,e,m,w,g)}</g>`;
 return(p.x?p.x(m,f):'')+(p.at?body+A+gear:body+gear+A)}
function front(p,w){const y=p.y,hy=p.hy,n=p.n??y,W=x=>w.includes(x);let o='<g class="bd">';
 const both=(l,f,x)=>[-1,1].map(d=>blob(l.map(a=>[80+d*a[0],a[1]]),f,x)).join(''),mm=l=>both(l,M,'class="mu"'),sym=(l,f,x)=>blob([...l.map(a=>[80+a[0],a[1]]),...l.slice().reverse().map(a=>[80-a[0],a[1]])],f,x);
 for(const d of[-1,1]){const q=a=>[80+d*a[0],a[1]],hp=q([8,hy]),k=q(p.k),f=q(p.f);
 o+=blob([[f[0]-4,f[1]-4],[f[0]+4,f[1]-4],[f[0]+4+d*2,f[1]+3],[f[0]-4+d*2,f[1]+3]],'var(--sh)')+blob(pts(bone(k,f,d),SHIN.map(a=>[a[0],a[1]*.85])),B)+blob(pts(bone(hp,k,d),THIGH),B)}
 o+=sym([[4,n-12],[5,n-6],[12,y-6]],B)+sym([[0,n-31],[6,n-29],[8.5,n-21],[6.5,n-13],[0,n-9.5]],B)+sym([[0,n-32],[7,n-30],[9.3,n-22],[7.5,p.bk?n-15:n-25],[0,p.bk?n-13:n-26]],'var(--hair)');
 o+=sym([[5,y-9],[13,y-6],[21,y-2],[21,y+9],[17,y+22],[13,y+32],[14.5,hy],[11,hy+8]],B);
 if(W('la'))o+=mm([[3,y+15],[11,y+8],[19,y+8],[18,y+18],[12,y+31],[3,y+38]]);
 if(W('pe'))o+=mm([[1.5,y+3],[12,y+1],[18,y+6],[14,y+14],[5,y+15]]);
 if(W('tz'))o+=sym([[0,n-12],[4.5,n-9],[8,y-5],[19,y-2],[9,y+4],[0,y+22]],M,'class="mu"');
 o+='</g>';let ar='',ge='';
 for(const d of[-1,1]){const q=a=>[80+d*a[0],a[1]],s=q([20,y+2]);ar+=arm(s,q(p.e),q(p.w),w,d);if(p.g=='db')ge+=db(q(p.w))}
 return(p.x?p.x(p.w[1]):'')+o+ge+`<g class="bd">${ar}</g>`}
const draw=(p,w)=>p.y!=null?front(p,w):side(p,w);
// interpolation : complète les articulations absentes d'un côté puis mélange tout
function full(p,o){const r={...p};if(p.y==null){if(o.e&&!p.e)[r.e,r.w]=ik(p.s,p.w,22,p.eg||1);if(o.f2&&!p.f2)r.f2=[...p.f];if(o.f2)r.lg=p.f2?1:0;if(o.t&&!p.t)r.t=[p.f[0]+12,p.f[1]+1]}return r}
function lerp(a,b,t){const A=full(a,b),Z=full(b,a),r={...Z};for(const k in A){const v=A[k],z=Z[k];if(Array.isArray(v)&&Array.isArray(z))r[k]=v.map((c,i)=>mix(c,z[i],t));else if(typeof v=='number'&&typeof z=='number'&&!/^(kg|eg|fr)$/.test(k))r[k]=mix(v,z,t)}return r}
const FLOOR='<ellipse cx="80" cy="143" rx="74" ry="4" fill="var(--gr)"/>';
const scene=(id,t)=>FLOOR+draw(lerp(D[id].a,D[id].b,t),D[id].w);
// décors
const legs=(...l)=>l.map(x=>tube([x[0],x[1]],[x[2]??x[0],141],4)).join('');
const bench=()=>legs([42,108],[104,108])+pad([28,104],[112,104],9);
const inc=()=>legs([72,112],[98,118])+pad([42,70],[84,114],9)+pad([86,117],[106,118],8);
const seat=()=>legs([80,112])+tube([64,141],[96,141],5)+`<rect x="62" y="32" width="36" height="72" rx="7" fill="var(--pad)"/><rect x="65" y="35" width="30" height="3" rx="1.5" fill="var(--pad2)"/>`+pad([58,110],[102,110],9);
const pdn=y=>tube([80,-18],[80,y],1.6)+tube([36,y+2],[44,y-1],4)+tube([44,y-1],[116,y-1],4)+tube([116,y-1],[124,y+2],4)+legs([80,108])+pad([58,106],[102,106],9);
const lp=(m,f)=>tube([64,140],[146,58],4)+legs([56,130])+pad([28,74],[53,122],10)+pad([54,127],[74,129],9)+tube([f[0]-7,f[1]-18],[f[0]+19,f[1]+12],7)+plate([f[0]+20,f[1]-12]);
const lc=(m,f)=>legs([44,104],[98,104])+pad([26,102],[110,102],9)+tube([112,98],[f[0]+2,f[1]],3)+ci([f[0]-2,f[1]-8],6,'var(--pad)','stroke="var(--pad2)"');
const step=()=>`<rect x="84" y="132" width="34" height="10" rx="2" fill="var(--pad)" stroke="var(--pad2)"/>`;
const cr=m=>tube([150,-6],[150,141],5)+stack(150,60,44)+tube(m,[148,84],1.6)+tube([m[0],m[1]-5],[m[0],m[1]+5],4)+legs([54,124])+pad([32,122],[84,122],9)+tube([124,96],[124,141],5);
const dip=()=>tube([108,78],[108,141],5)+tube([56,78],[110,78],5);
const pu=m=>tube([126,-16],[126,141],5)+stack(126,70,56)+tube([104,-14],[126,-14],4)+tube([104,-13],m,1.6)+tube([m[0]-5,m[1]+1],[m[0]+5,m[1]-1],4);
const fp=m=>tube([146,-10],[146,141],5)+stack(146,64,56)+tube([144,30],m,1.6);
const ht=()=>legs([18,106],[42,106])+pad([14,104],[46,104],9);
const mat=()=>pad([16,139],[144,139],5);
const stand={s:[80,31],h:[78,74.5],f:[77,138]},F={y:44,hy:84,k:[11,110],f:[12,138],g:'db'};
// a = départ, b = arrivée, w = muscles, v = verbes aller/retour, t = consigne, m = muscles en clair, i = palier de charge
const S=(a,b,w,v,m,i,t)=>({a,b,w:w.split(' '),v:v.split('/'),m,i,t});
const D={
bench:S({s:[60,91],h:[104,91],f:[126,138],w:[62,46],g:'plate',x:bench},{s:[60,91],h:[104,91],f:[126,138],w:[67,72],g:'plate',x:bench},'pe tr de','Descends/Pousse',"Pectoraux, triceps",2.5,'Omoplates serrées, pieds au sol. Descends la barre au bas des pectoraux, puis pousse. Mets les sécurités.'),
row:S({s:[100,64],h:[62,84],f:[76,138],w:[100,108],g:'plate'},{s:[100,64],h:[62,84],f:[76,138],w:[86,86],g:'plate'},'la bi','Tire/Freine',"Dos, biceps",2.5,'Dos plat, buste penché et fixe. Tire la barre vers le nombril, coudes en arrière.'),
ohp:S({y:52,hy:96,e:[34,66],w:[32,42],k:[22,106],f:[22,138],g:'db',x:seat},{y:52,hy:96,e:[25,28],w:[17,4],k:[22,106],f:[22,138],g:'db',x:seat},'de tr','Pousse/Freine',"Épaules, triceps",2,'Dos calé, abdos serrés. Pousse au-dessus de la tête sans cambrer.'),
pull:S({y:50,hy:94,e:[31,26],w:[38,2],k:[20,106],f:[20,138],bk:1,x:pdn},{y:50,hy:94,e:[36,66],w:[36,42],k:[20,106],f:[20,138],bk:1,x:pdn},'la bi','Tire/Freine',"Dos, biceps",2.5,'Poitrine sortie. Amène la barre au haut des pectoraux, coudes vers le bas, et freine la remontée.'),
lat:S({...F,e:[24,65],w:[25,86]},{...F,e:[41,47],w:[62,46]},'de','Monte/Freine',"Épaules",1,'Coudes légèrement pliés. Monte à hauteur d\'épaule sans élan, descends lentement.'),
squat:S({...stand,w:[88,34],g:'plate',at:[76,32]},{s:[80,72],h:[52,108],f:[76,138],w:[89,74],g:'plate',at:[78,72]},'qu gl','Descends/Pousse',"Quadriceps, fessiers",2.5,'Pieds largeur d\'épaules. Descends cuisses au moins parallèles au sol, dos gainé, talons au sol.'),
rdl:S({...stand,w:[84,78],g:'plate'},{s:[101,62],h:[58,80],f:[76,138],w:[90,104],g:'plate'},'ha gl','Descends/Remonte',"Ischios, fessiers",2.5,'Genoux à peine pliés. Recule les hanches, barre le long des jambes, dos plat. Stop quand les ischios tirent.'),
press:S({s:[40,82],h:[62,116],f:[108,74],w:[66,118],t:[115,82],x:lp},{s:[40,82],h:[62,116],f:[88,92],w:[66,118],t:[95,100],x:lp},'qu gl','Descends/Pousse',"Quadriceps, fessiers",5,'Bas du dos collé au siège. Descends sans décoller les fesses, remonte sans verrouiller les genoux.'),
curlL:S({s:[38,90],h:[82,90],k:[114,91],f:[146,94],fr:-1,t:[158,95],w:[46,122],x:lc},{s:[38,90],h:[82,90],k:[114,91],f:[110,60],fr:-1,t:[107,47],w:[46,122],x:lc},'ha','Plie/Freine',"Ischios",2.5,'Hanches plaquées au banc. Ramène les talons vers les fesses, retour en 3 secondes.'),
calf:S({s:[82,28],h:[80,71.5],f:[80,135],t:[92,129],w:[96,38],x:step},{s:[82,13],h:[81,56.5],f:[82,120],t:[93,128],w:[96,24],x:step},'ca','Monte/Étire',"Mollets",2.5,'Avant du pied sur la marche. Étire en bas, monte le plus haut possible, tiens 1 seconde.'),
incl:S({s:[62,76],h:[92,106],f:[124,138],w:[66,30],g:'db',x:inc},{s:[62,76],h:[92,106],f:[124,138],w:[76,58],g:'db',x:inc},'pe tr de','Descends/Pousse',"Haut des pectoraux, triceps",2,'Dossier à 30°. Descends les haltères au niveau du haut des pectoraux, pousse en les rapprochant.'),
crow:S({s:[70,67],h:[62,109],f:[116,112],t:[118,100],w:[112,82],x:cr},{s:[58,65],h:[62,109],f:[116,112],t:[118,100],w:[74,90],x:cr},'la bi','Tire/Freine',"Dos, biceps",2.5,'Buste droit. Tire la poignée vers le ventre, serre les omoplates 1 seconde.'),
dips:S({s:[78,31],h:[76,75],f:[54,112],t:[46,118],w:[80,75],x:dip},{s:[85,56],h:[72,98],f:[48,130],t:[40,134],w:[80,75],x:dip},'pe tr','Descends/Pousse',"Pectoraux, triceps",2.5,'Buste un peu penché. Descends jusqu\'à l\'angle droit du coude, pas plus. Trop dur ? Machine assistée ou écarté poulie.'),
curl:S({...stand,e:[78,53],w:[84,78],g:'db'},{...stand,e:[78,53],w:[95,43],g:'db'},'bi fa','Monte/Freine',"Biceps",1,'Coudes collés au corps, sans balancer le buste. Descends en 2 à 3 secondes.'),
push:S({...stand,e:[78,53],w:[97,46],x:pu},{...stand,e:[78,53],w:[89,77],x:pu},'tr','Tends/Freine',"Triceps",2.5,'Coudes fixes contre les côtes. Tends complètement les bras, retiens la remontée.'),
hip:S({s:[42,93],h:[74,122],f:[110,138],w:[74,108],g:'plate',at:[78,110],x:ht},{s:[42,93],h:[86,92],f:[110,138],w:[82,82],g:'plate',at:[88,80],x:ht},'gl ha','Monte/Freine',"Fessiers, ischios",2.5,'Haut du dos sur le banc, mousse sur la barre. Monte jusqu\'à l\'alignement et serre les fessiers 1 seconde.'),
lunge:S({...stand,w:[82,79],g:'db'},{s:[79,60],h:[78,104],f:[104,138],f2:[40,132],w:[80,105],g:'db'},'qu gl','Descends/Pousse',"Quadriceps, fessiers",2,'Grand pas en avant, buste droit. Le genou arrière frôle le sol, pousse sur le talon avant.'),
abs:S({s:[42,129],h:[86,129],f:[122,137],w:[28,120],x:mat},{s:[53,104],h:[86,129],f:[122,137],w:[46,88],x:mat},'ab','Enroule/Freine',"Abdominaux",2.5,'Enroule le haut du dos en soufflant, bas du dos au sol. Ne tire pas sur la nuque.'),
face:S({s:[64,38],h:[62,80],f:[60,138],w:[107,32],x:fp},{s:[64,38],h:[62,80],f:[60,138],e:[43,36],w:[60,20],x:fp},'de tz','Tire/Freine',"Arrière d'épaule, trapèzes",2.5,'Corde à hauteur du visage. Tire vers le front, coudes hauts et écartés.'),
shrug:S({...F,n:46,bk:1,y:50,e:[25,71],w:[25,92]},{...F,n:46,bk:1,y:43,e:[25,62],w:[25,83]},'tz','Monte/Freine',"Trapèzes",2,'Bras tendus. Monte les épaules vers les oreilles, tiens 1 seconde, sans les rouler.')};
D.curlM=D.curl;
