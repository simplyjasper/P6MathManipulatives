/* Chapter 4: Angles. app.js runs this when the chapter opens. */
CHAPTERS[4]=site=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),seq=n=>Array.from({length:n},(_,i)=>i),one=a=>a[rnd(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b,gc=a=>a.reduce(gcd),sum=a=>a.reduce((x,y)=>x+y,0);
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`,rf=(a,b)=>{const g=gcd(a,b);a/=g;b/=g;return b===1?String(a):fr(a,b)};
/* 5/3 of something can also be a whole number of times */
const times=(a,b)=>a%b===0?(a===b?'equal to':`${a/b} times`):`${rf(a,b)} of`;
const pretty=s=>esc(s).replace(/(\d+)\/(\d+)/g,(m,a,b)=>fr(a,b)),cap1=s=>s[0].toUpperCase()+s.slice(1);
const rt=a=>a.join(' : '),simp=a=>a.map(x=>x/gc(a));
/* typed values */
const pN=s=>/^\s*\d{1,5}\s*$/.test(s)?+s:null,pR=s=>/^\s*\d{1,4}(\s*:\s*\d{1,4}){1,2}\s*$/.test(s)?s.split(':').map(Number):null,pF=s=>{const m=String(s).match(/^\s*(\d{1,3})\s*\/\s*(\d{1,3})\s*$/);return m?[+m[1],+m[2]]:null};

/* ---------- state ---------- */
let S={tool:'lin',step:0,blanks:false,speed:'normal',t:{},word:{ty:'trap',p:{}},quiz:{k:'mix',c:4,q:[]}};
const rv=new Set(),open=new Set();let bi=0,total=1,built='';
const T=s=>String(s).replace(/\{\{(.*?)\}\}/g,(m,v)=>{const i=bi++;return S.blanks&&!rv.has(i)?`<button class="reveal" data-rv="${i}" aria-label="Reveal">?</button>`:`<b class="res">${v}</b>`});
const Q='<span class="q">?</span>',q=(on,t)=>on&&!S.blanks?t:Q;
const top=(h,s)=>`<div class="top"><h1>${h}</h1><span>${s}</span></div>`;
const cap=(t,x,ck,fin)=>`<div class="cap ${fin?'fin':''}"><div><div class="ct">${T(t)}</div>${x?`<div class="cx">${T(x)}</div>`:''}${ck?`<div class="ck">${ck}</div>`:''}</div></div>`;
/* opens the next activity, or the next chapter */
const nxt=c=>{const x=site.next(slugOf());return x?`<a class="bigbtn ${c}" href="${x.href}">Next: ${x.label}</a>`:''};
const actions=(n,last='Start again')=>{total=n;return `<div class="actions"><button class="bigbtn" data-act="back" ${S.step===0?'disabled':''}>Back</button><div class="dots">${seq(n).map(i=>`<i class="${i<=S.step?'dt':''}"></i>`).join('')}</div>${S.step<n-1?'<button class="bigbtn primary" data-act="next">Next step</button>':last!=='Start again'||!site.next(slugOf())?`<button class="bigbtn primary" data-act="next">${last}</button>${nxt('')}`:'<button class="bigbtn" data-act="again">Start again</button>'+nxt('primary')}</div>`};
const story=(own,def)=>`<p class="story">${own&&own.trim()?pretty(own):def}</p>`;
const K=['ka','kb','kc'],BR=a=>a.map(x=>`{{${x}}}`).join(' : ');
/* keep a ratio on one line */
const nb=h=>h.replace(/(\d|▢) : (?=\d|▢)/g,'$1\u00a0:\u00a0');
const LX=(n,c)=>n.slice(0,c).join(' : ');

/* ---------- drawing ---------- */
/* ---------- figures, drawn to scale from their angles ---------- */
const RD=Math.PI/180,pol=(r,d,o=[0,0])=>[o[0]+r*Math.cos(d*RD),o[1]+r*Math.sin(d*RD)],dirOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/RD;
const mod=d=>((d%360)+360)%360,add2=(a,b)=>[a[0]+b[0],a[1]+b[1]],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
let FZ=null;
/* P: points; seg: ['AB',{t:ticks,p:arrows}]; ang: ['ABC',words,class,{rt,r}]; hi: shapes to bring forward; hs: single lines to bring forward; fill: [shape,class]; hd: points that can be dragged */
function fig({P,seg,ang=[],hi=[],hs=[],fill=[],hd=[],lab={},hide='',W=620,H=380,fs=24,ar=36,pad=40,cls='',alt='Figure',hc='#d6246e'}){
 const N=Object.keys(P),xs=N.map(k=>P[k][0]),ys=N.map(k=>P[k][1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const F=FZ||(()=>{const s=Math.min((W-2*pad)/(x1-x0||1),(H-2*pad)/(y1-y0||1));return {s,ox:pad-x0*s,oy:pad+y1*s,w:(x1-x0)*s+2*pad,h:(y1-y0)*s+2*pad}})();
 const X=p=>[F.ox+p[0]*F.s,F.oy-p[1]*F.s],f1=x=>+x.toFixed(1),pt=p=>X(p).map(f1).join(' '),on=hi.length||hs.length;
 const onEdge=(p,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return Math.abs(Math.hypot(p[0]-a[0],p[1]-a[1])+Math.hypot(p[0]-b[0],p[1]-b[1])-L)<1e-6*L+1e-9};
 const lit=s=>hs.includes(s)||hi.some(z=>[...z].some((c,i)=>{const a=P[c],b=P[z[(i+1)%z.length]];return onEdge(P[s[0]],a,b)&&onEdge(P[s[1]],a,b)}));
 let o='';
 for(const [z,k] of fill)o+=`<path class="${k}" d="M${[...z].map(c=>pt(P[c])).join('L')}Z"></path>`;
 for(const z of hi)o+=`<path class="gh" d="M${[...z].map(c=>pt(P[c])).join('L')}Z"></path>`;
 let lb='';
 for(const [v,t,k='ga',e={}] of ang){
  const V=P[v[1]],d1=dirOf(V,P[v[0]]),d2=dirOf(V,P[v[2]]);let s=mod(d1),w=mod(d2-d1);if(w>180){s=mod(d2);w=360-w}
  const r=e.r||(w<40?36+(40-w)*.9:36)*ar/36,sq=20*ar/36,c=X(V),q=(R,a)=>[f1(c[0]+R*Math.cos(a*RD)),f1(c[1]-R*Math.sin(a*RD))].join(' ');
  if(e.rt)o+=`<path class="gl ${k}" d="M${q(sq,s)}L${q(sq*Math.SQRT2,s+45)}L${q(sq,s+90)}L${q(0,0)}Z"></path>`;
  else o+=`<path class="gl ${k} ${e.pop?'pop':''}" d="M${q(0,0)}L${q(r,s)}A${f1(r)} ${f1(r)} 0 0 0 ${q(r,s+w)}Z"></path>`;
  if(t&&!(e.rt&&t==='90°')){const n=String(t).replace(/<[^>]+>/g,''),hq=/class="q"/.test(t),hw=fs*(n.length>1?.29*n.length-.1:.3),h2=Math.min(w/2,80)*RD,m=(s+w/2)*RD,al=hw*Math.abs(Math.cos(m))+fs*.4*Math.abs(Math.sin(m)),ac=hw*Math.abs(Math.sin(m))+fs*.4*Math.abs(Math.cos(m)),D=e.in?r*.62:Math.min(Math.max(r+al*.9+5,al*.7+(ac+3)/Math.tan(h2)),fs*6.5),L=q(D,s+w/2).split(' ');
   lb+=`<text class="gt ${hq?'gq':''}" x="${L[0]}" y="${L[1]}" font-size="${fs}">${n}</text>`}
 }
 for(const [s,e={}] of seg){const a=X(P[s[0]]),b=X(P[s[1]]),dm=on&&!lit(s),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=mid(a,b),col=dm?'#7d8494':on?hc:'#1b1d24';
  o+=`<path d="M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}" fill="none" stroke="${col}" stroke-width="${dm?2:3}" stroke-linecap="round" ${dm?'stroke-dasharray="7 7"':''}></path>`;
  const at=e.t&&e.p?-11:0;
  for(let i=0;i<(e.t||0);i++){const g=at+(i-(e.t-1)/2)*7,z=[m[0]+u[0]*g,m[1]+u[1]*g];o+=`<path d="M${f1(z[0]-u[1]*9)} ${f1(z[1]+u[0]*9)}L${f1(z[0]+u[1]*9)} ${f1(z[1]-u[0]*9)}" stroke="${col}" stroke-width="3" fill="none"></path>`}
  for(let i=0;i<(e.p||0);i++){const g=(at?11:0)+(i-(e.p-1)/2)*11+6,z=[m[0]+u[0]*g,m[1]+u[1]*g],bk=[z[0]-u[0]*13,z[1]-u[1]*13];o+=`<path d="M${z.map(f1).join(' ')}L${f1(bk[0]-u[1]*7)} ${f1(bk[1]+u[0]*7)}L${f1(bk[0]+u[1]*7)} ${f1(bk[1]-u[0]*7)}Z" fill="${col}"></path>`}}
 o+=lb;
 for(const k of N){if(hide.includes(k))continue;const R=seg.filter(([s])=>s.includes(k)).map(([s])=>mod(dirOf(P[k],P[s.replace(k,'')])));if(!R.length&&!lab[k])continue;
  let best=0,bd=-1;for(let a=0;a<360;a+=7.5){const d=Math.min(...R.map(r=>Math.min(mod(a-r),mod(r-a))));if(d>bd+.01){bd=d;best=a}}
  /* the middle of the widest gap, if several directions are equally good */
  if(R.length===1)best=mod(R[0]+180);const a=lab[k]??best,c=X(P[k]);
  o+=`<text class="gn" x="${f1(c[0]+fs*.84*Math.cos(a*RD))}" y="${f1(c[1]-fs*.84*Math.sin(a*RD))}" font-size="${f1(fs*.94)}">${k}</text>`}
 for(const k of hd){const c=X(P[k]);o+=`<g class="gd" data-h="${k}"><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="26" fill="transparent"></circle><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="11" fill="#0f6bd8" stroke="#fff" stroke-width="3"></circle></g>`}
 return `<svg class="geo ${cls}" viewBox="0 0 ${f1(F.w)} ${f1(F.h)}" data-tf="${[F.s,F.ox,F.oy,F.w,F.h].join(',')}" role="img" aria-label="${alt}">${o}</svg>`;
}
/* ---------- manipulatives ---------- */
const fm=x=>String(Math.round(x*10)/10),D=x=>fm(x)+'°',whl=x=>Math.abs(x-Math.round(x))<1e-9;
const lim=(x,a,b,n='each angle')=>!(x>=a)||x>b?`Use ${a} to ${b} for ${n}.`:'';
const AN={ga:'a',gb:'b',gc:'c'},gw=(a,b='')=>`<div class="gw ${b?'g2':''}"><div>${a}</div>${b?`<div>${b}</div>`:''}</div>`;
const DT='Drag a blue dot, or type whole numbers.';
/* two sides of a triangle and the angles at its base */
const apex=(a,b,w=6)=>{const h=w/(1/Math.tan(a*RD)+1/Math.tan(b*RD));return [h/Math.tan(a*RD),h]};
const kind=(a,b,c)=>{const s=new Set([a,b,c].map(x=>Math.round(x*10)));return [a,b,c].some(x=>x===90)?(s.size<3?'It is a right-angled isosceles triangle.':'It is a right-angled triangle.'):s.size===1?'It is an equilateral triangle.':s.size===2?'It is an isosceles triangle.':'No two angles are equal, so no two sides are equal.'};
const TL={
 lin:{l:'Angles on a line or at a point',slug:'angles-on-a-line',sub:'Drag a blue dot to turn a line',f:[['a','∠a','v'],['b','∠b','v']],d:{a:'65',b:'90'},tg:[['m','Show',[['line','On a straight line'],['pt','At a point']]]],dt:{m:'line'},tip:DT,
  ok:(v,X)=>lim(v.a,5,170)||lim(v.b,5,170)||(X.m==='line'?(v.a+v.b>175?'∠a and ∠b together must be less than 180°.':''):(v.a+v.b<185?'∠a and ∠b together must be more than 180°, so that ∠c is less than 180°.':'')),
  rnd:X=>X.m==='line'?(()=>{const a=rnd(20,110);return {a:String(a),b:String(rnd(20,160-a))}})():{a:String(rnd(60,165)),b:String(rnd(60,165))},
  drag(h,[x,y],v,X){const g=mod(Math.atan2(y,x)/RD);if(X.m==='line'){const c=g>270?0:Math.min(g,180);return h==='P'?{a:180-c,b:Math.max(5,v.a+v.b-(180-c))}:{a:v.a,b:180-v.a-c}}return h==='Q'?{a:mod(150-g),b:v.b+v.a-mod(150-g)}:{a:v.a,b:mod(150-v.a-g)}},
  draw(v,n,X){const {a,b}=v,L=X.m==='line',tot=L?180:360,c=tot-a-b,st=S.step=clamp(S.step,0,2);
   const h=[cap(L?'AB is a straight line. Find ∠c.':'Find ∠c.',L?'What do the angles on a straight line add up to?':'What do the angles at a point add up to?'),cap(`∠a + ∠b + ∠c = {{${tot}°}}`,L?'The sum of angles on a straight line is 180°. That is half a turn.':'The sum of angles at a point is 360°. That is one full turn.'),cap(`∠c = ${tot}° − ${D(a)} − ${D(b)} = {{${D(c)}}}`,'',`Check: ${D(a)} + ${D(b)} + ${D(c)} = ${tot}°`)][st];
   const cc=st===2?q(1,D(c)):'c',O=[0,0],G=L?fig({P:{A:[-5,0],B:[5,0],O,P:pol(4.4,180-a),Q:pol(4.4,180-a-b)},seg:[['AO'],['OB'],['OP'],['OQ']],ang:[['AOP',D(a),'ga',{rt:a===90}],['POQ',D(b),'gb',{rt:b===90}],['QOB',cc,'gc',{rt:c===90&&st===2,r:46}]],hide:'PQ',lab:{O:270},hd:['P','Q'],H:360}):fig({P:{P:pol(3.6,150),Q:pol(3.6,150-a),R:pol(3.6,150-a-b),O},seg:[['OP'],['OQ'],['OR']],ang:[['POQ',D(a),'ga',{rt:a===90}],['QOR',D(b),'gb',{rt:b===90}],['ROP',cc,'gc',{r:46}]],hide:'PQRO',hd:['Q','R'],H:400,W:560});
   return h+gw(G)+'|3'}},
 crs:{l:'Vertically opposite angles',slug:'vertically-opposite-angles',sub:'Two straight lines that cross',f:[['a','∠AOC','v']],d:{a:'52'},tip:DT,ok:v=>lim(v.a,10,170,'the angle'),rnd:()=>({a:String(rnd(20,160))}),
  drag:(h,[x,y],v)=>({a:h==='D'?mod(Math.atan2(y,x)/RD):mod(180-Math.atan2(-y,-x)/RD)}),
  draw(v){const a=v.a,st=S.step=clamp(S.step,0,3),dd=pol(4.4,a);
   const h=[cap('AB and CD are straight lines. Find ∠x and ∠y.','The two lines cross at O.'),cap(`∠x = {{${D(a)}}}`,'Vertically opposite angles are equal.'),cap(`∠y = 180° − ${D(a)} = {{${D(180-a)}}}`,'∠AOC and ∠y are on the straight line CD.'),cap('Why are vertically opposite angles equal?',`${D(a)} + ∠y = 180° and ∠x + ∠y = 180°. So ∠x must also be {{${D(a)}}}.`)][st];
   return h+gw(fig({P:{A:[-4.6,0],B:[4.6,0],C:pol(4.4,180+a),D:dd,O:[0,0]},seg:[['AO'],['OB'],['OC'],['OD']],ang:[['AOC',D(a),'ga'],['BOD',st>=1?q(1,D(a)):'x','gb'],['AOD',st>=2?q(1,D(180-a)):'y','gc',{r:44}]],hs:st===2?['OC','OD']:[],lab:{O:a<90?mod(a/2+270+0):mod(270-(180-a)/2)},hd:['D'],H:400}))+'|4'}},
 tri:{l:'Angles in a triangle',slug:'angles-in-a-triangle',sub:'Move the three corners onto a line',f:[['a','∠a','v'],['b','∠b','v']],d:{a:'62',b:'47'},tip:DT+' Type 90 for a right-angled triangle.',ok:v=>lim(v.a,10,150)||lim(v.b,10,150)||(v.a+v.b>165?'∠a and ∠b together must be 165° or less.':''),rnd:()=>{const a=one([90,rnd(25,120)]);return {a:String(a),b:String(rnd(20,150-a))}},
  drag:(h,[x,y])=>y<.2?null:({a:mod(Math.atan2(y,x)/RD),b:mod(Math.atan2(y,6-x)/RD)}),
  draw(v){const {a,b}=v,c=180-a-b,st=S.step=clamp(S.step,0,3),cc=st===3?q(1,D(c)):'c';
   const h=[cap('Find ∠c.','What do the three angles in a triangle add up to?'),cap('The three corners fit on a straight line.','Drag the blue dot. Do they still fit?'),cap(`∠a + ∠b + ∠c = {{180°}}`,'The sum of angles in a triangle is 180°.'),cap(`∠c = 180° − ${D(a)} − ${D(b)} = {{${D(c)}}}`,kind(a,b,c),a===90||b===90?`The other two angles add up to 90°, so ∠c = 90° − ${D(a===90?b:a)} is quicker.`:'')][st];
   const G=fig({P:{A:[0,0],B:[6,0],C:apex(a,b)},seg:[['AB'],['BC'],['CA']],ang:[['BAC',D(a),'ga',{rt:a===90}],['ABC',D(b),'gb',{rt:b===90}],['ACB',cc,'gc',{rt:c===90&&st===3}]],hd:['C'],lab:{C:90,A:200,B:340},W:st?520:620,H:380}),O=[0,0];
   if(!st)return h+gw(G)+'|4';const z=FZ;FZ=null;
   const L=fig({P:{A:[-3,0],B:[3,0],O,P:pol(2.6,180-a),Q:pol(2.6,b)},seg:[['AO'],['OB'],['OP'],['OQ']],ang:[['AOP','a','ga',{r:92,in:1,pop:1}],['POQ','c','gc',{r:92,in:1,pop:1}],['QOB','b','gb',{r:92,in:1,pop:1}]],hide:'ABOPQ',W:400,H:300,pad:20});FZ=z;return h+gw(G,L)+'|4'}},
 iso:{l:'Isosceles triangle',slug:'isosceles-triangle',sub:'Equal sides, equal angles',f:[['x','Angle we know','v']],d:{x:'48'},tg:[['m','We know',[['top','The top angle'],['base','A base angle']]]],dt:{m:'top'},tip:DT+' Type 60 for an equilateral triangle.',
  ok:(v,X)=>X.m==='top'?lim(v.x,10,150,'the top angle')||(v.x%2?'Use an even number, so that the base angles are whole numbers.':''):lim(v.x,15,85,'a base angle'),rnd:X=>({x:String(X.m==='top'?rnd(16,65)*2:rnd(25,74))}),
  drag:(h,[x,y],v,X)=>{const b=Math.round(Math.atan2(y,3)/RD);return {x:X.m==='top'?180-2*b:b}},
  draw(v,n,X){const tp=X.m==='top',t=tp?v.x:180-2*v.x,b=(180-t)/2,st=S.step=clamp(S.step,0,3);
   const h=[cap(`AB = AC. Find ${tp?'∠p and ∠q':'∠q and ∠r'}.`,'The marks show the equal sides.'),cap(tp?'∠p = ∠q':`∠q = {{${D(b)}}}`,'The angles opposite the equal sides are equal.'),tp?cap(`180° − ${D(t)} = {{${D(180-t)}}}`,'∠p and ∠q share this equally.'):cap(`∠r = 180° − ${D(b)} − ${D(b)} = {{${D(t)}}}`,'The sum of angles in a triangle is 180°.'),tp?cap(`∠p = ∠q = ${D(180-t)} ÷ 2 = {{${D(b)}}}`,t===60?'All three angles are 60°, so it is an equilateral triangle.':'',`Check: ${D(t)} + ${D(b)} + ${D(b)} = 180°`):cap(t===60?'It is an equilateral triangle.':`∠r is ${t<90?'an acute':t===90?'a right':'an obtuse'} angle.`,`Check: ${D(b)} + ${D(b)} + ${D(t)} = 180°`)][st];
   const lp=tp?(st===3?q(1,D(b)):'p'):D(b),lq=tp?(st===3?q(1,D(b)):'q'):(st>=1?q(1,D(b)):'q'),lt=tp?D(t):(st>=2?q(1,D(t)):'r');
   return h+gw(fig({P:{A:[3,3*Math.tan(b*RD)],B:[0,0],C:[6,0]},seg:[['AB',{t:1}],['AC',{t:1}],['BC']],ang:[['BAC',lt,'gc',{rt:t===90&&(tp||st>=2)}],['ABC',lp,'ga'],['ACB',lq,'ga']],hs:st===1?['AB','AC']:[],hd:['A'],lab:{A:90,B:200,C:340}}))+'|4'}},
 par:{l:'Parallelogram and rhombus',slug:'parallelogram-and-rhombus',sub:'Parallel sides and opposite angles',f:[['a','∠DAB','v']],d:{a:'64'},tg:[['m','Shape',[['par','Parallelogram'],['rho','Rhombus']]]],dt:{m:'par'},tip:DT,ok:v=>lim(v.a,20,160,'∠DAB'),rnd:()=>({a:String(rnd(15,75)*2)}),drag:(h,[x,y])=>y<.1?null:({a:Math.atan2(y,x)/RD}),
  draw(v,n,X){const a=v.a,R=X.m==='rho',w=R?4:5.2,l=R?4:3.2,N=R?5:4,st=S.step=clamp(S.step,0,N-1),e=180-a,DD=pol(l,a),nm=R?'rhombus':'parallelogram';
   const h=[cap(`ABCD is a ${nm}. ∠DAB = ${D(a)}. Find the other angles.`,R?'All 4 sides are equal. Opposite sides are parallel.':'Opposite sides are equal and parallel.'),cap(`∠ADC = 180° − ${D(a)} = {{${D(e)}}}`,'∠DAB and ∠ADC are between a pair of parallel sides, so they add up to 180°.'),cap(`∠BCD = ∠DAB = {{${D(a)}}} &nbsp; ∠ABC = ∠ADC = {{${D(e)}}}`,`The opposite angles of a ${nm} are equal.`),cap(`${D(a)} + ${D(e)} + ${D(a)} + ${D(e)} = {{360°}}`,'The sum of angles in a 4-sided figure is 360°.'),cap(`∠ABD = (180° − ${D(a)}) ÷ 2 = {{${D(e/2)}}}`,'AB = AD, so the diagonal BD makes two isosceles triangles.')][st];
   const s={t:1,p:1},s2=R?{t:1,p:2}:{t:2,p:2},dg=st===4,G=fig({P:{A:[0,0],B:[w,0],C:[w+DD[0],DD[1]],D:DD},seg:[['AB',s2],['DC',s2],['AD',s],['BC',s],...(dg?[['BD']]:[])],ang:dg?[['DAB',D(a),'ga',{rt:a===90}],['ABD',q(1,D(e/2)),'gb'],['ADB',q(1,D(e/2)),'gb']]:[['DAB',D(a),'ga',{rt:a===90}],['ADC',st>=1?q(1,D(e)):'?','gb'],['BCD',st>=2?q(1,D(a)):'?','ga'],['ABC',st>=2?q(1,D(e)):'?','gb']],hs:st===1?['AB','DC']:[],hi:dg?['ABD']:[],hd:['D']});
   return h+gw(G)+'|'+N}},
 trp:{l:'Trapezium',slug:'trapezium',sub:'One pair of parallel sides',f:[['a','∠DAB','v'],['b','∠ABC','v']],d:{a:'68',b:'54'},tip:DT,
  ok:v=>{const e=lim(v.a,25,140)||lim(v.b,25,140);if(e)return e;const t=7-2.8/Math.tan(v.a*RD)-2.8/Math.tan(v.b*RD);return t<.8?'The slanted sides would meet. Use larger angles.':t>12?'Use smaller angles.':v.a+v.b===180?'Then the slanted sides are parallel too. Change one angle.':''},rnd:()=>({a:String(rnd(45,115)),b:String(rnd(45,115))}),
  drag:(h,[x,y],v)=>h==='D'?{a:Math.atan2(2.8,x)/RD,b:v.b}:{a:v.a,b:Math.atan2(2.8,7-x)/RD},
  draw(v){const {a,b}=v,st=S.step=clamp(S.step,0,3),H=2.8;
   const h=[cap('ABCD is a trapezium. Find ∠BCD and ∠ADC.','The arrows show the parallel sides, AB and DC.'),cap(`∠ADC = 180° − ${D(a)} = {{${D(180-a)}}}`,'∠DAB and ∠ADC are between the parallel sides, on the line AD.'),cap(`∠BCD = 180° − ${D(b)} = {{${D(180-b)}}}`,'∠ABC and ∠BCD are between the parallel sides, on the line BC.'),cap(`${D(a)} + ${D(b)} + ${D(180-b)} + ${D(180-a)} = {{360°}}`,'Opposite angles of a trapezium do not have to be equal.')][st];
   return h+gw(fig({P:{A:[0,0],B:[7,0],C:[7-H/Math.tan(b*RD),H],D:[H/Math.tan(a*RD),H]},seg:[['AB',{p:1}],['DC',{p:1}],['AD'],['BC']],ang:[['DAB',D(a),'ga',{rt:a===90}],['ADC',st>=1?q(1,D(180-a)):'?','ga'],['ABC',D(b),'gb',{rt:b===90}],['BCD',st>=2?q(1,D(180-b)):'?','gb']],hs:st===1?['AB','DC','AD']:st===2?['AB','DC','BC']:[],hd:['D','C']}))+'|4'}},
 pol:{l:'Angles in polygons',slug:'angles-in-polygons',sub:'Cut the figure into triangles',f:[['n','Number of sides','n']],d:{n:'5'},tip:'Type 3 to 10 sides.',ok:v=>v.n<3||v.n>10?'Use 3 to 10 sides.':'',rnd:()=>({n:String(rnd(4,10))}),
  draw(v){const n=v.n,st=S.step=clamp(S.step,0,4),L='ABCDEFGHJK'.slice(0,n),P={};[...L].forEach((k,i)=>P[k]=pol(3,90+360/n*(i+(n%2?0:.5))));const s=180*(n-2),e=s/n,ex=whl(e*10);
   const h=[cap(`What is the sum of angles in a ${n}-sided figure?`,'Which figure has a sum of angles that we know?'),cap(`We can cut it into {{${n-2}}} triangle${n===3?'':'s'}.`,'Draw lines from one corner to the other corners.'),cap(`180° × ${n-2} = {{${s}°}}`,`The sum of angles in a ${n}-sided figure is ${S.blanks?'?':s+'°'}.`),cap(`(${n} − 2) × 180° = {{${s}°}}`,`${n} sides give ${n} − 2 = ${n-2} triangle${n===3?'':'s'}. This works for any number of sides.`),cap(`Each angle = ${s}° ÷ ${n} ${ex?'=':'≈'} {{${D(e)}}}`,'This is only for a figure with all its sides and angles equal.')][st];
   return h+gw(fig({P,seg:[...L].map((k,i)=>[k+L[(i+1)%n],st===4?{t:1}:{}]).concat(st>=1&&st<4?seq(Math.max(0,n-3)).map(i=>[L[0]+L[i+2]]):[]),fill:st>=1&&st<4?seq(n-2).map(i=>[L[0]+L[i+1]+L[i+2],['ga','gb','gc','gg'][i%4]+' '+(st===1?'pop':'')]):[],ang:st===4?[...L].map((k,i)=>[L[(i+n-1)%n]+k+L[(i+1)%n],i===0?q(1,D(e)):'','ga']):[],W:460,H:400,pad:34}))+'|5'}}
};
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,3}\s*°?\s*$/.test(s)?parseInt(s):null;
const P1={n:pN,v:pV},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=(t.nm||[]).map(([k,,d])=>esc((X.n[k]||'').trim()||d)),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- figures that need several steps ---------- */
const evn=(x,n)=>x%2?`Use an even number for ${n}, so that the answers are whole numbers.`:'';
const TY={
 trap:{l:'Trapezium with an isosceles triangle',f:[['t','∠BED','v']],d:{t:'128'},ok:v=>lim(v.t,105,150,'∠BED'),rnd:()=>({t:String(rnd(105,150))}),
  b:v=>{const t=v.t,k=180-t,c=180-2*k,E=[1.2,0],B=pol(4,k,E);return {s:`ABCD is a trapezium and BE = BC. ∠BED = ${D(t)}. Find ∠ABE and ∠EBC.`,P:{A:[.7,B[1]],B,C:[1.2+8*Math.cos(k*RD),0],D:[0,0],E},seg:[['AB',{p:1}],['DE'],['EC',{p:1}],['AD'],['BE',{t:1}],['BC',{t:1}]],g:[['BED',t]],f:['ABE','EBC'],
   st:[{hi:['ABED'],n:[['ABE',k]],w:'AB and DC are parallel, so the two angles between them add up to 180°.',e:`∠ABE = 180° − ${D(t)} = {{${D(k)}}}`},{hs:['DE','EC','BE'],n:[['BEC',k]],w:'DEC is a straight line.',e:`∠BEC = 180° − ${D(t)} = {{${D(k)}}}`},{hi:['BEC'],n:[['BCE',k]],w:'BE = BC, so triangle BEC is isosceles.',e:`∠BCE = ∠BEC = {{${D(k)}}}`},{hi:['BEC'],n:[['EBC',c]],w:'The sum of angles in a triangle is 180°.',e:`∠EBC = 180° − ${D(k)} − ${D(k)} = {{${D(c)}}}`}]}}},
 rhl:{l:'Rhombus with a diagonal',f:[['w','∠ABC','v'],['f','∠DFE','v']],d:{w:'100',f:'62'},ok:v=>lim(v.w,76,120,'∠ABC')||evn(v.w,'∠ABC')||(v.f<(180-v.w)/2+12||v.f>90?`Use ${Math.ceil((180-v.w)/2)+12} to 90 for ∠DFE.`:''),rnd:()=>{const w=rnd(40,58)*2;return {w:String(w),f:String(rnd((180-w)/2+14,85))}},
  b:v=>{const {w,f}=v,k=(180-w)/2,m=180-f,x=f-k,D0=[0,0],C=[5,0],A=pol(5,w),B=add2(A,C),AC=Math.hypot(A[0]-5,A[1]);let r=.62*AC;if(r*Math.sin(x*RD)/Math.sin(m*RD)>3)r=3*Math.sin(m*RD)/Math.sin(x*RD);const F=[5-r*Math.sin(x*RD)/Math.sin(m*RD),0],E=[5+(A[0]-5)*r/AC,A[1]*r/AC];
   return {s:`ABCD is a rhombus. AEC and DFC are straight lines. ∠ABC = ${D(w)} and ∠DFE = ${D(f)}. Find ∠AEF.`,P:{A,B,C,D:D0,E,F},seg:[['AB',{t:1}],['BC',{t:1}],['DF'],['FC'],['AD',{t:1}],['AE'],['EC'],['EF']],g:[['ABC',w],['DFE',f]],f:['AEF'],
   st:[{hi:['ABCD'],n:[['ADC',w]],w:'Opposite angles of a rhombus are equal.',e:`∠ADC = ∠ABC = {{${D(w)}}}`},{hi:['ADC'],n:[['ACD',k]],w:'AD = DC, so triangle ADC is isosceles.',e:`∠ACD = (180° − ${D(w)}) ÷ 2 = {{${D(k)}}}`},{hs:['DF','FC','EF'],n:[['EFC',m]],w:'DFC is a straight line.',e:`∠EFC = 180° − ${D(f)} = {{${D(m)}}}`},{hi:['EFC'],n:[['FEC',x]],w:'The sum of angles in a triangle is 180°.',e:`∠FEC = 180° − ${D(m)} − ${D(k)} = {{${D(x)}}}`},{hs:['AE','EC','EF'],n:[['AEF',180-x]],w:'AEC is a straight line.',e:`∠AEF = 180° − ${D(x)} = {{${D(180-x)}}}`}]}}},
 rhk:{l:'Isosceles triangle in a rhombus',f:[['a','∠BAD','v'],['e','∠BED','v']],d:{a:'50',e:'78'},ok:v=>lim(v.a,30,90,'∠BAD')||evn(v.a,'∠BAD')||evn(v.e,'∠BED')||(v.e<v.a+16||v.e>140?`Use ${v.a+16} to 140 for ∠BED.`:''),rnd:()=>{const a=rnd(20,35)*2;return {a:String(a),e:String(a+rnd(10,22)*2)}},
  b:v=>{const {a,e}=v,p=(180-a)/2,r=(180-e)/2,x=2/Math.tan(a/2*RD);return {s:`ABCD is a rhombus and BE = ED. ∠BAD = ${D(a)} and ∠BED = ${D(e)}. Find ∠EDC.`,P:{A:[-x,0],B:[0,2],C:[x,0],D:[0,-2],E:[2/Math.tan(e/2*RD),0]},seg:[['AB',{t:1}],['BC',{t:1}],['DC',{t:1}],['AD',{t:1}],['BD'],['BE',{t:2}],['DE',{t:2}]],g:[['BAD',a],['BED',e]],f:['EDC'],lab:{E:0},
   st:[{hi:['ABCD'],n:[['BCD',a]],w:'Opposite angles of a rhombus are equal.',e:`∠BCD = ∠BAD = {{${D(a)}}}`},{hi:['BCD'],n:[['BDC',p,1]],w:'BC = DC, so triangle BCD is isosceles.',e:`∠BDC = (180° − ${D(a)}) ÷ 2 = {{${D(p)}}}`},{hi:['BED'],n:[['BDE',r]],w:'BE = ED, so triangle BED is isosceles.',e:`∠BDE = (180° − ${D(e)}) ÷ 2 = {{${D(r)}}}`},{hi:['EDC'],n:[['EDC',p-r]],w:'∠EDC is what is left of ∠BDC.',e:`∠EDC = ${D(p)} − ${D(r)} = {{${D(p-r)}}}`}]}}},
 sq:{l:'Triangles in a square',f:[['x','∠DAF','v']],d:{x:'28'},ok:v=>lim(v.x,12,35,'∠DAF'),rnd:()=>({x:String(rnd(12,35))}),
  b:v=>{const x=v.x,t=4*Math.tan(x*RD),j=45+x;return {s:`ABCD is a square. AE = AF, EC = FC and ∠DAF = ${D(x)}. Find ∠AEF.`,P:{A:[0,4],B:[4,4],C:[4,0],D:[0,0],E:[4,4-t],F:[t,0]},seg:[['AB'],['BE'],['EC',{t:2}],['DF'],['FC',{t:2}],['AD'],['AF',{t:1}],['AE',{t:1}],['EF']],g:[['DAF',x]],rt:['ADF','ECF','ABE','DAB'],f:['AEF'],
   st:[{hi:['ECF'],n:[['EFC',45]],w:'EC = FC and ∠ECF = 90°.',e:`∠EFC = (180° − 90°) ÷ 2 = {{45°}}`},{hi:['ADF'],n:[['AFD',90-x]],w:'∠ADF = 90°. It is an angle of the square.',e:`∠AFD = 180° − 90° − ${D(x)} = {{${D(90-x)}}}`},{hs:['DF','FC','AF','EF'],n:[['AFE',j]],w:'DFC is a straight line.',e:`∠AFE = 180° − ${D(90-x)} − 45° = {{${D(j)}}}`},{hi:['AEF'],n:[['AEF',j]],w:'AE = AF, so triangle AEF is isosceles.',e:`∠AEF = ∠AFE = {{${D(j)}}}`},{alt:1,hi:['AEF'],keep:1,w:`<b>Another way:</b> the figure is symmetrical, so ∠EAB is also ${D(x)}.`,e:`∠FAE = 90° − ${D(x)} − ${D(x)} = {{${D(90-2*x)}}}<br>∠AEF = (180° − ${D(90-2*x)}) ÷ 2 = {{${D(j)}}}`}]}}},
 req:{l:'Rhombus and equilateral triangle',f:[['c','∠BCD','v']],d:{c:'36'},ok:v=>lim(v.c,10,44,'∠BCD')||evn(v.c,'∠BCD'),rnd:()=>({c:String(rnd(5,22)*2)}),
  b:v=>{const c=v.c,A=[-4,0],C=pol(4,-c),m=180-c,z=120+c;return {s:`ABCD is a rhombus and BEC is an equilateral triangle. ∠BCD = ${D(c)}. Find ∠AEB.`,P:{A,B:[0,0],C,D:add2(A,C),E:pol(4,60-c)},seg:[['AB',{t:1}],['BC',{t:1}],['DC',{t:1}],['AD',{t:1}],['BE',{t:1}],['EC',{t:1}],['AE']],g:[['BCD',c]],f:['AEB'],lab:{B:z/2+60-c+0},
   st:[{hs:['AB','DC','BC'],n:[['ABC',m]],w:'AB and DC are parallel, so the two angles between them add up to 180°.',e:`∠ABC = 180° − ${D(c)} = {{${D(m)}}}`},{hi:['BEC'],n:[['EBC',60]],w:'Triangle BEC is equilateral.',e:'∠EBC = {{60°}}'},{hs:['AB','BC','BE'],n:[['ABE',z]],w:'The sum of angles at a point is 360°.',e:`∠ABE = 360° − ${D(m)} − 60° = {{${D(z)}}}`},{hi:['ABE'],n:[['AEB',(180-z)/2]],w:'AB = BC = BE, so triangle ABE is isosceles.',e:`∠AEB = (180° − ${D(z)}) ÷ 2 = {{${D((180-z)/2)}}}`}]}}},
 sum:{l:'Parallelogram in a trapezium',f:[['b','∠CBE','v'],['d','∠EDA','v']],d:{b:'42',d:'70'},ok:v=>lim(v.b,32,65,'∠CBE')||lim(v.d,35,110,'∠EDA')||(v.b+v.d>150||v.b+v.d<85?'∠CBE and ∠EDA together must be from 85° to 150°.':''),rnd:()=>({b:String(rnd(34,60)),d:String(rnd(45,95))}),
  b:v=>{const {b,d}=v,y=2*Math.tan(b*RD),E=[2,y];return {s:`ABCD is a trapezium, EBCD is a parallelogram and ED = EC. ∠CBE = ${D(b)} and ∠EDA = ${D(d)}. Find ∠BCE and ∠DAE.`,P:{A:[y/Math.tan((b+d)*RD),y],B:[6,y],C:[4,0],D:[0,0],E},seg:[['AE',{p:1}],['EB'],['BC'],['DC',{p:1}],['AD'],['ED',{t:1}],['EC',{t:1}]],g:[['CBE',b],['EDA',d]],f:['BCE','DAE'],
   st:[{hi:['EBCD'],n:[['EDC',b]],w:'Opposite angles of a parallelogram are equal.',e:`∠EDC = ∠CBE = {{${D(b)}}}`},{hi:['EDC'],n:[['ECD',b]],w:'ED = EC, so triangle EDC is isosceles.',e:`∠ECD = ∠EDC = {{${D(b)}}}`},{hi:['EBCD'],n:[['BCE',180-2*b]],w:'EB and DC are parallel, so ∠CBE and ∠BCD add up to 180°.',e:`∠BCE = 180° − ${D(b)} − ${D(b)} = {{${D(180-2*b)}}}`},{hs:['AE','EB','DC','AD'],n:[['DAE',180-b-d]],w:'AB and DC are parallel, so ∠DAE and ∠ADC add up to 180°.',e:`∠DAE = 180° − ${D(b)} − ${D(d)} = {{${D(180-b-d)}}}`}]}}},
 rgt:{l:'Right-angled triangles',f:[['q','∠ADC','v']],d:{q:'104'},ok:v=>lim(v.q,100,136,'∠ADC')||evn(v.q,'∠ADC'),rnd:()=>({q:String(rnd(50,68)*2)}),
  b:v=>{const z=v.q,k=(180-z)/2,A=pol(4,180-z),h=1.5;return {s:`CDB, BAE and CAF are straight lines. ∠ABC and ∠AEF are right angles. AD = CD and ∠ADC = ${D(z)}. Find ∠DAB and ∠FAE.`,P:{A,B:[A[0],0],C:[-4,0],D:[0,0],E:[A[0],A[1]+h],F:[A[0]+h/Math.tan(k*RD),A[1]+h]},seg:[['CD',{t:1}],['DB'],['AB'],['AE'],['AC'],['AF'],['AD',{t:1}],['EF']],g:[['ADC',z]],rt:['ABD','AEF'],f:['DAB','FAE'],
   st:[{hs:['CD','DB','AD'],n:[['ADB',180-z]],w:'CDB is a straight line.',e:`∠ADB = 180° − ${D(z)} = {{${D(180-z)}}}`},{hi:['ADB'],n:[['DAB',z-90]],w:'Triangle ADB is right-angled.',e:`∠DAB = 90° − ${D(180-z)} = {{${D(z-90)}}}`},{hi:['ADC'],n:[['CAD',k]],w:'AD = CD, so triangle ADC is isosceles.',e:`∠CAD = (180° − ${D(z)}) ÷ 2 = {{${D(k)}}}`},{hs:['AC','AF','AB','AE'],n:[['FAE',k+z-90]],w:'∠FAE and ∠CAB are vertically opposite angles.',e:`∠FAE = ${D(k)} + ${D(z-90)} = {{${D(k+z-90)}}}`}]}}},
 chk:{l:'Is it a parallelogram?',f:[['p','∠ADE','v'],['e','∠DEC','v'],['b','∠ABC','v']],d:{p:'58',e:'84',b:'104'},ok:v=>lim(v.p,30,80,'∠ADE')||lim(v.e,60,110,'∠DEC')||evn(v.e,'∠DEC')||lim(v.b,60,150,'∠ABC')||(v.p+(180-v.e)/2>130?'∠ADC would be too large. Use a smaller ∠ADE.':''),rnd:()=>{const p=rnd(45,70),e=rnd(35,50)*2,t=p+(180-e)/2;return {p:String(p),e:String(e),b:String(t+one([-3,-2,-1,1,2,3,0]))}},
  b:v=>{const {p,e,b}=v,k=(180-e)/2,t=p+k,A=pol(2,t),same=t===b;return {s:`DE = EC. ∠ADE = ${D(p)}, ∠DEC = ${D(e)} and ∠ABC = ${D(b)}. Can ABCD be a parallelogram?`,P:{A,B:add2(A,[5.4,0]),C:[5.4,0],D:[0,0],E:[2.7,2.7*Math.tan(k*RD)]},seg:[['AB'],['BC'],['DC'],['AD'],['DE',{t:1}],['EC',{t:1}]],g:[['ADE',p],['DEC',e],['ABC',b]],f:[],note:'The figure is not drawn to scale.',
   st:[{hi:['DEC'],n:[['EDC',k]],w:'DE = EC, so triangle DEC is isosceles.',e:`∠EDC = (180° − ${D(e)}) ÷ 2 = {{${D(k)}}}`},{hi:['ABCD'],n:[],w:'∠ADC is made up of ∠ADE and ∠EDC.',e:`∠ADC = ${D(p)} + ${D(k)} = {{${D(t)}}}`},{hi:['ABCD'],n:[],w:'Opposite angles of a parallelogram are equal.',e:same?`∠ADC = ∠ABC = ${D(b)}<br>{{Yes, it can be a parallelogram.}}`:`∠ADC = ${D(t)}, but ∠ABC = ${D(b)}<br>{{No, it is not a parallelogram.}}`,x:same?'One pair of equal opposite angles is not enough to prove it. The sides must be parallel too.':''}]}}}
};
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='trap';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:{}}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],X=Y.b(vals(Y.f,P.v)),N=X.st.length+1,st=S.step=clamp(S.step,0,N-1),z=X.st[st-1],key=s=>s[1]+[s[0],s[2]].sort().join(''),got=new Map();
 X.g.forEach(([s,x])=>got.set(key(s),[s,D(x),'ga']));
 X.st.slice(0,st).forEach((c,i)=>c.n?.forEach(([s,x])=>{const now=i===st-1;got.set(key(s),[s,now?q(1,D(x)):D(x),now?'gb':'gk'])}));
 X.f.forEach(s=>{if(!got.has(key(s)))got.set(key(s),[s,Q,'gc'])});
 /* an angle that holds a smaller one gets a wider arc, so that both can be read */
 const A=[...got.values()],sz=s=>{const V=X.P[s[1]],w=mod(dirOf(V,X.P[s[2]])-dirOf(V,X.P[s[0]]));return Math.min(w,360-w)};
 const big=A.filter(([s])=>A.some(([t])=>t!==s&&t[1]===s[1]&&sz(t)<sz(s)-.01&&[0,2].some(i=>[0,2].some(j=>Math.abs(mod(dirOf(X.P[s[1]],X.P[s[i]])-dirOf(X.P[s[1]],X.P[t[j]])+180)-180)<.01))&&inside(X.P,t,s)));
 const ang=A.sort((a,b)=>sz(b[0])-sz(a[0])).filter(a=>!big.includes(a)||a[2]==='gb'||a[2]==='gc').map(([s,t,k])=>[s,t,k,{}]).concat((X.rt||[]).filter(s=>!A.some(([t])=>key(t)===key(s))).map(s=>[s,'','gn0',{rt:1}]));
 const F=fig({P:X.P,seg:X.seg,ang,hi:z?.hi||[],hs:z?.hs||[],lab:X.lab||{},W:640,H:430});
 const wl=X.st.slice(0,st).map((c,i)=>`<div class="stp ${i===st-1?'now':''}"><span>${c.w}</span><b>${i===st-1?T(c.e):c.e.replace(/\{\{(.*?)\}\}/g,'$1')}</b>${c.x&&i===st-1?`<small>${c.x}</small>`:''}</div>`).join('');
 stage.innerHTML=nb(top('Many-step figures',Y.l)+`<div class="fitw"><p class="story">${X.s}</p><div class="gw g2 wk3"><div>${F}${X.note?`<p class="nts">${X.note}</p>`:''}</div><div class="stps">${wl||'<div class="think">What do we know? Which shape can we use first?</div>'}</div></div></div>`+actions(N));
}
const inside=(P,t,s)=>{const V=P[s[1]],a=dirOf(V,P[s[0]]),b=dirOf(V,P[s[2]]);let w=mod(b-a),o=a;if(w>180){o=b;w=360-w}return [0,2].every(i=>{const d=mod(dirOf(V,P[t[i]])-o);return d<w+.01||d>359.99})};
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['line','pt','tri','iso','par']);const o={W:420,H:230,fs:31,pad:36,hide:'ABCDOPQR'},O=[0,0];
 if(k==='line'){const a=rnd(25,130),b=180-a;return [fig({...o,P:{A:[-4,0],B:[4,0],O,P:pol(3,b)},seg:[['AO'],['OB'],['OP']],ang:[['AOP',D(a),'ga',{rt:a===90}],['POB','?','gc']]}),D(b)]}
 if(k==='pt'){const a=rnd(90,160),b=rnd(Math.max(40,200-a),160),c=360-a-b;return [fig({...o,H:260,P:{P:pol(3,160),Q:pol(3,160-a),R:pol(3,160-a-b),O},seg:[['OP'],['OQ'],['OR']],ang:[['POQ',D(a),'ga',{rt:a===90}],['QOR',D(b),'gb',{rt:b===90}],['ROP','?','gc']]}),D(c)]}
 if(k==='tri'){const a=one([90,rnd(35,100)]),b=rnd(30,145-a),c=180-a-b;return [fig({...o,P:{A:O,B:[6,0],C:apex(a,b)},seg:[['AB'],['BC'],['CA']],ang:[['BAC',D(a),'ga',{rt:a===90}],['ABC',D(b),'gb'],['ACB','?','gc']]}),D(c)]}
 if(k==='iso'){const b=rnd(35,70),t=180-2*b,u=rnd(0,1);return [fig({...o,P:{A:[3,3*Math.tan(b*RD)],B:O,C:[6,0]},seg:[['AB',{t:1}],['AC',{t:1}],['BC']],ang:[['BAC',u?D(t):'?',u?'ga':'gc'],['ABC',u?'?':D(b),u?'gc':'ga']]}),D(u?b:t)]}
 const a=rnd(45,135),u=rnd(0,1),d=pol(3,a);return [fig({...o,P:{A:O,B:[5,0],C:[5+d[0],d[1]],D:d},seg:[['AB',{p:2}],['DC',{p:2}],['AD',{p:1}],['BC',{p:1}]],ang:[['DAB',D(a),'ga',{rt:a===90}],u?['BCD','?','gc']:['ABC','?','gc']]}),D(u?a:180-a)];
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c4',JSON.stringify(S))}catch(e){}};
function render(dir=0){
const zm=stage.querySelector('.fitw')?.style.zoom;
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;$$('.stp.now').forEach(e=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350*f,fill:'backwards'}))}
 if(!FZ)fit();else if(zm)stage.querySelector('.fitw').style.zoom=zm;panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=4;
const SLUG={...Object.fromEntries(TK.map(k=>[TL[k].slug,k])),'many-step-figures':'word','quick-questions':'quiz'};
const slugOf=()=>Object.keys(SLUG).find(k=>SLUG[k]===S.tool);
let chapSel=HERE;
$('#chap').innerHTML=CHAPS.map(c=>`<option value="${c.n}">${c.n}: ${c.t}</option>`).join('');
function fillTools(){$('#tool').innerHTML=CHAPS.find(c=>c.n===chapSel).tools.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}
function syncMenu(){$('#chap').value=HERE;$('#tool').value=slugOf()}
fillTools();
$('#chap').addEventListener('change',e=>site.open(+e.target.value));
$('#tool').addEventListener('change',e=>{pick(e.target.value);site.setTool(e.target.value)});
const seg=(id,l,o)=>`<div class="f"><span>${l}</span><div class="seg2" id="${id}">${o.map(([v,t])=>`<button data-v="${v}">${t}</button>`).join('')}</div></div>`,sel=(id,l,o)=>`<label class="f"><span>${l}</span><select id="${id}">${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const spec=()=>S.tool==='word'?TY[wp()&&S.word.ty]:TL[S.tool]||{f:[]},cur=()=>S.tool==='word'?wp():S.t[S.tool]||S.quiz;
const setv=(e,v)=>{if(e&&document.activeElement!==e)e.value=v};
function panel(){
 const t=S.tool,id=t+(t==='word'?S.word.ty:''),X=cur(),P=spec();syncMenu();$('#oBlank').checked=S.blanks;
 if(built!==id){built=id;let h='';
  if(t==='word')h+=sel('wT','Figure',Object.entries(TY).map(([k,y])=>[k,y.l]));
  if(t==='quiz')h+=sel('qK','Questions',[['line','On a straight line'],['pt','At a point'],['tri','Triangle'],['iso','Isosceles triangle'],['par','Parallelogram'],['mix','A mix of all five']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="13" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type whole numbers.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="20" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${'a whole number'}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k,,ty])=>[k,String(raw[k]).replace(/[\s°]/g,'')]));
 if(X.s){const mp=new Map(P.f.map(([k])=>[X.v[k],nw[k]]));X.s=X.s.replace(/\d+\/\d+|\d+(?:\.\d+)?/g,z=>mp.get(z.replace(/\s/g,''))??z)}
 X.v=nw;go(0);render(0);return true;
}
function rand(){const X=cur(),P=spec();for(let i=0;i<20000;i++){const v=P.rnd(X);if(bad(vals(P.f,v))||JSON.stringify(v)===JSON.stringify(X.v))continue;return use(v)}}
function pick(s){if(!SLUG[s])return;S.tool=SLUG[s];go(0);render(0)}
site.on(document,'click',e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset,par=t.parentElement.id;
 if(d.act==='again'){go(0);return render(0)}if(d.act)return d.act==='next'?next():back();
 if(d.rv!=null){rv.add(+d.rv);return render(0)}
 if(d.open!=null){const k=+d.open;open.has(k)?open.delete(k):open.add(k);return render(0)}
 if(par==='spd'){S.speed=d.v;return render(0)}if(par==='qC'){S.quiz.c=+d.v;newQ();go(0);return render(0)}
 if(par.startsWith('tg_')){const X=cur(),k=par.slice(3),o=X[k];X[k]=d.v;$('#msg').textContent='';if(bad(vals(spec().f,X.v))){for(let i=0;i<9999&&bad(vals(spec().f,X.v));i++)X.v=spec().rnd(X);if(bad(vals(spec().f,X.v)))X[k]=o}go(0);return render(0)}
 switch(t.id){
  case 'set':use(Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value])));break;case 'rand':rand();break;case 'qNew':newQ();go(0);render(0);break;
  case 'toEnd':go(99);render(0);break;case 'toStart':go(0);render(0);break;
  case 'hidePanel':document.body.classList.add('closed');fit();break;case 'openTab':document.body.classList.remove('closed');fit();break;
  case 'fs':try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(er){}}
});
$('#oBlank').addEventListener('change',e=>{S.blanks=e.target.checked;rv.clear();render(0)});
$('#pane').addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(i==='wT'){S.word.ty=v;go(0);render(0)}else if(i==='qK'){S.quiz.k=v;newQ();go(0);render(0)}});
/* drag a blue dot: the figure keeps its scale until the dot is let go */
let dg=null;
stage.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]');if(!h)return;e.preventDefault();const g=h.closest('svg'),t=g.dataset.tf.split(',').map(Number);dg={h:h.dataset.h,id:e.pointerId,m:g.getScreenCTM().inverse()};FZ={s:t[0],ox:t[1],oy:t[2],w:t[3],h:t[4]};document.body.classList.add('dragging');try{stage.setPointerCapture(e.pointerId)}catch(er){}});
stage.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(dg.m),X=cur(),P=spec(),o=P.drag([dg.h][0],[(p.x-FZ.ox)/FZ.s,(FZ.oy-p.y)/FZ.s],vals(P.f,X.v),X);if(!o)return;
 const nv=Object.fromEntries(Object.entries(o).map(([k,x])=>[k,String(Math.round(x))]));if(JSON.stringify(nv)===JSON.stringify(X.v)||bad(vals(P.f,nv)))return;X.v=nv;render(0)});
const drop=e=>{if(!dg||e.pointerId!==dg.id)return;dg=null;FZ=null;document.body.classList.remove('dragging');render(0)};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function soft(){const keep=Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c4')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},n:{...S.t[k].n,...v.t[k].n}};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='lin';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
