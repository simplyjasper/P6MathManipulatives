/* Chapter 6: Volume of cube and cuboid. app.js runs this when the chapter opens. */
CHAPTERS[6]=site=>{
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
let S={tool:'blk',step:0,blanks:false,speed:'normal',t:{},word:{ty:'pou',p:{}},quiz:{k:'mix',c:4,q:[]}};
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
const RD=Math.PI/180;let FZ=null;
const f1=x=>+(+x).toFixed(2),PA=(x,y,r,a)=>[x+r*Math.cos(a*RD),y-r*Math.sin(a*RD)],pt=p=>p.map(f1).join(' ');
const p_=(d,c,x='')=>`<path class="${c}" d="${d}" ${x}></path>`,l_=(a,b,c,d,k='ln')=>p_(`M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}`,k),dot=(x,y,r=5)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#d6246e"></circle>`;
const strip=t=>String(t).replace(/<[^>]+>/g,''),t_=(x,y,t,s=24,c='gt')=>`<text class="${c} ${/class="q"/.test(t)?'gq':''}" x="${f1(x)}" y="${f1(y)}" font-size="${s}">${strip(t)}</text>`;
/* a length with an arrow at each end; ox, oy move the words away from the line */
function dim(a,b,c,d,t,ox=0,oy=0){const L=Math.hypot(c-a,d-b),u=[(c-a)/L,(d-b)/L],h=(x,y,s)=>`M${f1(x+s*u[0]*12-u[1]*6)} ${f1(y+s*u[1]*12+u[0]*6)}L${f1(x)} ${f1(y)}L${f1(x+s*u[0]*12+u[1]*6)} ${f1(y+s*u[1]*12-u[0]*6)}`;return p_(`M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}${h(a,b,1)}${h(c,d,-1)}`,'dm')+t_((a+c)/2+ox,(b+d)/2+oy,t)}
const G=(w,h,b,alt='Figure',tf='',c='')=>`<svg class="geo ${c}" viewBox="0 0 ${f1(w)} ${f1(h)}" ${tf?`data-tf="${tf},${f1(w)},${f1(h)}"`:''} role="img" aria-label="${alt}">${b}</svg>`;
const hdl=(k,x,y)=>`<g class="gd" data-h="${k}"><circle cx="${f1(x)}" cy="${f1(y)}" r="28" fill="transparent"></circle><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#0f6bd8" stroke="#fff" stroke-width="3"></circle></g>`;
/* ---------- solids, drawn to scale: length to the right, breadth to the back, height up ---------- */
const poly=(a,c)=>p_('M'+a.map(pt).join('L')+'Z',c);
/* a scale that fits the solid in w by h; while a blue dot is dragged the scale stays the same */
function C3(L,B,H,w=400,h=250,o={}){const z=o.drag&&FZ,u=z?FZ.s:Math.min(w/(L+B*.5),h/(H+B*.38)),x=z?FZ.ox:(o.x??0)+(o.l??110),y=z?FZ.oy:o.y??(o.t??30)+(H+B*.38)*u;
 return {u,x,y,L,B,H,p:(a,b,c)=>[x+(a+b*.5)*u,y-(c+b*.38)*u],W:z?FZ.w:x+(L+B*.5)*u+(o.r??110),T:z?FZ.h:y+(o.b??58),tf:[u,x,y].join(',')}}
const fF=(P,c,[a,b]=[0,P.L],[d,e]=[0,P.H],k=0)=>poly([P.p(a,k,d),P.p(b,k,d),P.p(b,k,e),P.p(a,k,e)],c);
const fT=(P,c,[a,b]=[0,P.L],[d,e]=[0,P.B],k=P.H)=>poly([P.p(a,d,k),P.p(b,d,k),P.p(b,e,k),P.p(a,e,k)],c);
const fS=(P,c,[a,b]=[0,P.B],[d,e]=[0,P.H],k=P.L)=>poly([P.p(k,a,d),P.p(k,b,d),P.p(k,b,e),P.p(k,a,e)],c);
const solid=(P,x=[0,P.L],y=[0,P.B],z=[0,P.H],c='s')=>fF(P,c+'1',x,z,y[0])+fT(P,c+'2',x,y,z[1])+fS(P,c+'3',y,z,x[1]);
/* a solid made of equal blocks, a by b by c each */
const blocks=(P,n,m,k,a=1,b=1,c=1,z0=0,cl='s')=>seq(n).map(i=>seq(k).map(j=>fF(P,cl+'1',[i*a,i*a+a],[(z0+j)*c,(z0+j+1)*c])).join('')+seq(m).map(j=>fT(P,cl+'2',[i*a,i*a+a],[j*b,j*b+b],(z0+k)*c)).join('')).join('')+seq(m).map(i=>seq(k).map(j=>fS(P,cl+'3',[i*b,i*b+b],[(z0+j)*c,(z0+j+1)*c],n*a)).join('')).join('');
const E3=(P,a,b,c='ln')=>l_(...P.p(...a),...P.p(...b),c);
const hid=P=>E3(P,[0,0,0],[0,P.B,0],'dh')+E3(P,[0,P.B,0],[P.L,P.B,0],'dh')+E3(P,[0,P.B,0],[0,P.B,P.H],'dh');
const wire=P=>fF(P,'ln')+fT(P,'ln')+fS(P,'ln');
const tank=(P,w)=>hid(P)+(w>0?solid(P,[0,P.L],[0,P.B],[0,w],'w'):'')+wire(P);
/* words beside the length, the breadth and the height */
const dL=(P,t,d=18)=>{const a=P.p(0,0,0),b=P.p(P.L,0,0);return dim(a[0],a[1]+d,b[0],b[1]+d,t,0,20)};
const dB=(P,t,d=14)=>{const a=P.p(P.L,0,0),b=P.p(P.L,P.B,0);return dim(a[0]+d,a[1]+d*.6,b[0]+d,b[1]+d*.6,t,38,14)};
const dH=(P,t,h=P.H,d=16)=>{const a=P.p(0,0,0),b=P.p(0,0,h);return dim(a[0]-d,a[1],b[0]-d,b[1],t,-12-6.6*Math.max(4,strip(t).length),0)};
/* ---------- manipulatives ---------- */
const fm=x=>String(Math.round(x*1000)/1000).replace(/^\d{5,}/,m=>m.replace(/\B(?=(\d{3})+$)/g,'\u00a0')),ok3=x=>Math.abs(x*1000-Math.round(x*1000))<1e-6;
const cm=x=>fm(x)+'\u00a0cm',c2=x=>fm(x)+'\u00a0cm²',c3=x=>fm(x)+'\u00a0cm³',lt=x=>fm(x)+'\u00a0ℓ';
const lim=(x,a,b,n)=>!(x>=a)||x>b?`Use ${a} to ${b} for the ${n}.`:'',nt=(...a)=>a.every(ok3)?'':'The answer has too many decimal places. Use simpler numbers.';
const gw=(a,b='')=>`<div class="gw ${b?'g2':''}"><div>${a}</div>${b?`<div>${b}</div>`:''}</div>`;
const root=(x,n='')=>`<span class="rad">${n?`<sup>${n}</sup>`:''}<i>√</i><span>${x}</span></span>`,cb=x=>root(fm(x),3),sq=x=>root(fm(x));
const cbr=x=>Math.round(Math.cbrt(x)),sqr=x=>Math.round(Math.sqrt(x));
const flat=(a,n=8)=>{const s=[...a].sort((x,y)=>x-y);return s[2]/s[0]>n?`One edge is more than ${n} times as long as another. Use edges that are closer, so that the figure is easy to see.`:''};
/* every cuboid with whole-number edges, longest edge first */
const ways=N=>{const o=[];for(let a=1;a*a*a<=N;a++)if(N%a===0)for(let b=a;a*b*b<=N;b++)if(N/a%b===0)o.push([N/a/b,b,a]);return o};
const pairs=A=>seq(Math.floor(Math.sqrt(A))).map(i=>i+1).filter(i=>A%i===0).map(i=>[A/i,i]);
const two=A=>{const z=A%1?[]:pairs(A),l=z[z.length-1];return l&&l[0]/l[1]<=4?l:[Math.sqrt(A)*1.2,Math.sqrt(A)/1.2]};
const NM={l:'length',b:'breadth',h:'height'},FC={h:['base','length and the breadth'],b:['front face','length and the height'],l:['side face','breadth and the height']};
/* the face that meets the edge at right angles */
const face=(P,k,c)=>k==='h'?fT(P,c,[0,P.L],[0,P.B],0):k==='b'?fF(P,c):fS(P,c);
const slices=(P,k,n)=>seq(n-1).map(i=>{const z=(i+1)/n;return k==='h'?fT(P,'gr',[0,P.L],[0,P.B],P.H*z):k==='b'?fF(P,'gr',[0,P.L],[0,P.H],P.B*z):fS(P,'gr',[0,P.B],[0,P.H],P.L*z)}).join('');
const pickE=(P,k,c='lp')=>k==='h'?E3(P,[P.L,0,0],[P.L,0,P.H],c):k==='b'?E3(P,[P.L,0,0],[P.L,P.B,0],c):E3(P,[0,0,0],[P.L,0,0],c);
const dE=(P,k,t)=>k==='h'?dH(P,t):k==='b'?dB(P,t):dL(P,t);
const shape=(k,E,A)=>{const [a,b]=two(A);return k==='h'?[a,b,E]:k==='b'?[a,E,b]:[E,a,b]};
const mid=(P,k)=>{const q=k==='h'?P.p(P.L/2,P.B/2,0):k==='b'?P.p(P.L/2,0,P.H/2):P.p(P.L,P.B/2,P.H/2);return q};
const UNK=[['u','Find the',[['l','Length'],['b','Breadth'],['h','Height']]]];
const TL={
 blk:{l:'Build with 1-cm cubes',slug:'build-with-cubes',sub:'How many layers are there?',f:[['n','Number of cubes','n'],['l','Length (cm)','n'],['b','Breadth (cm)','n']],d:{n:'27',l:'3',b:'3'},tip:'Drag a blue dot to change the length or the breadth.',
  ok:v=>lim(v.n,1,240,'number of cubes')||lim(v.l,1,24,'length')||lim(v.b,1,24,'breadth')||(v.n%(v.l*v.b)?`${v.n} cubes do not make full layers of ${v.l} × ${v.b}. Change the length or the breadth.`:v.n/v.l/v.b>24?'This is too tall to draw. Use a longer length or breadth.':''),
  rnd:()=>{const n=one([12,16,18,20,24,27,30,32,36,40,48,60,64,72]),w=one(ways(n).filter(z=>z[0]<=12)),s=[...w].sort(()=>Math.random()-.5);return {n:String(n),l:String(s[0]),b:String(s[1])}},
  drag(h,[x,y],v){const o=h==='L'?'b':'l',M=v.n/v[o],c=seq(24).map(i=>i+1).filter(i=>M%i===0&&M/i<=24),g=h==='L'?x:y/.38;const z=c.reduce((p,q)=>Math.abs(Math.log(q/Math.max(g,.1)))<Math.abs(Math.log(p/Math.max(g,.1)))?q:p);return h==='L'?{...v,l:z}:{...v,b:z}},
  draw(v){const {n,l,b}=v,h=n/l/b,st=S.step=clamp(S.step,0,3),P=C3(l,b,h,460,280,{drag:1,r:120}),W=ways(n);
   const c=[cap(`A cuboid is made of ${n} 1-cm cubes. The bottom layer is ${l} by ${b}. How many layers are there?`,'Drag a blue dot to change the bottom layer.'),cap(`Cubes in 1 layer = ${l} × ${b} = {{${l*b}}}`,'Length × Breadth gives the number of cubes in 1 layer.'),cap(`Number of layers = ${fr(n,`${l} × ${b}`)} = {{${h}}}`,`Each layer is 1 cm high, so the height is {{${cm(h)}}}.`),cap(`${n} cubes can make {{${W.length}}} different cuboid${W.length>1?'s':''}.`,`<span class="dn2">${W.slice(0,14).map(w=>`<span class="z">${w.join(' × ')}</span>`).join('')}${W.length>14?'<span class="z">…</span>':''}</span>`,cbr(n)**3===n?`One of them is a cube, because ${n} = ${cbr(n)} × ${cbr(n)} × ${cbr(n)}.`:`None of them is a cube.`)][st];
   const nl=st>=2?h:1,g=seq(nl).map(i=>`<g class="lay" data-i="${i}">${blocks(P,l,b,1,1,1,1,i)}</g>`).join('');
   return c+gw(G(P.W,P.T,(st<2?hid(P)+(h>1?wire(P):''):'')+g+dL(P,cm(l),30)+dB(P,cm(b),30)+dH(P,st>=2?q(1,cm(h)):Q)+hdl('L',...P.p(l,0,0))+hdl('B',...P.p(l,b,0)),'Cuboid made of cubes',P.tf))+'|4'}},
 edg:{l:'Find an edge',slug:'find-an-edge',sub:'We know the volume and two edges',f:[['v','Volume (cm³)','v'],['x','One edge we know (cm)','v'],['y','Other edge we know (cm)','v']],d:{v:'24',x:'4',y:'3'},tg:UNK,dt:{u:'h'},tip:'Choose which edge is unknown.',
  ok:(v,X)=>lim(v.v,1,99999,'volume')||lim(v.x,.1,500,'edge')||lim(v.y,.1,500,'other edge')||nt(v.v/v.x/v.y)||flat([v.x,v.y,v.v/v.x/v.y]),rnd:()=>{const x=rnd(2,20),y=rnd(2,20);return {x:String(x),y:String(y),v:String(x*y*rnd(2,20))}},
  draw(v,n,X){const u=X.u,z=v.v/v.x/v.y,[l,b,h]=u==='l'?[z,v.x,v.y]:u==='b'?[v.x,z,v.y]:[v.x,v.y,z],E={l,b,h},k=['l','b','h'].filter(i=>i!==u),P=C3(l,b,h,400,260),st=S.step=clamp(S.step,0,3),U=cap1(NM[u]),A=v.x*v.y;
   const c=[cap(`The volume of the cuboid is ${c3(v.v)}. Find the ${NM[u]}.`,'Length × Breadth × Height = Volume'),cap(`${fm(v.x)} × ${fm(v.y)} × ${U} = ${fm(v.v)}`,`${cap1(NM[k[0]])} × ${cap1(NM[k[1]])} = {{${c2(A)}}}. This is the area of the pink face.`),cap(`${U} = ${fr(fm(v.v),`${fm(v.x)} × ${fm(v.y)}`)} = {{${cm(z)}}}`,'Divide the volume by the two edges that we know.'),cap(`Check: ${fm(l)} × ${fm(b)} × ${fm(h)} = {{${c3(v.v)}}}`,`The ${NM[u]} is ${S.blanks?'?':cm(z)}.`)][st];
   const g=st?hid(P)+face(P,u,'hf')+wire(P)+pickE(P,u):solid(P);
   return c+gw(G(P.W,P.T,g+['l','b','h'].map(i=>dE(P,i,i===u?(st>=2?q(1,cm(z)):Q):cm(E[i]))).join(''),'Cuboid'))+'|4'}},
 cub:{l:'Edge of a cube',slug:'edge-of-a-cube',sub:'Cube root and square root',f:[['x','Volume (cm³) or area (cm²)','n']],d:{x:'729'},tg:[['m','We know the',[['v','Volume'],['a','Area of a face']]]],dt:{m:'v'},tip:'Drag the blue dot to try different edges.',
  ok:(v,X)=>{const V=X.m==='v',e=V?cbr(v.x):sqr(v.x);return !v.x||(V?e**3:e*e)!==v.x?`${v.x||0} is not made by multiplying a whole number by itself${V?' 3 times':''}. Try ${V?'343, 1728 or 3375':'81, 196 or 289'}.`:lim(e,2,40,'edge')},rnd:X=>{const e=rnd(3,30);return {x:String(X.m==='v'?e**3:e*e)}},
  drag:(h,[x],v)=>({x:v.x,g:clamp(Math.round(x),1,Math.ceil((cur().m==='v'?cbr(v.x):sqr(v.x))/10)*10+(((cur().m==='v'?cbr(v.x):sqr(v.x))%10)?0:10))}),
  draw(v,n,X){const V=X.m==='v',N=v.x,e=V?cbr(N):sqr(N),lo=(e%10?Math.floor(e/10)*10:e-10)||1,hi=lo===1?10:lo+(e%10?10:20),top=hi,st=S.step=clamp(S.step,0,3),g=st===3?e:st===0?+(X.v.g??Math.round(top/2)):st===1?lo:e,F=x=>V?x**3:x*x,ex=x=>V?`${x} × ${x} × ${x}`:`${x} × ${x}`,un=V?c3:c2,d=N%10,can=seq(10).filter(i=>F(i)%10===d),r=F(g);
   const u=Math.min(430/(top*1.5),280/(top*1.38)),P=C3(g,g,g,0,0,{l:110,y:30+top*1.38*u});P.u=u;P.p=(a,b,c)=>[P.x+(a+b*.5)*u,P.y-(c+b*.38)*u];
   const c=[cap(`The ${V?'volume of the cube':'area of each face of the cube'} is ${un(N)}. How long is one edge?`,`Try ${cm(g)}: ${ex(g)} = <b>${fm(r)}</b>. ${r<N?'Too small.':r>N?'Too large.':'That is it!'}`),
    cap(`${ex(lo)} = ${fm(F(lo))} is too small. ${ex(hi)} = ${fm(F(hi))} is too large.`,`The edge is between {{${lo} cm}} and {{${hi} cm}}.`),
    cap(V?`${fm(N)} ends in ${d}. The edge must end in {{${can[0]}}}.`:`${fm(N)} ends in ${d}. The edge must end in {{${can.join(' or ')}}}.`,V?`${can[0]} × ${can[0]} × ${can[0]} = ${can[0]**3}. No other digit gives a cube that ends in ${d}.`:`${can.map(i=>`${i} × ${i} = ${i*i}`).join(' and ')}. Try the ${can.length>1?'numbers that end in these digits':'number that ends in this digit'}.`),
    cap(`${V?cb(N):sq(N)} = {{${e}}}`,`${ex(e)} = ${fm(N)}, so the edge is ${S.blanks?'?':cm(e)}.`,V?`We say: the cube root of ${fm(N)} is ${e}.`:`We say: the square root of ${fm(N)} is ${e}.`)][st];
   const show=st===2?'':(V?solid(P):solid(P)+fF(P,'hf'))+dL(P,st===3?q(1,cm(e)):cm(g))+(st===0?hdl('G',...P.p(g,0,0)):'');
   const ghost=st===1?(()=>{const Z=C3(hi,hi,hi,0,0,{l:110,y:P.y});Z.p=(a,b,c)=>[P.x+(a+b*.5)*u,P.y-(c+b*.38)*u];return fF(Z,'dh')+fT(Z,'dh')+fS(Z,'dh')+dim(P.x,P.y+62,P.x+hi*u,P.y+62,cm(hi),0,20)})():'';
   if(st===2){const lst=seq(10).map(i=>`<tr class="${can.includes(i)?'on':''}"><td>${i}</td><td>${i} × ${i}${V?` × ${i}`:''}</td><td>${String(F(i)).slice(0,-1)}<b>${F(i)%10}</b></td></tr>`),tb=a=>`<table class="dg"><tbody>${a.join('')}</tbody></table>`;return c+`<div class="dgs">${tb(lst.slice(0,5))}${tb(lst.slice(5))}</div>|4`}
   return c+gw(G(P.x+top*1.5*u+90,P.y+(st===1?104:58),ghost+show,'Cube',[u,P.x,P.y].join(',')))+'|4'}},
 fac:{l:'Edge from a face',slug:'edge-from-a-face',sub:'We know the volume and the area of one face',f:[['v','Volume (cm³)','v'],['a','Area of shaded face (cm²)','v']],d:{v:'1050',a:'70'},tg:[['u','Shaded face',[['h','Base'],['b','Front'],['l','Side']]]],dt:{u:'h'},tip:'Choose which face is shaded.',
  ok:v=>lim(v.v,1,99999,'volume')||lim(v.a,1,9999,'area')||nt(v.v/v.a)||flat([...two(v.a),v.v/v.a]),rnd:()=>{const a=rnd(3,15)*rnd(3,15);return {a:String(a),v:String(a*rnd(3,24))}},
  draw(v,n,X){const u=X.u,E=v.v/v.a,D=shape(u,E,v.a),P=C3(...D,400,260),st=S.step=clamp(S.step,0,3),U=cap1(NM[u]),o=['l','b','h'].filter(i=>i!==u).map(i=>NM[i]);
   const c=[cap(`The volume is ${c3(v.v)}. The area of the shaded face is ${c2(v.a)}. Which edge can we find?`,'Look at the edges of the shaded face. Which edge is not one of them?'),cap(`We can find the {{${NM[u]}}}.`,`The ${NM[u]} is at right angles to the shaded face. The area is ${cap1(o[0])} × ${cap1(o[1])}, but it does not tell us each of them.`),cap(`${U} = ${fr(fm(v.v),fm(v.a))} = {{${cm(E)}}}`,`Area of shaded face × ${U} = Volume`),cap(`Check: ${fm(v.a)} × ${fm(E)} = {{${c3(v.v)}}}`,E%1?'':`The cuboid is like ${fm(E)} slices. Each slice is 1 cm thick and has a volume of ${c3(v.a)}.`)][st];
   return c+gw(G(P.W,P.T,hid(P)+face(P,u,'hf')+(st===3&&E%1===0&&E<=40?slices(P,u,E):'')+wire(P)+(st?pickE(P,u)+dE(P,u,st>=2?q(1,cm(E)):Q):'')+t_(...mid(P,u),c2(v.a),22),'Cuboid with a shaded face'))+'|4'}},
 are:{l:'Area of a face',slug:'area-of-a-face',sub:'We know the volume and one edge',f:[['v','Volume (cm³)','v'],['e','Edge we know (cm)','v']],d:{v:'960',e:'8'},tg:[['u','Edge we know',[['l','Length'],['b','Breadth'],['h','Height']]]],dt:{u:'h'},tip:'Choose which edge we know.',
  ok:v=>lim(v.v,1,99999,'volume')||lim(v.e,.1,500,'edge')||nt(v.v/v.e)||flat([...two(v.v/v.e),v.e]),rnd:()=>{const a=rnd(3,15)*rnd(3,15),e=rnd(3,24);return {e:String(e),v:String(a*e)}},
  draw(v,n,X){const u=X.u,A=v.v/v.e,D=shape(u,v.e,A),P=C3(...D,400,260),st=S.step=clamp(S.step,0,3),U=cap1(NM[u]),pr=A%1?[]:pairs(A),r=sqr(A),is=r*r===A;
   const c=[cap(`The volume is ${c3(v.v)}. The ${NM[u]} is ${cm(v.e)}. Find the area of the shaded face.`,`The shaded face is the ${FC[u][0]}.`),cap(`Area of shaded face × ${fm(v.e)} = ${fm(v.v)}`,`The shaded face is made by the ${FC[u][1]}, and the ${NM[u]} is at right angles to it.`),cap(`Area = ${fm(v.v)} ÷ ${fm(v.e)} = {{${c2(A)}}}`,'Area is measured in square units.'),cap(is?`If the shaded face is a square, each side is ${sq(A)} = {{${cm(r)}}}.`:'Can we find the other two edges?',pr.length?`With whole numbers, the other two edges can be:<br><span class="dn2">${pr.slice(-8).map(p=>`<span class="z">${p[0]} × ${p[1]}</span>`).join('')}</span>`:'No. Many pairs of numbers give this area.',is?'':pr.length?'We need one more fact to know which pair it is.':'')][st];
   return c+gw(G(P.W,P.T,hid(P)+face(P,u,'hf')+wire(P)+pickE(P,u)+dE(P,u,cm(v.e))+t_(...mid(P,u),st>=2?q(1,c2(A)):Q,22),'Cuboid with a shaded face'))+'|4'}},
 wat:{l:'Water in a tank',slug:'water-in-a-tank',sub:'Height of water, volume and litres',f:[['l','Length (cm)','v'],['b','Breadth (cm)','v'],['h','Height of tank (cm)','v'],['w','Water: litres, or height (cm)','v']],d:{l:'40',b:'25',h:'60',w:'45'},tg:[['m','We know the water’s',[['v','Volume (ℓ)'],['h','Height (cm)']]]],dt:{m:'v'},tip:'Drag the blue dot to change the water level.',
  ok:(v,X)=>{const w=X.m==='h'?v.w:v.w*1000/v.l/v.b,V=v.l*v.b*w;return lim(v.l,1,500,'length')||lim(v.b,1,500,'breadth')||lim(v.h,1,500,'height')||(!(v.w>0)?'Type the amount of water.':w>v.h+1e-9?'The water is higher than the tank. Use less water.':'')||nt(w,V/1000,v.l*v.b*v.h/1000)||flat([v.l,v.b,v.h])},
  rnd:X=>{const l=rnd(3,12)*5,b=rnd(2,8)*5,h=rnd(4,12)*5,w=rnd(1,h-1);return {l:String(l),b:String(b),h:String(h),w:X.m==='h'?String(w):String(Math.round(l*b*w)/1000)}},
  drag(k,[x,y],v,X){const w=clamp(Math.round(y),1,v.h);return {...v,w:X.m==='h'?w:v.l*v.b*w/1000}},
  draw(v,n,X){const H=X.m==='h',{l,b,h}=v,w=H?v.w:v.w*1000/l/b,V=l*b*w,A=l*b*h,P=C3(l,b,h,380,290,{drag:1,r:190}),st=S.step=clamp(S.step,0,4),E=h-w,full=E<1e-9;
   const need=cap(`Water needed = ${fm(l)} × ${fm(b)} × ${fm(E)} = ${c3(A-V)} = {{${lt((A-V)/1000)}}}`,`<b>Another way:</b> the full tank holds ${lt(A/1000)}, and ${fm(A/1000)} − ${fm(V/1000)} = ${S.blanks?'?':fm((A-V)/1000)}.`),em=cap(`Height without water = ${fm(h)} − ${fm(w)} = {{${cm(E)}}}`,full?'The tank is full.':'How much more water will fill the tank?');
   const c=H?[cap(`The tank is ${fm(l)} cm by ${fm(b)} cm by ${fm(h)} cm. The water is ${cm(w)} high. How many litres of water are there?`,'Drag the blue dot to change the water level.'),cap(`Volume of water = ${fm(l)} × ${fm(b)} × ${fm(w)} = {{${c3(V)}}}`,'The water is a cuboid. Use the height of the water, not the height of the tank.'),cap(`${c3(V)} = {{${lt(V/1000)}}}`,'1000 cm³ = 1 ℓ'),em,need][st]
    :[cap(`The tank is ${fm(l)} cm by ${fm(b)} cm by ${fm(h)} cm. It has ${lt(v.w)} of water. How high is the water?`,'Drag the blue dot to change the amount of water.'),cap(`${lt(v.w)} = {{${c3(V)}}}`,'1 ℓ = 1000 cm³. The edges are in cm, so change litres to cm³ first.'),cap(`Height of water = ${fr(fm(V),`${fm(l)} × ${fm(b)}`)} = {{${cm(w)}}}`,'The water is a cuboid with the same base as the tank.'),em,need][st];
   const kn=H||st>=2,a=P.p(l,b,0),e=P.p(l,b,h),r=P.p(l,b,w),hx=14;
   return c+gw(G(P.W,P.T,tank(P,w)+(st>=3&&!full?fF(P,'hf',[0,l],[w,h])+fT(P,'hf')+fS(P,'hf',[0,b],[w,h]):'')+dL(P,cm(l))+dB(P,cm(b))+dim(e[0]+84,a[1],e[0]+84,e[1],cm(h),50,0)+(kn?dH(P,H?cm(w):q(1,cm(w)),w):dH(P,Q,w))+(st===0?hdl('W',...P.p(l/2,0,w)):''),'Tank of water',P.tf))+'|5'}},
 scl:{l:'Change the edges',slug:'change-the-edges',sub:'What happens to the volume?',f:[['l','Length (cm)','v'],['b','Breadth (cm)','v'],['h','Height (cm)','v'],['k','Times as long','n']],d:{l:'4',b:'3',h:'2',k:'2'},tg:[['m','Edges that change',[['1','1 edge'],['2','2 edges'],['3','All 3']]]],dt:{m:'3'},tip:'Type 2, 3 or 4 for “Times as long”.',
  ok:(v,X)=>lim(v.l,1,200,'length')||lim(v.b,1,200,'breadth')||lim(v.h,1,200,'height')||lim(v.k,2,4,'number of times')||nt(v.l*v.b*v.h)||flat([v.l,v.b,v.h],5),rnd:()=>({l:String(rnd(2,10)),b:String(rnd(2,8)),h:String(rnd(2,8)),k:String(rnd(2,3))}),
  draw(v,n,X){const {l,b,h,k}=v,m=+X.m,kb=m>1?k:1,kh=m>2?k:1,L=l*k,B=b*kb,H=h*kh,V=l*b*h,t=k**m,st=S.step=clamp(S.step,0,3),Z=C3(L,B,H,420,270,{x:0}),u=Z.u,wd=(l+b*.5)*u,A=C3(l,b,h,wd,1e9,{y:Z.y}),x2=A.x+wd+150,P=C3(L,B,H,420,270,{l:x2,y:Z.y});A.u=u;
   const nm=m===1?'The length becomes':m===2?'The length and the breadth become':'All 3 edges become',ks=seq(m).map(()=>k).join(' × ');
   const c=[cap(`${nm} ${k} times as long. What happens to the volume?`,'Make a guess first.'),cap(`Volume at first = ${fm(l)} × ${fm(b)} × ${fm(h)} = {{${c3(V)}}}`,'Find the volume of the small cuboid.'),cap(`New volume = ${fm(L)} × ${fm(B)} × ${fm(H)} = {{${c3(V*t)}}}`,`${fm(V*t)} ÷ ${fm(V)} = {{${t}}}, so the volume is ${S.blanks?'?':t} times as large.`),cap(`${m===1?k:ks+' ='} ${m===1?'':`{{${t}}}`} small cuboids fit in the large cuboid.`.replace('  ',' '),m===1?'Only 1 edge changes, so multiply by this number 1 time.':`Multiply by ${k} once for each edge that changes.`)][st];
   return c+gw(G(P.W,Z.y+58,solid(A)+dL(A,cm(l))+dB(A,cm(b))+dH(A,cm(h))+(st===3?blocks(P,k,kb,kh,l,b,h):solid(P))+dL(P,cm(L))+dB(P,cm(B))+dH(P,cm(H)),'Two cuboids'))+'|4'}},
 pak:{l:'Pack the box',slug:'pack-the-box',sub:'Do the blocks really fit?',f:[['l','Box: length (cm)','n'],['b','Box: breadth (cm)','n'],['h','Box: height (cm)','n'],['x','Block: length (cm)','n'],['y','Block: breadth (cm)','n'],['z','Block: height (cm)','n']],d:{l:'10',b:'8',h:'5',x:'4',y:'2',z:'2'},tip:'The blocks can be turned, but they all face the same way.',
  ok:v=>['l','b','h'].map((k,i)=>lim(v[k],2,40,'box’s '+['length','breadth','height'][i])).find(Boolean)||['x','y','z'].map((k,i)=>lim(v[k],1,40,'block’s '+['length','breadth','height'][i])).find(Boolean)||flat([v.l,v.b,v.h],5)||(!best(v).n?'The block does not fit in the box. Use a smaller block.':best(v).n>400?'There are too many blocks to draw. Use a larger block.':''),
  rnd:()=>({l:String(rnd(6,16)),b:String(rnd(6,12)),h:String(rnd(4,10)),x:String(rnd(2,5)),y:String(rnd(2,4)),z:String(rnd(1,3))}),
  draw(v){const {l,b,h,x,y,z}=v,V=l*b*h,W=x*y*z,o=best(v),d=V/W,st=S.step=clamp(S.step,0,3),P=C3(l,b,h,360,250,{l:110,r:120}),A=C3(x,y,z,0,0,{l:P.W+60,y:P.y});A.u=P.u;A.p=(a,b2,c)=>[A.x+(a+b2*.5)*P.u,A.y-(c+b2*.38)*P.u];
   const dv=(a,e)=>a%e?`${a} ÷ ${e} = ${Math.floor(a/e)} remainder ${a%e}`:`${a} ÷ ${e} = ${a/e}`,all=o.n*W===V;
   const c=[cap(`What is the greatest number of ${cm(x)} by ${cm(y)} by ${cm(z)} blocks that can go in the box?`,`The box is ${l} cm by ${b} cm by ${h} cm. All the blocks face the same way.`),cap(`${fm(V)} ÷ ${fm(W)} = {{${ok3(d)?fm(d):'about '+(Math.round(d*10)/10)}}}`,'Volume of box ÷ Volume of 1 block. Can this many blocks really go in the box?'),cap(`{{${o.c[0]}}} along the length, {{${o.c[1]}}} along the breadth, {{${o.c[2]}}} layer${o.c[2]>1?'s':''}`,`${dv(l,o.e[0])}, &nbsp;${dv(b,o.e[1])}, &nbsp;${dv(h,o.e[2])}`),cap(`Number of blocks = ${o.c.join(' × ')} = {{${o.n}}}`,all?'The blocks fill the box exactly, so dividing the volumes gives the same answer.':`The blocks take up ${c3(o.n*W)}. The empty space is ${S.blanks?'?':c3(V-o.n*W)}.`,all?'':'Dividing the volumes works only when the blocks fill the box with no gaps.')][st];
   return c+gw(G(A.x+(x+y*.5)*P.u+110,P.T,hid(P)+(st>=2?blocks(P,o.c[0],o.c[1],o.c[2],...o.e):'')+wire(P)+dL(P,cm(l))+dB(P,cm(b))+dH(P,cm(h))+solid(A)+dL(A,cm(x))+dB(A,cm(y))+dH(A,cm(z)),'Box and block'))+'|4'}}
};
function best(v){let o={n:0};for(const p of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const e=p.map(i=>[v.x,v.y,v.z][i]),c=[Math.floor(v.l/e[0]),Math.floor(v.b/e[1]),Math.floor(v.h/e[2])],n=c[0]*c[1]*c[2];if(n>o.n)o={n,c,e}}return o}
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,6}(\.\d{1,3})?\s*$/.test(s)?+s:null;
const P1={n:pN,v:pV,f:pF},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=(t.nm||[]).map(([k,,d])=>esc((X.n[k]||'').trim()||d)),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- word problems ---------- */
/* two tanks side by side with the same scale; each is [length, breadth, height, water, name] */
function tanks(a,b,ar=1){const w=t=>t[0]+t[1]*.5,h=t=>t[2]+t[1]*.38,u=Math.min(390/(w(a)+w(b)),290/Math.max(h(a),h(b))),y=40+Math.max(h(a),h(b))*u,mk=(t,x)=>{const P=C3(t[0],t[1],t[2],w(t)*u,1e9,{l:x,y});return P},A=mk(a,92),x2=A.x+w(a)*u+172,B=mk(b,x2);
 const draw=(P,t)=>tank(P,t[3])+(t[4]?t_(P.x+w(t)*u/2,y+66,t[4],22,'gn'):'');const mx=A.x+w(a)*u+70;
 return {A,B,w:B.x+w(b)*u+88,h:y+(a[4]?86:58),b:draw(A,a)+draw(B,b)+(ar?p_(`M${f1(mx-24)} 62H${f1(mx+24)}M${f1(mx+12)} 51L${f1(mx+25)} 62L${f1(mx+12)} 73`,'ar'):'')}}
