/* Chapter 5: Circles. app.js runs this when the chapter opens. */
CHAPTERS[5]=site=>{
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
let S={tool:'prt',step:0,blanks:false,speed:'normal',t:{},word:{ty:'cut',p:{}},quiz:{k:'mix',c:4,q:[]}};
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
/* ---------- circles, drawn with paths ---------- */
const RD=Math.PI/180;let FZ=null;
const f1=x=>+(+x).toFixed(2),PA=(x,y,r,a)=>[x+r*Math.cos(a*RD),y-r*Math.sin(a*RD)],pt=p=>p.map(f1).join(' ');
/* arc from angle a up to angle b (degrees, anticlockwise from the right) */
const arc=(x,y,r,a,b,mv='M')=>b-a>=359.9?`${mv}${pt([x+r,y])}A${r} ${r} 0 1 0 ${pt([x-r,y])}A${r} ${r} 0 1 0 ${pt([x+r,y])}`:`${mv}${pt(PA(x,y,r,a))}A${f1(r)} ${f1(r)} 0 ${b-a>180?1:0} 0 ${pt(PA(x,y,r,b))}`;
const sec=(x,y,r,a,b)=>`M${pt([x,y])}${arc(x,y,r,a,b,'L')}Z`;
const p_=(d,c,x='')=>`<path class="${c}" d="${d}" ${x}></path>`,l_=(a,b,c,d,k='ln')=>p_(`M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}`,k),dot=(x,y,r=5)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#d6246e"></circle>`;
const strip=t=>String(t).replace(/<[^>]+>/g,''),t_=(x,y,t,s=24,c='gt')=>`<text class="${c} ${/class="q"/.test(t)?'gq':''}" x="${f1(x)}" y="${f1(y)}" font-size="${s}">${strip(t)}</text>`;
/* a length with an arrow at each end; ox, oy move the words away from the line */
function dim(a,b,c,d,t,ox=0,oy=0){const L=Math.hypot(c-a,d-b),u=[(c-a)/L,(d-b)/L],h=(x,y,s)=>`M${f1(x+s*u[0]*12-u[1]*6)} ${f1(y+s*u[1]*12+u[0]*6)}L${f1(x)} ${f1(y)}L${f1(x+s*u[0]*12+u[1]*6)} ${f1(y+s*u[1]*12-u[0]*6)}`;return p_(`M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}${h(a,b,1)}${h(c,d,-1)}`,'dm')+t_((a+c)/2+ox,(b+d)/2+oy,t)}
const G=(w,h,b,alt='Figure',tf='',c='')=>`<svg class="geo ${c}" viewBox="0 0 ${f1(w)} ${f1(h)}" ${tf?`data-tf="${tf},${f1(w)},${f1(h)}"`:''} role="img" aria-label="${alt}">${b}</svg>`;
const hdl=(k,x,y)=>`<g class="gd" data-h="${k}"><circle cx="${f1(x)}" cy="${f1(y)}" r="28" fill="transparent"></circle><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#0f6bd8" stroke="#fff" stroke-width="3"></circle></g>`;
/* ---------- manipulatives ---------- */
const fm=x=>String(Math.round(x*1000)/1000),ok3=x=>Math.abs(x*1000-Math.round(x*1000))<1e-6;
const cm=x=>fm(x)+'\u00a0cm',c2=x=>fm(x)+'\u00a0cm²',PV=X=>X.pi==='22'?22/7:3.14,PS=X=>X.pi==='22'?fr(22,7):'3.14';
const PI=[['pi','Take π =',[['22','<span class="pf2"><i>22</i><i>7</i></span>'],['3','3.14']]]];
const lim=(x,a,b,n)=>!(x>=a)||x>b?`Use ${a} to ${b} for the ${n}.`:'',nt=(X,...a)=>a.every(ok3)?'':X.pi==='22'?'This does not work out exactly. Use a multiple of 7 or 14, or take π = 3.14.':'This has too many decimal places. Use a simpler number.';
const m7=(a,b)=>rnd(a,b)*7,nice=X=>X.pi==='22'?m7(1,10):one([1,2,3,4,5,6,8,10,12,15,20,25,30,40,50]);
const gw=(a,b='')=>`<div class="gw ${b?'g2':''}"><div>${a}</div>${b?`<div>${b}</div>`:''}</div>`;
const FR={h:[1,2,'semicircle','a semicircle'],q:[1,4,'quarter circle','a quarter circle'],t:[3,4,'three quarters of a circle','three quarters of a circle']};
const TL={
 prt:{l:'Parts of a circle',slug:'parts-of-a-circle',sub:'Drag the blue dot around the circle',f:[['r','Radius (cm)','v']],d:{r:'6'},tip:'Drag the blue dot, or type a new radius.',ok:v=>lim(v.r,1,999,'radius'),rnd:()=>({r:String(rnd(2,40)/(rnd(0,2)?1:2))}),
  drag:(h,[x,y],v)=>({r:v.r,a:((Math.atan2(y,x)/RD)%360+360)%360}),
  draw(v,n,X){const a=+(X.v.a??55),r=v.r,R=150,x=230,y=190,st=S.step=clamp(S.step,0,4),C=PA(x,y,R,a),A=PA(x,y,R,a+180),L=PA(x,y,R+24,a),L2=PA(x,y,R+24,a+180),mm=PA(x,y,R*.55,a),nn=PA(0,0,24,a+90);
   const h=[cap('O is the centre of the circle.','Every point on the circle is the same distance from O.'),cap(`OC is a radius. OC = {{${cm(r)}}}`,'Drag C around the circle. What stays the same?'),cap(`Diameter = 2 × Radius = 2 × ${cm(r)} = {{${cm(2*r)}}}`,'AC is a diameter. It is a straight line that passes through the centre O.'),cap('Is POQ a diameter?',`OP + OQ is also ${cm(2*r)}, but POQ is {{not a straight line}}. It is {{not a diameter}}.`),cap('The perimeter of a circle is called its {{circumference}}.','How many diameters would fit around the circle?')][st];
   let b=p_(arc(x,y,R,0,360),st===4?'hl':'ln','fill="#fff"');
   if(st===3){const P=PA(x,y,R,a),Q=PA(x,y,R,a+140),lp=PA(x,y,R+24,a),lq=PA(x,y,R+24,a+140);b+=l_(x,y,...P)+l_(x,y,...Q)+t_(...lp,'P',24,'gn')+t_(...lq,'Q',24,'gn')+hdl('C',...P)}
   else{if(st>=2)b+=l_(...A,...C,'lb')+t_(...L2,'A',24,'gn');if(st>=1)b+=l_(x,y,...C,'lp')+t_(mm[0]+nn[0],mm[1]+nn[1],cm(r),22);b+=(st>=1?t_(...L,'C',24,'gn'):'')+(st>=1&&st<4?hdl('C',...C):'')}
   const op=PA(x,y,24,st===3?a-90:a-90);b+=dot(x,y)+t_(...op,'O',24,'gn');
   return h+gw(G(460,380,b,'Circle',[R,x,y].join(',')))+'|5'}},
 rol:{l:'Roll the circle',slug:'roll-the-circle',sub:'Circumference and diameter',f:[['d','Diameter (cm)','v']],d:{d:'7'},tg:PI,dt:{pi:'22'},tip:'Drag the circle along the line on the first step.',ok:(v,X)=>lim(v.d,1,200,'diameter')||nt(X,PV(X)*v.d),rnd:X=>({d:String(nice(X))}),
  drag:(h,[x],v)=>({d:v.d,p:clamp(x/Math.PI*100,0,100)}),
  draw(v,n,X){const d=v.d,C=PV(X)*d,st=S.step=clamp(S.step,0,4),D=170,x0=110,y=130,g=y+D/2,k=st===0?+(X.v.p??0):100,x=x0+Math.PI*D*k/100,E=x0+Math.PI*D;
   const h=[cap(`The diameter is ${cm(d)}. How far does the circle roll in 1 complete turn?`,'Drag the circle, or press “Next step” to roll it.'),cap('The distance is the {{circumference}}.','The dot is on the line again after 1 complete turn.'),cap('The distance is {{a little more than 3}} diameters.','This is true for every circle, big or small.'),cap('Circumference ÷ Diameter = {{π}}',`We read π as “pi”. It is about 3.14 or ${fr(22,7)}.`),cap(`Circumference = π × Diameter = ${PS(X)} × ${fm(d)} = {{${cm(C)}}}`,'','',1)][st];
   let b=l_(30,g,E+110,g)+l_(x0,g,x0,g+16)+(st>=1?l_(E,g,E,g+16):'');
   b+=`<g class="rl ${st===1?'go':''}" data-x="${x0}" data-y="${y}" data-e="${E}" transform="translate(${f1(x)} ${y}) rotate(${f1(3.6*k)})">${p_(arc(0,0,D/2,0,360),'sh')}${l_(0,-D/2,0,D/2,'dh')}${dot(0,D/2,8)}${dot(0,0,4)}</g>`;
   if(st===0)b+=(k<2?t_(x+42,y,cm(d),22):'')+hdl('C',x,y);
   if(st===1||st>=4)b+=dim(x0,g+38,E,g+38,st>=4?q(1,cm(C)):'circumference',0,24);
   if(st===2||st===3){b+=[0,1,2].map(i=>l_(x0+i*D,g+34,x0+(i+1)*D,g+34,i%2?'lp':'lb')+l_(x0+i*D,g+24,x0+i*D,g+44)+t_(x0+(i+.5)*D,g+62,'diameter',20)).join('')+l_(x0+3*D,g+34,E,g+34,'hl')+l_(x0+3*D,g+24,x0+3*D,g+44)+l_(E,g+24,E,g+44)}
   return h+gw(G(E+140,300,b,'Rolling circle',[D,x0,y].join(',')))+'|5'}},
 cir:{l:'Circumference',slug:'circumference',sub:'π × Diameter',f:[['x','Length we know (cm)','v']],d:{x:'14'},tg:[['m','We know the',[['r','Radius'],['d','Diameter'],['c','Circum­ference']]],...PI],dt:{m:'r',pi:'22'},tip:'Choose the circumference to work backwards.',
  ok:(v,X)=>lim(v.x,1,9999,'length')||(X.m==='c'?nt(X,v.x/PV(X),v.x/PV(X)/2):nt(X,PV(X)*(X.m==='r'?2:1)*v.x)),rnd:X=>{const z=nice(X);return {x:X.m==='c'?fm(PV(X)*2*z):String(z)}},
  draw(v,n,X){const m=X.m,p=PV(X),r=m==='r'?v.x:m==='d'?v.x/2:v.x/p/2,d=2*r,C=p*d,st=S.step=clamp(S.step,0,2),R=145,x=210,y=185;
   const h=m==='c'?[cap(`The circumference is ${cm(C)}. Find the radius.`,'Work backwards.'),cap(`Diameter = ${fm(C)} ÷ ${PS(X)} = {{${cm(d)}}}`,'Circumference = π × Diameter, so divide by π.'),cap(`Radius = ${cm(d)} ÷ 2 = {{${cm(r)}}}`,'',`Check: ${PS(X)} × ${fm(d)} = ${cm(C)}`)][st]
   :[cap(`The ${m==='r'?'radius':'diameter'} is ${cm(v.x)}. Find the circumference.`,'Circumference = π × Diameter'),m==='r'?cap(`Diameter = 2 × ${cm(r)} = {{${cm(d)}}}`,'Diameter = 2 × Radius'):cap(`Circumference = ${PS(X)} × ${fm(d)}`,'We know the diameter already.'),cap(`Circumference = ${PS(X)} × ${fm(d)} = {{${cm(C)}}}`,m==='r'?`Or in 1 step: 2 × π × Radius = 2 × ${PS(X)} × ${fm(r)}`:`It is also 2 × π × Radius, because the radius is ${cm(r)}.`)][st];
   const sr=m==='r'||(m==='c'&&st===2),sd=m==='d'||st>=1&&!(m==='c'&&st===2);
   const b=p_(arc(x,y,R,0,360),'sh')+(m==='c'||st===2?p_(arc(x,y,R,0,360),'hl'):'')+(sd?l_(x-R,y,x+R,y,'lb')+t_(x-R*.5,y-20,m==='d'?cm(d):q(1,cm(d))):'')+(sr?l_(x,y,...PA(x,y,R,58),'lp')+t_(...PA(x+34,y+4,R*.58,58),m==='r'?cm(r):q(1,cm(r))):'')+(m==='c'?t_(x+R+90,y-40,cm(C)):st===2?t_(x+R+90,y-40,q(1,cm(C))):'')+dot(x,y)+t_(x+4,y+24,'O',24,'gn');
   return h+gw(G(500,370,b,'Circle'))+'|3'}},
 grd:{l:'Estimate the area',slug:'estimate-the-area',sub:'Count squares, then compare with a square',f:[['r','Radius (cm)','n']],d:{r:'4'},tip:'Type a radius from 3 to 8.',ok:v=>lim(v.r,3,8,'radius'),rnd:()=>({r:String(rnd(3,8))}),
  draw(v){const r=v.r,st=S.step=clamp(S.step,0,4),u=340/(2*r+2),W=u*(2*r+2),c=u*(r+1);let k=0,sq='';
   for(let i=0;i<r;i++)for(let j=0;j<r;j++){let n=0;for(let a=0;a<20;a++)for(let b=0;b<20;b++)if(Math.hypot(i+(a+.5)/20,j+(b+.5)/20)<r)n++;if(n>200){k++;sq+=`<rect class="hf" x="${f1(c+i*u)}" y="${f1(c-(j+1)*u)}" width="${f1(u)}" height="${f1(u)}"></rect>`}}
   const g=seq(2*r+3).map(i=>l_(i*u,0,i*u,W,'gr')+l_(0,i*u,W,i*u,'gr')).join('');
   const h=[cap(`The radius is ${cm(r)}. About how many squares are inside the circle?`,'Each square has an area of 1 cm².'),cap(`About {{${k}}} squares fill one quarter of the circle.`,'Count a square if at least half of it is inside.'),cap(`4 × ${k} = {{${4*k}}}`,`The area of the circle is about ${S.blanks?'?':c2(4*k)}.`),cap(`More than 2 × ${r} × ${r} = {{${2*r*r}}}, less than 4 × ${r} × ${r} = {{${4*r*r}}}`,'The pink square is inside the circle. The blue square is outside it.'),cap(`Area = 3.14 × ${r} × ${r} = {{${c2(3.14*r*r)}}}`,'The area is a little more than 3 × Radius × Radius. It is π × Radius × Radius.')][st];
   const b=(st===1||st===2?sq:'')+g+(st>=3?p_(`M${f1(c-r*u)} ${f1(c-r*u)}h${f1(2*r*u)}v${f1(2*r*u)}h${f1(-2*r*u)}Z`,'lb')+p_(`M${f1(c)} ${f1(c-r*u)}L${f1(c+r*u)} ${f1(c)}L${f1(c)} ${f1(c+r*u)}L${f1(c-r*u)} ${f1(c)}Z`,'lp'):'')+p_(arc(c,c,r*u,0,360),'ln')+(st===0||st>=3?l_(c,c,c+r*u,c)+t_(c+r*u/2,c+20,cm(r),21):'')+dot(c,c);
   return h+gw(G(W,W,b,'Circle on squares'))+'|5'}},
 sli:{l:'Cut and rearrange',slug:'cut-and-rearrange',sub:'From a circle to a rectangle',f:[['r','Radius (cm)','v']],d:{r:'7'},tg:[['n','Equal parts',[['8','8'],['16','16'],['24','24'],['48','48']]],...PI],dt:{n:'16',pi:'22'},tip:'More parts make the shape more like a rectangle.',ok:(v,X)=>lim(v.r,1,200,'radius')||nt(X,PV(X)*v.r*v.r),rnd:X=>({r:String(nice(X))}),
  draw(v,n,X){const N=+X.n,r=v.r,p=PV(X),st=S.step=clamp(S.step,0,4),R=130,w=Math.PI*R/(N/2),x0=80,y0=70,al=360/N;
   const h=[cap(`Cut the circle into ${N} equal parts.`,'Half of the parts are blue and half are pink.'),cap('Arrange the parts in a row, pointing up and down.','Is the area still the same? Which shape does it look like?'),cap('It looks like a {{rectangle}}.','Cut one end part into halves and put one half at each end. Try more parts.'),cap(`Length = half the circumference = {{π × Radius}} &nbsp; Breadth = {{Radius}}`,'The curved edges make the circumference. Half are at the top and half are at the bottom.'),cap(`Area = π × Radius × Radius = ${PS(X)} × ${fm(r)} × ${fm(r)} = {{${c2(p*r*r)}}}`,'Area of circle = Length × Breadth of the rectangle')][st];
   const wd=p_(`M0 0L${f1(-R*Math.sin(al/2*RD))} ${f1(R*Math.cos(al/2*RD))}A${R} ${R} 0 0 0 ${f1(R*Math.sin(al/2*RD))} ${f1(R*Math.cos(al/2*RD))}Z`,'wd');
   if(!st){const cx=170,cy=160;return h+gw(G(340,320,seq(N).map(i=>`<g class="${i<N/2?'gA':'gB'}" transform="translate(${cx} ${cy}) rotate(${f1(90+(i+.5)*al)})">${wd}</g>`).join('')+dot(cx,cy,3),'Circle cut into parts'))+'|5'}
   const hh=R*Math.cos(al/2*RD),q2=st>=2,pc=[];
   for(let i=0;i<N/2;i++){pc.push([x0+(i+.5)*w,y0+R,180,'gA',i]);if(!(q2&&i===N/2-1))pc.push([x0+(i+1)*w,y0,0,'gB',i+N/2])}
   const half=s=>p_(`M0 0L0 ${R}A${R} ${R} 0 0 ${s>0?0:1} ${f1(s*R*Math.sin(al/2*RD))} ${f1(hh)}Z`,'wd');
   const L=Math.PI*R,b=pc.map(([x,y,a,c,i])=>`<g class="${c} mv" data-a="${f1(90+(i+.5)*al)}" data-t="${f1(x)},${f1(y)},${a}" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})">${wd}</g>`).join('')+(q2?`<g class="gB" transform="translate(${x0} ${y0})">${half(1)}</g><g class="gB" transform="translate(${f1(x0+L)} ${y0})">${half(-1)}</g>`:'')+(st>=3?dim(x0,y0-24,x0+L,y0-24,'half the circumference',0,-20)+dim(x0+L+30,y0,x0+L+30,y0+R,st>=4?cm(r):'radius',st>=4?44:50,0):'');
   return h+gw(G(x0+L+(st>=3?130:80),y0+R+50,b,'Parts of the circle in a row'))+'|5'}},
 are:{l:'Area of a circle',slug:'area-of-a-circle',sub:'π × Radius × Radius',f:[['x','Length we know (cm)','v']],d:{x:'28'},tg:[['m','We know the',[['r','Radius'],['d','Diameter']]],...PI],dt:{m:'d',pi:'22'},tip:'Use the radius, not the diameter.',ok:(v,X)=>{const r=X.m==='r'?v.x:v.x/2;return lim(v.x,1,999,'length')||nt(X,PV(X)*r*r)},rnd:X=>({x:String(nice(X)*(X.m==='d'?2:1))}),
  draw(v,n,X){const d=X.m==='d',r=d?v.x/2:v.x,A=PV(X)*r*r,N=d?4:3,s0=S.step=clamp(S.step,0,N-1),st=!d&&s0?s0+1:s0,R=145,x=190,y=170;
   const h=[cap(`The ${d?'diameter':'radius'} is ${cm(v.x)}. Find the area of the circle.`,'Area = π × Radius × Radius'),cap(`Radius = ${cm(v.x)} ÷ 2 = {{${cm(r)}}}`,'Find the radius first.'),cap(`Area = ${PS(X)} × ${fm(r)} × ${fm(r)} = {{${c2(A)}}}`,'Area is measured in square units.'),cap(`Not ${PS(X)} × ${fm(r)} × 2`,`Radius × Radius is not the same as Radius × 2.`,`The squares show Radius × Radius. A little more than 3 of them have the same area as the circle.`)][st];
   const b=p_(arc(x,y,R,0,360),'sh')+(st===3?p_(`M${x} ${y}h${R}v${-R}h${-R}Z`,'hf')+p_(`M${x-R} ${y-R}h${2*R}v${2*R}h${-2*R}Z M${x} ${y-R}v${2*R} M${x-R} ${y}h${2*R}`,'dh'):'')+(d&&st===0?l_(x-R,y,x+R,y,'lb')+t_(x-R*.5,y-20,cm(v.x)):l_(x,y,x+R,y,'lp')+t_(x+R*.5,y+22,d?q(1,cm(r)):cm(r)))+dot(x,y);
   return h+gw(G(380,340,b,'Circle'))+'|'+N}},
 par:{l:'Semicircle and quarter circle',slug:'semicircle-and-quarter-circle',sub:'Perimeter and area of part of a circle',f:[['r','Radius (cm)','v']],d:{r:'14'},tg:[['s','Figure',[['h','Half'],['q','Quarter'],['t','Three quarters']]],['w','Find the',[['p','Perimeter'],['a','Area']]],...PI],dt:{s:'h',w:'p',pi:'22'},tip:'The pink line shows what we are counting.',ok:(v,X)=>{const [a,b]=FR[X.s],p=PV(X);return lim(v.r,1,999,'radius')||(X.w==='p'?nt(X,p*2*v.r,p*2*v.r*a/b):nt(X,p*v.r*v.r,p*v.r*v.r*a/b))},rnd:X=>({r:String(nice(X))}),
  draw(v,n,X){const [a,b,nm,an]=FR[X.s],p=PV(X),r=v.r,P=X.w==='p',whole=P?2*p*r:p*r*r,part=whole*a/b,st=S.step=clamp(S.step,0,P?4:3),R=145,x=200,y=X.s==='h'?200:X.s==='q'?250:175,a0=X.s==='h'?0:X.s==='q'?0:-90,a1=X.s==='h'?180:X.s==='q'?90:180;
   const x1=X.s==='q'?120:x,f=fr(a,b),pr=PS(X);
   const h=P?[cap(`Find the perimeter of the ${nm}.`,`The radius is ${cm(r)}. Trace all the way around the figure.`),cap(`Circumference = 2 × ${pr} × ${fm(r)} = {{${cm(whole)}}}`,'Find the circumference of the whole circle first.'),cap(`Length of arc = ${f} × ${cm(whole)} = {{${cm(part)}}}`,`The curved side is ${f} of the circumference.`),cap(`Straight sides = ${cm(r)} + ${cm(r)} = {{${cm(2*r)}}}`,X.s==='h'?'The straight side is the diameter.':'The straight sides are two radii.'),cap(`Perimeter = ${cm(part)} + ${cm(2*r)} = {{${cm(part+2*r)}}}`,'',`Common mistake: ${cm(part)} is only the curved side.`)][st]
    :[cap(`Find the area of the ${nm}.`,`The radius is ${cm(r)}.`),cap(`Area of circle = ${pr} × ${fm(r)} × ${fm(r)} = {{${c2(whole)}}}`,'Find the area of the whole circle first.'),cap(`Area = ${f} × ${fm(whole)} = {{${c2(part)}}}`,`The figure is ${f} of the circle.`),cap(`The area is {{${c2(part)}}}.`,'Do we add the straight sides?','No. Straight sides are part of the perimeter, not the area.')][st];
   const e0=PA(x1,y,R,a0),e1=PA(x1,y,R,a1),full=st===1;let g=(full?p_(arc(x1,y,R,0,360),P?'hl':'hf'):'')+p_(sec(x1,y,R,a0,a1),'sh');
   if(P&&(st===2||st===4))g+=p_(arc(x1,y,R,a0,a1),'hl');if(P&&(st>=3))g+=l_(...e0,x1,y,'hl')+l_(x1,y,...e1,'hl');
   g+=dot(x1,y);const lx=X.s==='t'?[x1+44,y+R*.55]:[x1+R*.5,y+24];g+=t_(...lx,cm(r))+(P&&st===3&&X.s==='h'?t_(x1-R*.5,y+24,cm(r)):'')+(P&&(st===2||st===4)?t_(...PA(x1,y,R+(X.s==='q'?46:34),X.s==='h'?90:X.s==='q'?45:45),q(1,cm(part))):'');
   return h+gw(G(X.s==='q'&&!full?380:400,X.s==='h'?(full?370:250):X.s==='q'?(full?420:290):350,g,an))+'|'+(P?5:4)}},
 dbl:{l:'Change the radius',slug:'change-the-radius',sub:'What happens to the circumference and the area?',f:[['r','Small radius (cm)','v'],['k','Times as long','n']],d:{r:'7',k:'2'},tg:PI,dt:{pi:'22'},tip:'Type 2, 3 or 4 for “Times as long”.',ok:(v,X)=>lim(v.r,1,200,'radius')||lim(v.k,2,4,'number of times')||nt(X,PV(X)*v.r*v.r,PV(X)*2*v.r),rnd:X=>({r:String(nice(X)),k:String(rnd(2,4))}),
  draw(v,n,X){const {r,k}=v,p=PV(X),R=r*k,pr=PS(X),st=S.step=clamp(S.step,0,3),B=140,s=B/k,W=2*s+2*B+170;
   const h=[cap(`The radius becomes ${k} times as long. What happens to the circumference and the area?`,'Make a guess first.'),cap(`Circumference: {{${cm(2*p*r)}}} becomes {{${cm(2*p*R)}}}`,`The circumference is {{${k}}} times as long.`),cap(`Area: {{${c2(p*r*r)}}} becomes {{${c2(p*R*R)}}}`,`The area is {{${k*k}}} times as large.`),cap(`π × (${k} × Radius) × (${k} × Radius) = {{${k*k}}} × π × Radius × Radius`,'The radius is used 2 times in the area, but only 1 time in the circumference.')][st];
   const y=B+20,xa=30+s,xb=xa+s+90+B;let b=p_(arc(xa,y,s,0,360),st===2?'hf':'sh')+p_(arc(xb,y,B,0,360),st>=2?'hf':'sh')+(st===1?p_(arc(xa,y,s,0,360),'hl')+p_(arc(xb,y,B,0,360),'hl'):'');
   if(st>=2){b+=p_(`M${xa} ${y}h${f1(s)}v${f1(-s)}h${f1(-s)}Z`,'gsq')+seq(k*k).map(i=>p_(`M${f1(xb+(i%k)*s)} ${f1(y-Math.floor(i/k)*s)}h${f1(s)}v${f1(-s)}h${f1(-s)}Z`,'gsq')).join('')}
   b+=l_(xa,y,xa+s,y,'lp')+l_(xb,y,xb+B,y,'lp')+dot(xa,y)+dot(xb,y)+t_(xa+(k>2?0:s/2),y+s+(k>2?24:-s+22),cm(r),22)+t_(xb+B/2,y+22,cm(R),22);
   return h+gw(G(W-20,2*B+40,b,'Two circles'))+'|4'}}
};
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,5}(\.\d{1,3})?\s*$/.test(s)?+s:null;
const P1={n:pN,v:pV},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=(t.nm||[]).map(([k,,d])=>esc((X.n[k]||'').trim()||d)),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- figures made of parts of circles ---------- */
const nz=(X,o)=>nt(X,...Object.values(o)),H=(a,b)=>fr(a,b),SQ='M60 40H320V300H60Z';
const TY={
 cut:{l:'Quarter circle in a square',f:[['a','Side of square (cm)','v']],d:{a:'14'},b:(v,X)=>{const a=v.a,p=PV(X),P=PS(X),k={ar:p*a/2,q:p*a*a/4};return {k,U:260/a,A:a*a-k.q,L:k.ar+2*a,w:350,h:366,s:'The figure shows a quarter circle in a square. Find the perimeter and the area of the shaded part.',b:p_('M60 40A260 260 0 0 1 320 300V40Z','sh')+p_(SQ,'ln')+p_(arc(60,300,260,0,90),'ln')+dim(60,322,320,322,cm(a),0,20),
  st:[{o:p_(arc(60,300,260,0,90),'hl'),w:'The curved side is a quarter of the circumference.',e:`Length of arc = ${H(1,4)} × 2 × ${P} × ${fm(a)} = {{${cm(k.ar)}}}`},{o:p_('M60 40A260 260 0 0 1 320 300V40Z','hl'),w:'Add the two straight sides.',e:`Perimeter = ${fm(k.ar)} + ${fm(a)} + ${fm(a)} = {{${cm(k.ar+2*a)}}}`},{o:p_(SQ,'hf'),w:'Find the area of the whole square.',e:`Square = ${fm(a)} × ${fm(a)} = {{${c2(a*a)}}}`},{o:p_(sec(60,300,260,0,90),'hf'),w:'The side of the square is the radius.',e:`Quarter circle = ${H(1,4)} × ${P} × ${fm(a)} × ${fm(a)} = {{${c2(k.q)}}}`},{o:p_('M60 40A260 260 0 0 1 320 300V40Z','hf'),w:'Cut the quarter circle out of the square.',e:`Shaded area = ${fm(a*a)} − ${fm(k.q)} = {{${c2(a*a-k.q)}}}`}]}}},
 lef:{l:'Two overlapping quarter circles',f:[['a','Side of square (cm)','v']],d:{a:'14'},b:(v,X)=>{const a=v.a,p=PV(X),P=PS(X),k={ar:p*a/2,q:p*a*a/4},c=a*a-k.q,Z='M60 40A260 260 0 0 1 320 300A260 260 0 0 1 60 40Z';return {k,U:260/a,A:a*a-2*c,L:2*k.ar,w:350,h:366,s:'Two quarter circles overlap in a square. Find the perimeter and the area of the shaded part.',b:p_(Z,'sh')+p_(SQ,'ln')+dim(60,322,320,322,cm(a),0,20),
  st:[{o:p_(arc(60,300,260,0,90),'hl'),w:'Each curved side is a quarter of the circumference.',e:`Length of arc = ${H(1,4)} × 2 × ${P} × ${fm(a)} = {{${cm(k.ar)}}}`},{o:p_(Z,'hl'),w:'The perimeter is made of 2 equal arcs. There are no straight sides.',e:`Perimeter = 2 × ${fm(k.ar)} = {{${cm(2*k.ar)}}}`},{o:p_(sec(60,300,260,0,90),'hf'),w:'Find the area of one quarter circle.',e:`Quarter circle = ${H(1,4)} × ${P} × ${fm(a)} × ${fm(a)} = {{${c2(k.q)}}}`},{o:p_('M60 40A260 260 0 0 1 320 300V40Z','hf')+t_(275,92,'A',26)+t_(105,252,'B',26),w:'A is the part of the square outside this quarter circle. A and B are equal.',e:`A = ${fm(a*a)} − ${fm(k.q)} = {{${c2(c)}}}`},{o:p_(Z,'hf')+t_(275,92,'A',26)+t_(105,252,'B',26),w:'Take A and B away from the square.',e:`Shaded area = ${fm(a*a)} − ${fm(c)} − ${fm(c)} = {{${c2(a*a-2*c)}}}`},{o:p_(sec(60,300,260,0,90),'hf')+p_(sec(320,40,260,180,270),'hf'),w:'<b>Another way:</b> the 2 quarter circles cover the square, and the shaded part 2 times.',e:`${fm(k.q)} + ${fm(k.q)} − ${fm(a*a)} = {{${c2(2*k.q-a*a)}}}`}]}}},
 str:{l:'Four quarter circles in a square',f:[['a','Side of square (cm)','v']],d:{a:'28'},b:(v,X)=>{const a=v.a,r=a/2,p=PV(X),P=PS(X),k={r,c:2*p*r,q:p*r*r},Z='M190 40A130 130 0 0 0 320 170A130 130 0 0 0 190 300A130 130 0 0 0 60 170A130 130 0 0 0 190 40Z',C=[[60,40,270,360],[320,40,180,270],[320,300,90,180],[60,300,0,90]];return {k,U:260/a,A:a*a-k.q,L:k.c,w:350,h:366,s:'Four identical quarter circles are drawn in a square. Find the area and the perimeter of the shaded part.',b:p_(Z,'sh')+p_(SQ,'ln')+dim(60,322,320,322,cm(a),0,20),
  st:[{o:l_(60,40,190,40,'hl'),w:'Two radii make one side of the square.',e:`Radius = ${fm(a)} ÷ 2 = {{${cm(r)}}}`},{o:C.map(c=>p_(sec(c[0],c[1],130,c[2],c[3]),'hf')).join(''),w:'The 4 quarter circles make 1 whole circle.',e:`Circle = ${P} × ${fm(r)} × ${fm(r)} = {{${c2(k.q)}}}`},{o:p_(Z,'hf'),w:'Take the circle away from the square.',e:`Shaded area = ${fm(a*a)} − ${fm(k.q)} = {{${c2(a*a-k.q)}}}`},{o:p_(Z,'hl'),w:'The 4 arcs make the circumference of 1 whole circle.',e:`Perimeter = 2 × ${P} × ${fm(r)} = {{${cm(k.c)}}}`}]}}},
 swp:{l:'Move a semicircle',f:[['a','Radius of quarter circle (cm)','v']],d:{a:'28'},b:(v,X)=>{const a=v.a,p=PV(X),P=PS(X),k={ar:p*a/2,q:p*a*a/4},Q=sec(290,280,240,90,180),Z='M50 280A240 240 0 0 1 290 40A120 120 0 0 1 290 280A120 120 0 0 0 50 280Z';return {k,U:240/a,A:k.q,L:3*k.ar,w:440,h:340,s:'The figure is made up of a quarter circle and 2 identical semicircles. Find the area and the perimeter of the shaded part.',b:p_(Z,'sh')+l_(290,40,290,280)+l_(50,280,290,280)+dim(50,304,290,304,cm(a),0,20),
  st:[{o:p_(arc(290,160,120,-90,90),'hl')+p_(arc(170,280,120,0,180),'hl')+p_('M352 176C330 262 262 262 206 236M222 232L204 235L213 250','ar'),w:'The 2 semicircles are identical. Move one into the empty space.',e:'Shaded area = {{area of the quarter circle}}'},{o:p_(Q,'hf'),w:'Now it is a quarter circle with no gap.',e:`Area = ${H(1,4)} × ${P} × ${fm(a)} × ${fm(a)} = {{${c2(k.q)}}}`},{o:p_(arc(290,280,240,90,180),'hl'),w:'Now the perimeter. First find the quarter circle’s arc.',e:`Large arc = ${H(1,4)} × 2 × ${P} × ${fm(a)} = {{${cm(k.ar)}}}`},{o:p_(arc(290,160,120,-90,90),'hl')+p_(arc(170,280,120,0,180),'hl'),w:`The diameter of each semicircle is ${cm(a)}.`,e:`Small arc = ${H(1,2)} × ${P} × ${fm(a)} = {{${cm(k.ar)}}}`},{o:p_(Z,'hl'),w:'The 3 arcs have the same length.',e:`Perimeter = 3 × ${fm(k.ar)} = {{${cm(3*k.ar)}}}`}]}}},
 tul:{l:'Two quarter circles and a semicircle',f:[['a','Radius (cm)','v']],d:{a:'7'},b:(v,X)=>{const a=v.a,p=PV(X),P=PS(X),k={c:2*p*a,q:p*a*a},Z='M70 40A130 130 0 0 1 200 170A130 130 0 0 1 330 40V170A130 130 0 0 1 70 170Z';return {k,U:130/a,A:k.q,L:k.c+2*a,w:440,h:330,s:'The figure is made up of 2 quarter circles and a semicircle. Find the perimeter and the area of the figure.',b:p_(Z,'sh')+l_(70,170,330,170)+dim(354,40,354,170,cm(a),46,0),
  st:[{o:p_(arc(70,170,130,0,90)+arc(330,170,130,90,180)+arc(200,170,130,180,360),'hl'),w:'2 quarter circles and a semicircle make 1 whole circle.',e:`Curved sides = 2 × ${P} × ${fm(a)} = {{${cm(k.c)}}}`},{o:p_(Z,'hl'),w:'Add the 2 straight sides. The line in the middle is not part of the perimeter.',e:`Perimeter = ${fm(k.c)} + ${fm(a)} + ${fm(a)} = {{${cm(k.c+2*a)}}}`},{o:p_(Z,'hf'),w:'The area is also 1 whole circle.',e:`Area = ${P} × ${fm(a)} × ${fm(a)} = {{${c2(k.q)}}}`}]}}},
 trk:{l:'Rectangle and two semicircles',f:[['l','Length of rectangle (cm)','v'],['a','Breadth of rectangle (cm)','v']],d:{l:'60',a:'28'},b:(v,X)=>{const {l,a}=v,r=a/2,p=PV(X),P=PS(X),k={r,c:p*a,q:p*r*r},u=Math.min(170/a,300/l),h=2*Math.round(a*u/2),w=Math.round(l*u),x=30+h/2,y=30,Z=`M${f1(x)} ${y}H${f1(x+w)}A${f1(h/2)} ${f1(h/2)} 0 0 1 ${f1(x+w)} ${f1(y+h)}H${f1(x)}A${f1(h/2)} ${f1(h/2)} 0 0 1 ${f1(x)} ${y}Z`,ends=p_(sec(x,y+h/2,h/2,90,270),'hf')+p_(sec(x+w,y+h/2,h/2,-90,90),'hf');return {k,U:u,A:l*a+k.q,L:k.c+2*l,w:w+h+60,h:h+90,s:'The figure is made up of a rectangle and 2 identical semicircles. Find the area and the perimeter of the figure.',b:p_(Z,'sh')+l_(x,y,x,y+h,'dh')+l_(x+w,y,x+w,y+h,'dh')+dim(x,y+h+22,x+w,y+h+22,cm(l),0,20)+dim(x+18,y,x+18,y+h,cm(a),42,0),
  st:[{o:ends,w:'The 2 semicircles make 1 whole circle.',e:`Radius = ${fm(a)} ÷ 2 = {{${cm(r)}}}<br>Circle = ${P} × ${fm(r)} × ${fm(r)} = {{${c2(k.q)}}}`},{o:p_(`M${f1(x)} ${y}h${f1(w)}v${f1(h)}h${f1(-w)}Z`,'hf'),w:'Find the area of the rectangle.',e:`Rectangle = ${fm(l)} × ${fm(a)} = {{${c2(l*a)}}}`},{o:p_(Z,'hf'),w:'Add the two areas.',e:`Area = ${fm(k.q)} + ${fm(l*a)} = {{${c2(l*a+k.q)}}}`},{o:p_(Z,'hl'),w:'The perimeter is 1 circumference and 2 lengths. The breadths are inside the figure.',e:`Perimeter = ${P} × ${fm(a)} + ${fm(l)} + ${fm(l)} = {{${cm(k.c+2*l)}}}`}]}}},
 arb:{l:'Three semicircles',f:[['a','Small diameter (cm)','v']],d:{a:'28'},b:(v,X)=>{const a=v.a,r=a/2,p=PV(X),P=PS(X),k={r,B:p*a*a/2,S:p*r*r,c:p*a,h:p*a/2},Z='M40 220A160 160 0 0 1 360 220A80 80 0 0 0 200 220A80 80 0 0 0 40 220Z';return {k,U:160/a,A:k.B-k.S,L:2*k.c,w:400,h:285,s:'The figure is made up of a large semicircle and 2 identical small semicircles. Find the area and the perimeter of the shaded part.',b:p_(Z,'sh')+l_(40,220,360,220)+dim(40,244,200,244,cm(a),0,20)+dim(200,244,360,244,cm(a),0,20),
  st:[{o:p_(sec(200,220,160,0,180),'hf'),w:`The large radius is the small diameter, ${cm(a)}.`,e:`Large semicircle = ${H(1,2)} × ${P} × ${fm(a)} × ${fm(a)} = {{${c2(k.B)}}}`},{o:p_(sec(120,220,80,0,180),'hf')+p_(sec(280,220,80,0,180),'hf'),w:`2 small semicircles make 1 circle with radius ${cm(r)}.`,e:`Small circle = ${P} × ${fm(r)} × ${fm(r)} = {{${c2(k.S)}}}`},{o:p_(Z,'hf'),w:'Take the small circle away.',e:`Shaded area = ${fm(k.B)} − ${fm(k.S)} = {{${c2(k.B-k.S)}}}`},{o:p_(arc(200,220,160,0,180),'hl'),w:'Now the perimeter. There are no straight sides.',e:`Large arc = ${H(1,2)} × 2 × ${P} × ${fm(a)} = {{${cm(k.c)}}}`},{o:p_(Z,'hl'),w:'The 2 small arcs make 1 small circumference.',e:`Small arcs = ${P} × ${fm(a)} = {{${cm(k.c)}}}<br>Perimeter = ${fm(k.c)} + ${fm(k.c)} = {{${cm(2*k.c)}}}`}]}}},
 wav:{l:'Two quarter circles in a rectangle',f:[['a','Length of rectangle (cm)','v']],d:{a:'28'},b:(v,X)=>{const a=v.a,r=a/2,p=PV(X),P=PS(X),k={r,ar:p*r/2},Z='M40 220A170 170 0 0 1 210 50A170 170 0 0 0 380 220Z';return {k,U:170/r,A:r*r,L:2*k.ar+a,w:420,h:285,s:'The figure is made up of 2 identical quarter circles in a rectangle. Find the area and the perimeter of the shaded part.',b:p_(Z,'sh')+p_('M40 50H380V220H40Z','ln')+dim(40,244,380,244,cm(a),0,20),
  st:[{o:l_(40,220,210,220,'hl'),w:'Two radii make the length of the rectangle.',e:`Radius = ${fm(a)} ÷ 2 = {{${cm(r)}}}`},{o:p_(sec(210,220,170,90,180),'hf')+p_(sec(380,50,170,180,270),'dh')+p_('M150 130C200 70 260 70 300 96M283 98L301 97L294 80','ar'),w:'The shaded quarter circle is the same size as the empty one. Move it across.',e:'The shaded part fills {{1 square}}.'},{o:p_('M210 50H380V220H210Z','hf'),w:'No π is needed for the area.',e:`Area = ${fm(r)} × ${fm(r)} = {{${c2(r*r)}}}`},{o:p_('M40 220A170 170 0 0 1 210 50A170 170 0 0 0 380 220','hl'),w:'Each arc is a quarter of the circumference.',e:`Length of arc = ${H(1,4)} × 2 × ${P} × ${fm(r)} = {{${cm(k.ar)}}}`},{o:p_(Z,'hl'),w:'Add the straight side.',e:`Perimeter = ${fm(k.ar)} + ${fm(k.ar)} + ${fm(a)} = {{${cm(2*k.ar+a)}}}`}]}}},
 bnd:{l:'Between two circles',f:[['r','Radius (cm)','v']],d:{r:'20'},pi:'3',b:(v,X)=>{const r=v.r,p=PV(X),P=PS(X),k={c:2*p*r,q:p*r*r},T='M130 50H330A100 100 0 0 0 230 150A100 100 0 0 0 130 50Z',B='M130 250H330A100 100 0 0 1 230 150A100 100 0 0 1 130 250Z';return {k,U:100/r,A:4*r*r-k.q,L:k.c+4*r,w:460,h:290,s:'2 identical circles touch each other. 2 straight lines touch both circles. Find the area and the perimeter of the shaded part.',b:p_(T,'sh')+p_(B,'sh')+p_(arc(130,150,100,0,360),'ln')+p_(arc(330,150,100,0,360),'ln')+l_(330,150,330,50,'lp')+dot(330,150)+dot(130,150)+t_(376,106,cm(r)),
  st:[{o:p_('M130 50H330V250H130Z','hf'),w:'Join the centres to the lines. The shaded part is in a square.',e:`Side = ${fm(r)} + ${fm(r)} = {{${cm(2*r)}}}<br>Square = ${fm(2*r)} × ${fm(2*r)} = {{${c2(4*r*r)}}}`},{o:p_(sec(130,150,100,-90,90),'hf')+p_(sec(330,150,100,90,270),'hf'),w:'The square also holds 2 semicircles. They make 1 circle.',e:`Circle = ${P} × ${fm(r)} × ${fm(r)} = {{${c2(k.q)}}}`},{o:p_(T,'hf')+p_(B,'hf'),w:'Take the circle away from the square.',e:`Shaded area = ${fm(4*r*r)} − ${fm(k.q)} = {{${c2(4*r*r-k.q)}}}`},{o:p_(T,'hl')+p_(B,'hl'),w:'The perimeter is 1 circumference and 2 straight lines.',e:`Perimeter = 2 × ${P} × ${fm(r)} + ${fm(2*r)} + ${fm(2*r)} = {{${cm(k.c+4*r)}}}`}]}}},
 pth:{l:'Curved path',f:[['d','Small diameter (cm)','v'],['w','Width of path (cm)','v']],d:{d:'14',w:'7'},b:(v,X)=>{const {d,w}=v,r=d/2,R=r+w,p=PV(X),P=PS(X),k={r,B:p*R*R,S:p*r*r,c:2*p*R,e:2*p*r},u=400/(3*R+r),a=Math.round(R*u),b=Math.round(r*u),x=30+a,y=24+a,x2=x+a+b,Z=`M${f1(x-a)} ${f1(y)}A${f1(a)} ${f1(a)} 0 0 1 ${f1(x+a)} ${f1(y)}A${f1(b)} ${f1(b)} 0 0 0 ${f1(x2+b)} ${f1(y)}H${f1(x2+a)}A${f1(a)} ${f1(a)} 0 0 1 ${f1(x2-a)} ${f1(y)}A${f1(b)} ${f1(b)} 0 0 0 ${f1(x-b)} ${f1(y)}Z`;return {k,U:u,A:k.B-k.S,L:k.c+k.e+2*w,w:460,h:2*a+48,s:`A curved path is ${cm(w)} wide everywhere. The diameter of each small semicircle is ${cm(d)}. Find the area of the path.`,b:p_(Z,'sh')+dim(x-b,y,x+b,y,cm(d),0,b>34?22:-22)+dim(x2-b,y,x2+b,y,cm(d),0,b>34?-22:22)+dim(x,y-a,x,y-b,cm(w),46,0),
  st:[{o:p_(`M${f1(x-a)} ${f1(y)}H${f1(x-b)}M${f1(x)} ${f1(y)}L${f1(x+a)} ${f1(y)}`,'hl'),w:'Find the small radius and the large radius.',e:`Small radius = ${fm(d)} ÷ 2 = {{${cm(r)}}}<br>Large radius = ${fm(r)} + ${fm(w)} = {{${cm(R)}}}`},{o:p_(sec(x,y,a,0,180),'hf')+p_(sec(x2,y,a,180,360),'hf'),w:'The 2 large semicircles make 1 large circle.',e:`Large circle = ${P} × ${fm(R)} × ${fm(R)} = {{${c2(k.B)}}}`},{o:p_(sec(x,y,b,0,180),'hf')+p_(sec(x2,y,b,180,360),'hf'),w:'The 2 small semicircles make 1 small circle.',e:`Small circle = ${P} × ${fm(r)} × ${fm(r)} = {{${c2(k.S)}}}`},{o:p_(Z,'hf'),w:'Take the small circle away from the large circle.',e:`Area of path = ${fm(k.B)} − ${fm(k.S)} = {{${c2(k.B-k.S)}}}`}]}}},
 whl:{l:'Turning wheel',f:[['r','Radius of wheel (cm)','v'],['n','Number of turns','v']],d:{r:'35',n:'20'},b:(v,X)=>{const {r,n}=v,p=PV(X),P=PS(X),k={c:2*p*r,t:2*p*r*n};const W=(x,o='')=>p_(arc(x,130,80,0,360),'sh',o)+[0,45,90,135].map(a=>l_(...PA(x,130,80,a),...PA(x,130,80,a+180),'dh')).join('')+dot(x,130);return {k,w:560,h:290,s:`A wheel with a radius of ${cm(r)} makes ${fm(n)} complete turns. How far does it travel? Give the answer in metres.`,b:l_(20,210,540,210)+W(110)+W(450,'opacity=".45"')+l_(110,130,190,130,'lp')+t_(150,112,cm(r),22),
  st:[{o:p_(arc(110,130,80,0,360),'hl'),w:'In 1 turn, the wheel travels 1 circumference.',e:`Circumference = 2 × ${P} × ${fm(r)} = {{${cm(k.c)}}}`},{o:dim(110,236,450,236,q(1,cm(k.t)),0,22),w:'Multiply by the number of turns.',e:`Distance = ${fm(n)} × ${fm(k.c)} = {{${cm(k.t)}}}`},{o:'',w:'100 cm = 1 m',e:`${fm(k.t)} ÷ 100 = {{${fm(k.t/100)}\u00a0m}}`}]}}}
};
Object.entries(TY).forEach(([k,t])=>{t.nm=[];t.tg=PI;t.dt={pi:t.pi||'22'};t.tip='Every figure uses the π that is chosen here.';
 t.ok=(v,X)=>{for(const [k2,l] of t.f){const e=lim(v[k2],1,999,l.replace(' (cm)','').toLowerCase());if(e)return e}if(k==='trk'&&(v.l/v.a>5||v.a/v.l>3))return 'Use a length and a breadth that are closer to each other.';if(k==='pth'&&(v.w/v.d>2||v.w/v.d<.2))return 'Use a width that is closer to the diameter.';if(k==='whl'&&v.n%1)return 'Use a whole number of turns.';const B=t.b(v,X);return nz(X,B.k)};
 t.rnd=X=>{const z=()=>String(nice(X)*(['str','swp','arb','wav'].includes(k)||rnd(0,1)?2:1));return k==='trk'?{a:z(),l:String(rnd(2,20)*5)}:k==='pth'?{d:String(nice(X)*2),w:String(nice(X))}:k==='whl'?{r:String(nice(X)),n:String(rnd(1,20)*5)}:{[t.f[0][0]]:z()}}});
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='cut';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:{},...Y.dt}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],X=Y.b(vals(Y.f,P.v),P),tx=[],bs=X.b.replace(/<text.*?<\/text>/g,m=>(tx.push(m),'')),N=X.st.length+1,st=S.step=clamp(S.step,0,N-1),z=X.st[st-1];
 const wl=X.st.slice(0,st).map((c,i)=>`<div class="stp ${i===st-1?'now':''}"><span>${c.w}</span><b>${i===st-1?T(c.e):c.e.replace(/\{\{(.*?)\}\}/g,'$1')}</b></div>`).join('');
 stage.innerHTML=top('Composite figures',Y.l)+`<div class="fitw"><p class="story">${X.s} (Take π = ${PS(P)})</p><div class="gw g2 wk3"><div>${G(X.w,X.h,bs+(z?.o||'')+tx.join(''),Y.l)}</div><div class="stps">${wl||'<div class="think">Which circles can we see? Which lines are part of the perimeter?</div>'}</div></div></div>`+actions(N);
}
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['rd','c','a','h']);const p3=rnd(0,1),r=p3?one([1,2,3,5,10,20,100]):rnd(1,6)*7,p=p3?3.14:22/7,ps=p3?'3.14':fr(22,7),dd=rnd(0,1),x=130,y=82,R=70;
 const F=(b,t,w=260,h=165)=>`${G(w,h,b)}<small>${t}</small>`,ci=p_(arc(x,y,R,0,360),'sh')+(dd?l_(x-R,y,x+R,y,'lb')+t_(x,y-20,cm(2*r),26):l_(x,y,x+R,y,'lp')+t_(x+16,y-20,cm(r),26))+dot(x,y,4);
 if(k==='rd'){const a=rnd(3,60)/(rnd(0,1)?1:2);return dd?[F(p_(arc(x,y,R,0,360),'sh')+l_(x-R,y,x+R,y,'lb')+t_(x,y-20,cm(a),26)+dot(x,y,4),'Radius'),cm(a/2)]:[F(p_(arc(x,y,R,0,360),'sh')+l_(x,y,x+R,y,'lp')+t_(x+16,y-20,cm(a),26)+dot(x,y,4),'Diameter'),cm(2*a)]}
 if(k==='c')return [F(ci,`Circumference (π = ${ps})`),cm(2*p*r)];if(k==='a')return [F(ci,`Area (π = ${ps})`),c2(p*r*r)];
 const q4=rnd(0,1),r2=p3?one([2,4,10,20,40]):rnd(1,3)*14;return [q4?F(p_(sec(80,140,115,0,90),'sh')+t_(140,118,cm(r2),24),`Perimeter (π = ${ps})`,280,160):F(p_(sec(130,110,90,0,180),'sh')+l_(130,110,220,110,'lp')+t_(172,132,cm(r2),24)+dot(130,110,4),`Perimeter (π = ${ps})`,260,150),cm(q4?p*r2/2+2*r2:p*r2+2*r2)];
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c5',JSON.stringify(S))}catch(e){}};
function render(dir=0){
const zm=stage.querySelector('.fitw')?.style.zoom;
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;$$('.rl.go').forEach(g=>{const {x,y,e}=g.dataset;g.animate([{transform:`translate(${x}px,${y}px) rotate(0deg)`},{transform:`translate(${e}px,${y}px) rotate(360deg)`}],{duration:2600*f,easing:'ease-in-out'})});
  if(S.tool==='sli'&&S.step===1)$$('.mv').forEach(g=>{const [x,y,a]=g.dataset.t.split(',').map(Number),b=+g.dataset.a;g.animate([{transform:`translate(290px,135px) rotate(${b}deg)`},{transform:`translate(${x}px,${y}px) rotate(${a+(b>180&&!a?360:0)}deg)`}],{duration:1500*f,easing:'ease-in-out'})});
  $$('.stp.now').forEach(e=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350*f,fill:'backwards'}))}
 if(!FZ)fit();else if(zm)stage.querySelector('.fitw').style.zoom=zm;panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=5;
const SLUG={...Object.fromEntries(TK.map(k=>[TL[k].slug,k])),'composite-figures':'word','quick-questions':'quiz'};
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
  if(t==='quiz')h+=sel('qK','Questions',[['rd','Radius and diameter'],['c','Circumference'],['a','Area'],['h','Perimeter of part of a circle'],['mix','A mix of all four']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="13" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type whole numbers.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="20" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null&&t!=='par')h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${ty==='n'?'a whole number':'a number like 14 or 3.5'}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k,,ty])=>[k,String(raw[k]).replace(/\s/g,'')]));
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
 const nv=Object.fromEntries(Object.entries(o).map(([k,x])=>[k,String(Math.round(x*100)/100)]));if(JSON.stringify(nv)===JSON.stringify(X.v)||bad(vals(P.f,nv)))return;X.v=nv;render(0)});
const drop=e=>{if(!dg||e.pointerId!==dg.id)return;dg=null;FZ=null;document.body.classList.remove('dragging');render(0)};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function soft(){const keep=Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c5')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},...(typeof S.t[k].n==='object'?{n:{...S.t[k].n,...v.t[k].n}}:{})};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='prt';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