const EN=t=>/^\?$/.test(t)?Q:t;
const box3=(a,b,c)=>`${fm(a)} cm by ${fm(b)} cm by ${fm(c)} cm`;
const whole=f=>{for(;;){const v=f();if(+v.l%1===0&&+v.l>5)return v}};
const TY={
 pou:{l:'Pour water out or in',f:[['l','Length of tank (cm)','v'],['b','Breadth of tank (cm)','v'],['w','Height of water at first (cm)','v'],['q','Water poured (cm³)','v']],d:{l:'38',b:'24',w:'15',q:'5472'},tg:[['d','Water is',[['out','Poured out'],['in','Poured in']]]],dt:{d:'out'},
  ok:(v,X)=>{const c=v.q/v.l/v.b;return X.d==='out'&&c>=v.w?'There is not enough water to pour out. Use a smaller amount.':nt(c)||flat([v.l,v.b,v.w+(X.d==='in'?c:0)])},rnd:()=>{const l=rnd(4,12)*5,b=rnd(3,8)*5,w=rnd(8,30);return {l:String(l),b:String(b),w:String(w),q:String(l*b*rnd(1,w-1))}},
  b(v,X){const {l,b,w,q}=v,o=X.d==='out',A=l*b,c=q/A,n=o?w-c:w+c,V=A*w,sg=o?'−':'+',T=Math.max(w,n)*1.35,F=tanks([l,b,T,w],[l,b,T,n]);
   return {fin:3,w:F.w,h:F.h,s:`A rectangular tank is ${cm(l)} long and ${cm(b)} wide. The water is ${cm(w)} high. ${c3(q)} of water is poured ${o?'out':'in'}. What is the new height of the water?`,b:e=>F.b+dL(F.A,cm(l))+dB(F.A,cm(b))+dH(F.A,cm(w),w)+dH(F.B,e?cm(n):Q,n),
   st:[{o:solid(F.A,undefined,undefined,[0,w],'h'),w:'Find the volume of water at first.',e:`Volume at first = ${fm(l)} × ${fm(b)} × ${fm(w)} = {{${c3(V)}}}`},{o:solid(F.B,undefined,undefined,[0,n],'h'),w:o?'Take away the water that is poured out.':'Add the water that is poured in.',e:`New volume = ${fm(V)} ${sg} ${fm(q)} = {{${c3(A*n)}}}`},{o:dH(F.B,cm(n),n),w:'The water is a cuboid with the same base as the tank.',e:`New height = ${fr(fm(A*n),`${fm(l)} × ${fm(b)}`)} = {{${cm(n)}}}`},{o:solid(F.B,undefined,undefined,o?[n,w]:[w,n],'h'),w:'<b>Another way:</b> find only the change in height.',e:`Change = ${fr(fm(q),`${fm(l)} × ${fm(b)}`)} = {{${cm(c)}}}<br>New height = ${fm(w)} ${sg} ${fm(c)} = {{${cm(n)}}}`}]}}},
 cbt:{l:'Pour into a cubical container',f:[['l','Length of Tank A (cm)','v'],['b','Breadth of Tank A (cm)','v'],['h','Height of Tank A (cm)','v'],['f','Fraction filled','f'],['w','Height of water in cube (cm)','v']],d:{l:'48',b:'18',h:'40',f:'3/4',w:'20'},
  ok:v=>{const [a,b]=v.f,A=v.l*v.b*v.h*a/b/v.w,e=sqr(A);return a>b||!a||!b?'Use a fraction from 0 to 1.':nt(v.h*a/b)||(Math.abs(e*e-A)>1e-6?`The base area is ${Math.round(A*100)/100} cm². Its square root is not a whole number, so change a number.`:e<v.w?'The cube is too small to hold the water. Use a smaller height of water.':flat([v.l,v.b,v.h]))},
  rnd:()=>whole(()=>{const e=rnd(3,9)*4,b=one([10,12,15,16,18,20,24]),w=rnd(2,e),h=rnd(4,12)*4,V=e*e*w,k=one([[1,2],[3,4],[1,4],[2,3]]);return {l:String(V/b/h*k[1]/k[0]),b:String(b),h:String(h),f:k.join('/'),w:String(w)}}),
  b(v){const {l,b,h,w}=v,[a,d]=v.f,H=h*a/d,V=l*b*H,A=V/w,e=sqr(A),F=tanks([l,b,h,H,'Tank A'],[e,e,e,w,'Cube']);
   return {fin:4,w:F.w,h:F.h,s:`Tank A is ${box3(l,b,h)}. It is ${fr(a,d)} filled with water. All the water is poured into an empty cubical container. The water in the cube is ${cm(w)} high. Find the edge of the cube.`,b:q=>F.b+dB(F.A,cm(b))+dH(F.A,cm(h))+t_(F.A.p(l/2,0,0)[0],F.A.y+22,cm(l),22)+dH(F.B,cm(w),w)+t_(F.B.p(e/2,0,0)[0],F.B.y+22,q?cm(e):Q,22),
   st:[{o:solid(F.A,undefined,undefined,[0,H],'h'),w:`The water is ${fr(a,d)} of the height of Tank A.`,e:`Height of water = ${fr(a,d)} × ${fm(h)} = {{${cm(H)}}}`},{o:solid(F.A,undefined,undefined,[0,H],'h'),w:'The volume of water does not change when it is poured.',e:`Volume of water = ${fm(l)} × ${fm(b)} × ${fm(H)} = {{${c3(V)}}}`},{o:fT(F.B,'hf',undefined,undefined,0),w:`In the cube, the water is ${cm(w)} high.`,e:`Base area = ${fr(fm(V),fm(w))} = {{${c2(A)}}}`},{o:E3(F.B,[0,0,0],[e,0,0],'hl'),w:'The base of a cube is a square.',e:`Edge of cube = ${sq(A)} = {{${cm(e)}}}`}]}}},
 two:{l:'Pour into a tank with water',f:[['l','Length of X (cm)','v'],['b','Breadth of X (cm)','v'],['h','Height of X (cm)','v'],['f','Fraction of X filled','f'],['e','Side of square base of Y (cm)','v'],['w','Height of water in Y (cm)','v']],d:{l:'40',b:'30',h:'20',f:'5/8',e:'20',w:'42'},
  ok:v=>{const [a,b]=v.f,r=v.l*v.b*v.h*a/b/v.e/v.e;return a>b||!a||!b?'Use a fraction from 0 to 1.':nt(v.h*a/b,r)||flat([v.l,v.b,v.h])||flat([v.e,v.e,v.w+r])},rnd:()=>whole(()=>{const e=rnd(2,6)*5,r=rnd(4,30),b=one([10,20,25,30]),h=rnd(2,8)*4,k=one([[1,2],[3,4],[1,4],[5,8]]);return {e:String(e),w:String(rnd(5,40)),b:String(b),h:String(h),f:k.join('/'),l:String(e*e*r/b/h*k[1]/k[0])}}),
  b(v){const {l,b,h,e,w}=v,[a,d]=v.f,H=h*a/d,V=l*b*H,r=V/e/e,F=tanks([l,b,h,H,'Container X'],[e,e,(w+r)*1.2,w,'Container Y']);
   return {w:F.w,h:F.h,s:`Container X is ${box3(l,b,h)}. It is ${fr(a,d)} filled with water. Container Y has a square base with sides of ${cm(e)}. The water in Y is ${cm(w)} high. All the water in X is poured into Y. Find the new height of the water in Y.`,b:()=>F.b+dB(F.A,cm(b))+dH(F.A,cm(h))+t_(F.A.p(l/2,0,0)[0],F.A.y+22,cm(l),22)+dH(F.B,cm(w),w)+t_(F.B.p(e/2,0,0)[0],F.B.y+22,cm(e),22),
   st:[{o:solid(F.A,undefined,undefined,[0,H],'h'),w:'Find the volume of water in Container X.',e:`Volume = ${fr(a,d)} × ${fm(l)} × ${fm(b)} × ${fm(h)} = {{${c3(V)}}}`},{o:solid(F.B,undefined,undefined,[w,w+r],'h'),w:'This water makes the water in Y go up. The base of Y is a square.',e:`Increase in height = ${fr(fm(V),`${fm(e)} × ${fm(e)}`)} = {{${cm(r)}}}`},{o:solid(F.B,undefined,undefined,[w,w+r],'h'),w:'Add the increase to the height at first.',e:`New height = ${fm(w)} + ${fm(r)} = {{${cm(w+r)}}}`}]}}},
 sam:{l:'Same height in two tanks',f:[['l','Length of Tank A (cm)','v'],['b','Breadth of Tank A (cm)','v'],['w','Height of water in A (cm)','v'],['m','Length of Tank B (cm)','v'],['n','Breadth of Tank B (cm)','v']],d:{l:'10',b:'5',w:'40',m:'15',n:'5'},
  ok:v=>nt(v.l*v.b*v.w/(v.l*v.b+v.m*v.n))||flat([v.l,v.b,v.w])||flat([v.m,v.n,v.w]),rnd:()=>({l:String(rnd(2,6)*5),b:String(rnd(1,4)*5),w:String(rnd(6,20)*3),m:String(rnd(2,8)*5),n:String(rnd(1,4)*5)}),
  b(v){const {l,b,w,m,n}=v,A=l*b,B=m*n,V=A*w,h=V/(A+B),F=tanks([l,b,w,w,'Tank A'],[m,n,Math.max(h*1.3,w*.55),0,'Tank B'],1),g=(P,z)=>solid(P,undefined,undefined,[0,z],'h');
   return {fin:3,w:F.w,h:F.h,s:`Tank A is ${box3(l,b,w)} and is full of water. Tank B has a base of ${fm(m)} cm by ${fm(n)} cm and is empty. Water is poured from Tank A into Tank B until the water in both tanks has the same height. Find this height.`,b:e=>F.b+dB(F.A,cm(b))+dH(F.A,cm(w))+t_(F.A.p(l/2,0,0)[0],F.A.y+22,cm(l),22)+dB(F.B,cm(n))+t_(F.B.p(m/2,0,0)[0],F.B.y+22,cm(m),22)+(e?dH(F.B,cm(h),h):''),
   st:[{o:g(F.A,w),w:'The total volume of water does not change.',e:`Volume of water = ${fm(l)} × ${fm(b)} × ${fm(w)} = {{${c3(V)}}}`},{o:fT(F.A,'hf',undefined,undefined,0)+fT(F.B,'hf',undefined,undefined,0),w:'The heights are the same, so think of 1 cuboid of water that covers both bases.',e:`Total base area = ${fm(A)} + ${fm(B)} = {{${c2(A+B)}}}`},{o:g(F.A,h)+g(F.B,h),w:'Divide the volume by the total base area.',e:`Height = ${fr(fm(V),fm(A+B))} = {{${cm(h)}}}`},{o:g(F.A,h)+g(F.B,h),w:'Check the volume of water in both tanks.',e:`${fm(A)} × ${fm(h)} + ${fm(B)} × ${fm(h)} = {{${c3(V)}}}`}]}}},
 tap:{l:'Fill a tank from a tap',f:[['l','Length of tank (cm)','v'],['b','Breadth of tank (cm)','v'],['h','Height of tank (cm)','v'],['w','Height of water at first (cm)','v'],['r','Water from tap (ℓ per min)','v']],d:{l:'50',b:'40',h:'100',w:'0',r:'20'},
  ok:v=>v.w>=v.h?'The tank is already full. Use a smaller height of water.':!v.r?'Type how much water flows in 1 minute.':nt(v.l*v.b*(v.h-v.w)/1000,v.l*v.b*(v.h-v.w)/1000/v.r)||flat([v.l,v.b,v.h]),rnd:()=>{const h=rnd(3,10)*10;return {l:String(rnd(3,10)*10),b:String(rnd(2,6)*10),h:String(h),w:String(rnd(0,h/10-1)*10),r:String(one([4,5,6,8,10,12,15,20]))}},
  b(v){const {l,b,h,w,r}=v,E=h-w,V=l*b*E,t=V/1000/r,P=C3(l,b,h,300,260,{t:86,r:120}),c=P.p(l*.35,b*.5,h),tp=p_(`M${f1(c[0]-56)} ${f1(c[1]-46)}H${f1(c[0]+8)}V${f1(c[1]-24)}H${f1(c[0]-12)}V${f1(c[1]-30)}H${f1(c[0]-56)}ZM${f1(c[0]-30)} ${f1(c[1]-46)}V${f1(c[1]-60)}M${f1(c[0]-44)} ${f1(c[1]-60)}H${f1(c[0]-16)}`,'tp'),z=P.p(0,0,w)[1]-P.p(0,b*.5,0)[1]+P.p(0,0,0)[1];
   return {w:P.W,h:P.T,s:`A rectangular tank is ${box3(l,b,h)}. ${w?`The water in it is ${cm(w)} high.`:'It is empty.'} Water flows in from a tap at ${lt(r)} per minute. How long does it take to fill the tank to the brim?`,b:()=>tank(P,w)+l_(c[0]-2,c[1]-22,c[0]-2,P.p(l*.35,b*.5,w)[1],'fl')+tp+dL(P,cm(l))+dB(P,cm(b))+dH(P,cm(h)),
   st:[...(w?[{o:solid(P,undefined,undefined,[w,h],'h'),w:'Find the height of the empty part.',e:`Height to fill = ${fm(h)} − ${fm(w)} = {{${cm(E)}}}`}]:[]),{o:solid(P,undefined,undefined,[w,h],'h'),w:'Find the volume of the empty part.',e:`Volume to fill = ${fm(l)} × ${fm(b)} × ${fm(E)} = {{${c3(V)}}}`},{o:solid(P,undefined,undefined,[w,h],'h'),w:'1000 cm³ = 1 ℓ',e:`${c3(V)} = {{${lt(V/1000)}}}`},{o:solid(P,undefined,undefined,[w,h],'w'),w:`${lt(r)} flows in every minute.`,e:`Time = ${fm(V/1000)} ÷ ${fm(r)} = {{${fm(t)} min}}`}]}}},
 cut:{l:'Cut into identical cubes',f:[['v','Volume of cuboid (cm³)','n'],['n','Number of cubes in a row','n']],d:{v:'2187',n:'3'},
  ok:v=>{const c=v.v/v.n,e=cbr(c);return lim(v.n,2,8,'number of cubes')||(!v.v||e**3!==c?`${v.v||0} ÷ ${v.n} is not the volume of a cube with a whole-number edge. Change the volume.`:lim(e,1,30,'edge'))},rnd:()=>{const n=rnd(2,6);return {n:String(n),v:String(n*rnd(2,15)**3)}},
  b(v){const n=v.n,c=v.v/n,e=cbr(c),P=C3(n,1,1,420,220,{t:50});
   return {fin:3,w:P.W,h:P.T,s:`A cuboid has a volume of ${c3(v.v)}. It is cut into ${n} identical cubes. Find the edge of each cube and the length of the cuboid.`,b:q=>blocks(P,n,1,1)+dL(P,q?cm(n*e):Q),
   st:[{o:solid(P,[n-1,n],undefined,undefined,'h'),w:'The cubes are identical, so they have equal volumes.',e:`Volume of 1 cube = ${fm(v.v)} ÷ ${n} = {{${c3(c)}}}`},{o:E3(P,[0,0,0],[0,0,1],'hl'),w:`${e} × ${e} × ${e} = ${fm(c)}`,e:`Edge = ${cb(c)} = {{${cm(e)}}}`},{o:E3(P,[0,0,0],[n,0,0],'hl'),w:`The length is made of ${n} edges.`,e:`Length of cuboid = ${n} × ${e} = {{${cm(n*e)}}}`}]}}}
};
Object.values(TY).forEach(t=>{t.nm=[];t.tg??=[];t.dt??={};const ok=t.ok;t.ok=(v,X)=>{for(const [k,l,y] of t.f)if(y!=='f'){const e=lim(v[k],k==='w'&&t===TY.tap?0:1,99999,l.replace(/ \(.*/,'').toLowerCase().replace(/\bof (tank )?([abxy])\b/g,(m,a,b)=>'of '+(a?'Tank ':'')+b.toUpperCase()).replace(/ in ([ab xy])$/,(m,a)=>' in '+a.toUpperCase()));if(e)return e}return ok(v,X)}});
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='pou';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:{},...Y.dt}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],X=Y.b(vals(Y.f,P.v),P),tx=[],N=X.st.length+1,st=S.step=clamp(S.step,0,N-1),z=X.st[st-1];
 const bs=X.b(X.fin&&st>=X.fin&&!S.blanks).replace(/<text.*?<\/text>/g,m=>(tx.push(m),''));
 const wl=X.st.slice(0,st).map((c,i)=>`<div class="stp ${i===st-1?'now':''}"><span>${c.w}</span><b>${i===st-1?T(c.e):c.e.replace(/\{\{(.*?)\}\}/g,'$1')}</b></div>`).join('');
 stage.innerHTML=top('Word problems',Y.l)+`<div class="fitw"><p class="story">${X.s}</p><div class="gw g2 wk3"><div>${G(X.w,X.h,bs+(z?.o||'').replace(/<text.*?<\/text>/g,'')+tx.join(''),Y.l)}</div><div class="stps">${wl||'<div class="think">What stays the same? What changes?</div>'}</div></div></div>`+actions(N);
}
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['e','c','s','f','l']);
 const F=(b,t,P)=>`${G(P.W,P.T,b)}<small>${t}</small>`;
 if(k==='c'){const e=rnd(2,20);return [`${cb(e**3)}`,String(e)]}if(k==='s'){const e=rnd(4,30);return [sq(e*e),String(e)]}
 if(k==='l'){const n=rnd(2,90)/(rnd(0,1)?10:1);return rnd(0,1)?[`${lt(n)} = ? cm³`,c3(n*1000)]:[`${c3(n*1000)} = ? ℓ`,lt(n)]}
 const D=seq(3).map(()=>rnd(2,10));if(flat(D,4))return mk(k);const P=C3(...D,250,130,{l:100,r:110,t:20}),V=D[0]*D[1]*D[2],u=one(['l','b','h']),i={l:0,b:1,h:2}[u];
 if(k==='e')return [F(solid(P)+['l','b','h'].map((j,n)=>dE(P,j,n===i?Q:cm(D[n]))).join(''),`Volume = ${c3(V)}`,P),cm(D[i])];
 return [F(hid(P)+face(P,u,'hf')+wire(P)+dE(P,u,Q),`Volume = ${c3(V)}<br>Pink face = ${c2(V/D[i])}`,P),cm(D[i])];
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c6',JSON.stringify(S))}catch(e){}};
function render(dir=0){
const zm=stage.querySelector('.fitw')?.style.zoom;
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;if(S.tool==='blk'&&S.step===2)$$('.lay').forEach((g,i)=>i&&g.animate([{opacity:0,transform:'translateY(-70px)'},{opacity:1,transform:'none'}],{duration:380*f,delay:Math.min(260,1600/$$('.lay').length)*f*(i-1),easing:'ease-out',fill:'backwards'}));
  $$('.stp.now').forEach(e=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350*f,fill:'backwards'}))}
 if(!FZ)fit();else if(zm)stage.querySelector('.fitw').style.zoom=zm;panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=6;
const SLUG={...Object.fromEntries(TK.map(k=>[TL[k].slug,k])),'word-problems':'word','quick-questions':'quiz'};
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
  if(t==='word')h+=sel('wT','Problem',Object.entries(TY).map(([k,y])=>[k,y.l]));
  if(t==='quiz')h+=sel('qK','Questions',[['e','Find an edge'],['f','Edge from a face'],['c','Cube roots'],['s','Square roots'],['l','Litres and cm³'],['mix','A mix of all five']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="13" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type whole numbers.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="20" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${ty==='n'?'a whole number':ty==='f'?'a fraction like 3/4':'a number like 14 or 3.5'}.`;return P.ok(v,cur())||''}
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
try{const v=JSON.parse(localStorage.getItem('p6c6')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},...(typeof S.t[k].n==='object'?{n:{...S.t[k].n,...v.t[k].n}}:{})};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='blk';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
