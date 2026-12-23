/* Chapter 8: Algebra. app.js runs this when the chapter opens. */
CHAPTERS[8]=site=>{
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
let S={tool:'box',step:0,blanks:false,speed:'normal',t:{},word:{ty:'age',p:{}},quiz:{k:'mix',c:4,q:[]}};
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
/* ---------- manipulatives ---------- */
const fm=x=>String(Math.round(x*1000)/1000).replace(/^\d{5,}/,m=>m.replace(/\B(?=(\d{3})+$)/g,'\u00a0')),ok3=x=>Math.abs(x*1000-Math.round(x*1000))<1e-6,whole=x=>Math.abs(x-Math.round(x))<1e-9;
const lim=(x,a,b,n)=>!(x>=a)||x>b?`Use ${a} to ${b} for the ${n}.`:'';
const gw=(a,b='')=>`<div class="gw ${b?'g2':''}"><div>${a}</div>${b?`<div>${b}</div>`:''}</div>`;
const rc=(x,y,w,h,c,e='')=>`<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${e}></rect>`;
/* letters are in italics */
const V=l=>`<em class="v">${l}</em>`,km=(k,l)=>k===1?V(l):fm(k)+V(l),lt=(s,d)=>(String(s||'').replace(/&[^;]*;/g,'').match(/[a-zA-Z]/)||[d])[0];
const x_=(x,y,t,s=24,c='gt')=>`<text class="${c} ${/class="q"/.test(t)?'gq':''}" x="${f1(x)}" y="${f1(y)}" font-size="${s}">${String(t).replace(/<em class="v">(.*?)<\/em>/g,'\u0001$1\u0002').replace(/<[^>]+>/g,'').replace(/\u0001(.*?)\u0002/g,'<tspan font-style="italic">$1</tspan>')}</text>`;
/* a stacked fraction in a picture */
const fx_=(x,y,a,b,s=22,w=0)=>{const W=w||Math.max(24,s*.66*Math.max(strip(a).length,strip(b).length)+8);return x_(x,y-s*.68,a,s,'gn')+l_(x-W/2,y,x+W/2,y,'dm')+x_(x,y+s*.72,b,s,'gn')};
/* a brace; d is 1 below and -1 above */
function br_(a,b,y,d,t,s=24){const w=b-a,r=Math.min(10,w/4),m=(a+b)/2,h=r*d;return p_(`M${f1(a)} ${f1(y)}q0 ${f1(h)} ${f1(r)} ${f1(h)}H${f1(m-r)}q${f1(r)} 0 ${f1(r)} ${f1(h)}q0 ${f1(-h)} ${f1(r)} ${f1(-h)}H${f1(b-r)}q${f1(r)} 0 ${f1(r)} ${f1(-h)}`,'dm')+(t==null?'':typeof t==='object'?fx_(m,y+d*(2*r+30),t[0],t[1],s-3):x_(m,y+d*(2*r+16),t,s))}
/* a number line with a blue dot */
function sl_(x0,y,w,mx,v,t){const u=w/mx,s=mx<=12?1:mx<=20?2:mx<=40?5:10;return l_(x0,y,x0+w,y,'dm')+seq(Math.floor(mx/s)+1).map(i=>l_(x0+i*s*u,y-6,x0+i*s*u,y+6,'dm')+x_(x0+i*s*u,y+24,i*s,17,'gn')).join('')+(t?x_(x0+v*u,y-30,t,24):'')+hdl('x',x0+v*u,y)}
const tfS=(x0,y,w,mx)=>[w/mx,x0,y].join(','),topped=(g,mx)=>g.replace('data-tf=',`data-top="${mx}" data-tf=`);
const cake=(x,y,k)=>p_(`M${x-11} ${y-14}L${x-7} ${y}H${x+7}L${x+11} ${y-14}Z`,k?'c6 th':'hid')+p_(`M${x-13} ${y-14}Q${x-12} ${y-24} ${x} ${y-31}Q${x+12} ${y-24} ${x+13} ${y-14}Z`,k?'c5 th':'hid'),ball=(x,y)=>p_(`M${x-13} ${y-6}a13 13 0 1 1 26 0a13 5 0 0 1 -26 0Z`,'c6 th'),xx=(x,y,w,h)=>p_(`M${f1(x)} ${f1(y)}l${f1(w)} ${f1(h)}M${f1(x+w)} ${f1(y)}l${f1(-w)} ${f1(h)}`,'xx');
const tbl=(rows)=>`<table class="rt at"><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const col2=(a,b,R)=>`<table class="rt at c2"><tbody><tr><th>${a}</th><th>${b}</th></tr>${R.map(([x,y,k])=>`<tr class="${k||''}"><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>`;
/* an expression with one letter, such as 5q + 3 − 2q − 1 */
const pE=s=>{const z=String(s).replace(/\s/g,'').replace(/[–−]/g,'-');if(!/^(\d+[a-z]?|[a-z])([+-](\d+[a-z]?|[a-z]))*$/i.test(z))return null;return {L:[...new Set(z.match(/[a-z]/gi)||[])],t:z.match(/[+-]?(\d+[a-z]?|[a-z])/gi).map(t=>{const d=t.match(/\d+/);return {k:(t[0]==='-'?-1:1)*(d?+d[0]:1),v:/[a-z]/i.test(t)}})}};
const sE=s=>String(s).replace(/\s/g,'').replace(/[-–−]/g,' − ').replace(/\+/g,' + ');
const wr=(t,l,f)=>t.map((z,i)=>{const a=Math.abs(z.k),w=z.v?(f==null?km(a,l):a===1?f:`${a} × ${f}`):a;return i?`${z.k<0?'−':'+'} ${w}`:w}).join(' ');
const TL={
 box:{l:'What is in the box?',slug:'what-is-in-the-box',sub:'A letter for a number that we do not know',get f(){return [['c',S.t.box?.u==='t'?'Number taken out':'Number on the plate','n']]},nm:[['x','Letter','n'],['t','Things','cupcakes']],d:{c:'3'},tg:[['u','Some things are',[['a','On a plate'],['t','Taken out']]]],dt:{u:'a'},ex:{a:[{c:'3'},{x:'n',t:'cupcakes'}],t:[{c:'2'},{x:'p',t:'buns'}]},tip:'Drag the blue dot to change the number in the box.',
  ok:v=>lim(v.c,1,9,'number'),rnd:()=>({c:String(rnd(1,9))}),
  drag(h,[x],v,X){return {...X.v,mv:String(clamp(Math.round(x),X.u==='t'?v.c:0,12))}},
  draw(v,n,X){const c=v.c,o=X.u==='t',g=Math.max(+(X.v.mv??6),o?c:0),l=lt(n.x,'n'),h2=l==='h'?'k':'h',s=o?'−':'+',st=S.step=clamp(S.step,0,3),E=a=>`${V(a)} ${s} ${c}`,r=k=>o?k-c:k+c,ic=/^cupcake/i.test(n.t)?(x,y)=>cake(x,y,1):ball;
   const cp=[cap(`There are some ${n.t} in the box. ${o?`${c} ${c===1?'is':'are'} taken out. How many are left?`:`${c} ${c===1?'is':'are'} on the plate. How many are there altogether?`}`,`If there ${g===1?'is':'are'} ${g} in the box: ${g} ${s} ${c} = {{${r(g)}}}`,'Drag the blue dot. Try other numbers.'),
    cap(`The number in the box can change. The ${c} stays the same.`,`What do we write if the number in the box is ${V(l)}?`),
    cap(`Use ${V(l)} for the number in the box: {{${E(l)}}}`,`${E(l)} is an <b>algebraic expression</b>.`),
    cap(`We can use any letter. With ${V(h2)} in the box: {{${E(h2)}}}`,`${E(l)} is a full answer. We stop here because we do not know ${V(l)}.`)][st];
   const L=st===3?h2:l,op=st===0;let b=rc(50,50,250,150,'bx','rx="6"')+p_('M50 50L74 22H276L300 50Z','bx2');
   if(op){b+=rc(64,62,222,126,'cell','rx="6"');b+=seq(g).map(i=>{const x=92+i%6*33.4,y=(g>6?112:140)+Math.floor(i/6)*56;return ic(x,y)+(o&&i>=g-c?xx(x-13,y-30,26,30):'')}).join('')}else b+=rc(135,85,80,80,'cd','rx="12"')+x_(175,125,V(L),46);
   b+=x_(355,125,s,44,'gn')+(o?'':p_('M400 178Q515 214 630 178L612 170H418Z','cell'))+seq(c).map(i=>{const k=Math.min(5,c),y=c>5&&i<5?118:168,m=i<5?k:c-5;return ic(515+(i%5-(m-1)/2)*38,y)}).join('')+x_(515,c>5?66:108,o?`${c} taken out`:String(c),24);
   if(op)b+=sl_(80,270,560,12,g,`${g} in the box`);const f=G(680,op?306:220,b,'A box and some things outside it',op?tfS(80,270,560,12):'');
   if(op)return cp+gw(f)+'|4';const R=[5,6,10].concat([5,6,10].includes(g)?[]:[g]).filter(k=>!o||k>=c).sort((a,b)=>a-b);if(!R.length)R.push(12);
   return cp+gw(f,col2('In the box',o?'Left':'Altogether',[...R.map(k=>[k,`${k} ${s} ${c} = ${r(k)}`]),[V(L),st===1?Q:q(1,E(L)),'on']]))+'|4'}},
 exp:{l:'Words to expressions',slug:'words-to-expressions',sub:'Add, take away, groups and equal parts',f:[['k','Number','n']],nm:[['x','Letter','x']],d:{k:'5'},tg:[['u','What we do',[['a','Add'],['s','Less'],['r','From'],['m','Times'],['d','Share']]]],dt:{u:'a'},ex:{a:[{k:'5'},{x:'x'}],s:[{k:'5'},{x:'x'}],r:[{k:'20'},{x:'x'}],m:[{k:'3'},{x:'x'}],d:[{k:'3'},{x:'x'}]},tip:'Drag the blue dot to change the length of the letter bar.',
  ok:(v,X)=>lim(v.k,X.u==='r'?5:X.u==='m'||X.u==='d'?2:1,'md'.includes(X.u)?6:20,'number'),rnd:X=>({k:String('md'.includes(X.u)?rnd(2,6):rnd(X.u==='r'?8:2,20))}),
  rg(v,u){const k=v.k;return u==='a'?[1,20,1,8]:u==='s'?[k,k+15,1,k+7]:u==='r'?[1,k-1,1,Math.round(k*.4)]:u==='m'?[1,10,1,4]:[k,10*k,k,5*k]},
  drag(h,[x],v,X){const [a,b,s]=this.rg(v,X.u);return {...X.v,mv:String(clamp(Math.round(x/s)*s,a,b))}},
  draw(v,n,X){const k=v.k,U=X.u,l=lt(n.x,'x'),L=V(l),[lo,mx,,df]=this.rg(v,U),g=+(X.v.mv??df),st=S.step=clamp(S.step,0,3),F=(a)=>U==='a'?`${a} + ${k}`:U==='s'?`${a} − ${k}`:U==='r'?`${k} − ${a}`:U==='m'?(a===L?`${k}${a}`:`${k} × ${a}`):a===L?fr(a,k):`${a} ÷ ${k}`,E=F(L),val=U==='a'?g+k:U==='s'?g-k:U==='r'?k-g:U==='m'?g*k:g/k;
   const w={a:[`Add ${k} to ${L}`,`We can also say “${k} more than ${L}” or “the sum of ${L} and ${k}”.`],s:[`${k} less than ${L}`,`We can also say “subtract ${k} from ${L}”.`],r:[`Subtract ${L} from ${k}`,`We can also say “${L} less than ${k}”.`],m:[`${k} groups of ${L}`,`We can also say “${k} times ${L}” or “the product of ${k} and ${L}”.`],d:[`Divide ${L} by ${k}`,`We can also say “share ${L} equally among ${k}”.`]}[U];
   const nt2={a:[`${L} + ${k} and ${k} + ${L} are the same.`,'The order does not matter when we add.'],s:[`${L} − ${k} is not the same as ${k} − ${L}.`,`We start with ${L} and take away ${k}.`],r:[`${k} − ${L} is not the same as ${L} − ${k}.`,`We start with ${k} and take away ${L}.`],m:[`${k} × ${L} is written {{${k}${L}}}.`,`The number comes first, with no × sign. 1 × ${L} is written ${L}.`],d:[`${L} ÷ ${k} is written {{${fr(L,k)}}}.`,`${L} goes on top, because ${L} is shared.`]}[U];
   const cp=[cap(w[0],w[1],'What expression can we write?'),cap(`${w[0]}: {{${E}}}`,'The brace shows how long this is.'),cap(nt2[0],nt2[1]),cap(`When ${L} = ${g}, ${E} = ${F(g)} = {{${val}}}`,'The expression stays the same. Its value changes.','Drag the blue dot to change the letter.')][st];
   const W=600,x0=50,y=72,H=62,u=W/(U==='a'?20+k:U==='m'?10*k:mx),B=(x,w,c,t,e)=>rc(x,y,w,H,c,e)+(w>17?x_(x+w/2,y+H/2,t,w>34?26:18,'gn'):'');let b='';const qs=st===0?Q:U==='d'?(S.blanks?Q:[L,k]):q(1,E);
   if(U==='a')b=B(x0,g*u,'ga',L)+B(x0+g*u,k*u,'gb',k)+br_(x0,x0+(g+k)*u,y+H+6,1,qs);
   if(U==='s')b=br_(x0,x0+g*u,y-6,-1,L)+B(x0,(g-k)*u,'ga','')+B(x0+(g-k)*u,k*u,'ng',k)+(g>k?br_(x0,x0+(g-k)*u,y+H+6,1,qs):x_(x0+6,y+H+38,qs));
   if(U==='r')b=br_(x0,x0+k*u,y-6,-1,k)+B(x0,(k-g)*u,'gb','')+B(x0+(k-g)*u,g*u,'ng',L)+br_(x0,x0+(k-g)*u,y+H+6,1,qs);
   if(U==='m')b=seq(k).map(i=>B(x0+i*g*u,g*u,'ga',L)).join('')+br_(x0,x0+k*g*u,y+H+6,1,qs);
   if(U==='d')b=br_(x0,x0+g*u,y-6,-1,L)+seq(k).map(i=>B(x0+i*g*u/k,g*u/k,i?'ga':'gb','')).join('')+br_(x0,x0+g*u/k,y+H+6,1,qs);
   b+=sl_(x0,286,W,mx,g,`${L} = ${g}`);return cp+gw(G(700,320,b,'Bar model',tfS(x0,286,W,mx)))+'|4'}},
 sim:{l:'Simplify with tiles',slug:'simplify-with-tiles',sub:'Put like terms together',f:[['e','Expression','e']],d:{e:'5q + 3 − 2q − 1'},tip:'Use one letter, for example q + 3q + 1. In the second step, drag the dashed tiles.',
  ok(v){const {L,t}=v.e,p=(k,z)=>sum(t.filter(q=>q.v===k&&q.k*z>0).map(q=>Math.abs(q.k)));if(L.length!==1)return 'Use one letter, for example 5q + 3 − 2q − 1.';if(t.length<2||t.length>6)return 'Use 2 to 6 terms.';if(t.some(z=>!z.k))return 'Do not use 0.';if(p(true,1)>16||p(false,1)>16)return 'There are too many tiles. Use smaller numbers.';return p(true,1)<p(true,-1)||p(false,1)<p(false,-1)?'We cannot take away more than we have. Change a number.':''},
  rnd:()=>{const l=one([...'abcdkmnpqwxyz']),a=rnd(3,9),b=rnd(2,9),c=rnd(1,a),d=rnd(1,b),k=n=>(n===1?'':n)+l;return {e:one([`${k(a)} + ${b} − ${k(c)} − ${d}`,`${k(a)} + ${k(c)}`,`${k(a)} − ${k(c)} + ${b}`,`${k(c)} + ${b} + ${k(rnd(1,6))}`,`${b} + ${k(a)} − ${d} + ${k(c)}`,`${k(a)} − ${k(c)} + ${k(rnd(1,5))}`])}},
  st(X){try{return JSON.parse(X.v.mv)}catch(e){return {a:0,b:0}}},
  cnt(v){const t=v.e.t,p=(k,z)=>sum(t.filter(q=>q.v===k&&q.k*z>0).map(q=>Math.abs(q.k)));return [p(true,1),p(true,-1),p(false,1),p(false,-1)]},
  drag(h,[x,y],v,X){if(h==='x')return {...X.v,mv:JSON.stringify({z:clamp(Math.round(x),1,10)})};const m=this.st(X);return {...X.v,mv:JSON.stringify({a:m.a||0,b:m.b||0,h,x:Math.round(x),y:Math.round(-y)})}},
  /* a dashed tile takes away a tile of the same kind only */
  drop(h,X){if(h==='x'||!X.v.mv)return;const m=this.st(X),v=h[0]==='v';if(m.h!==h)return;const on=m.y<112?'v':m.y>176&&m.y<272?'o':'';const o={a:m.a||0,b:m.b||0};if(on===h[0])o[v?'a':'b']++;else if(on)o.bad=1;X.v.mv=JSON.stringify(o)},
  draw(v,n,X){const {L:[l],t}=v.e,[A,a,B,b0]=this.cnt(v),l0=V(l),st=S.step=clamp(S.step,0,3),ra=A-a,rb=B-b0,m=this.st(X),z=m.z||4,gp=[...t.filter(q=>q.v&&q.k>0),...t.filter(q=>q.v&&q.k<0),...t.filter(q=>!q.v&&q.k>0),...t.filter(q=>!q.v&&q.k<0)],R=[...(ra?[{k:ra,v:true}]:[]),...(rb?[{k:rb,v:false}]:[])],res=R.length?wr(R,l):'0',ev=(T,z)=>sum(T.map(q=>q.k*(q.v?z:1)));
   const da=st>1?a:Math.min(a,m.a||0),db=st>1?b0:Math.min(b0,m.b||0),left=a+b0-da-db,wv=36,H=50;
   const tile=(x,y,k,neg,h='')=>{const s=k==='v'?rc(x,y,wv,H,neg?'ng':'ga','rx="5"')+x_(x+wv/2,y+H/2,l0,24,'gn'):rc(x+1,y+8,34,34,neg?'ng':'gb','rx="17"')+x_(x+18,y+25,1,20,'gn');return h?`<g class="gd" data-h="${h}">${s}</g>`:s};
   const cp=[cap(`Simplify ${wr(t,l)}.`,`A blue tile is ${l0}. A yellow tile is 1. ${a+b0?'A dashed tile is taken away.':''}`,'Which tiles are alike?'),
    cap(`${wr(t,l)} = {{${wr(gp,l)}}}`,!(a+b0)?'Put the like terms together.':m.bad?`${l0} and 1 are <b>not</b> like terms. We cannot take one from the other.`:left?'Each sign moves with its term. Drag a dashed tile onto a tile of the same kind.':'All the dashed tiles are used. Count the tiles that are left.'),
    cap(`${wr(gp,l)} = {{${res}}}`,ra&&rb?`${km(ra,l)} and ${rb} are not like terms, so we stop. It is <b>not</b> ${ra+rb}${l0}.`:ra?`We only count the ${l0} tiles.`:rb?`No ${l0} tiles are left.`:'Nothing is left.'),
    cap(`Check with ${l0} = ${z}. Both must give the same value.`,'Drag the blue dot to try other values. They are always equal.')][st];let b='',w=760,h=330,tf='';
   if(st===0){let x=20,y=66;t.forEach((q,i)=>{const N=Math.abs(q.k),sg=i?34:0,W=sg+N*38;if(x+W>760&&x>20){x=20;y+=112}if(i)b+=x_(x+15,y+H/2,q.k<0?'−':'+',30,'gn');b+=seq(N).map(j=>tile(x+sg+j*38,y,q.v?'v':'o',q.k<0)).join('')+x_(x+sg+N*19,y-24,q.v?km(N,l):N,24);x+=W+14;w=Math.max(w,x)});h=y+76}
   else if(st<3){const y1=52,y2=st===1?198:190,row=(k,y,P,M,d)=>{let o='';if(!P)return o;o+=seq(P).map(i=>tile(60+i*40,y,k,0)).join('');o+=seq(d).map(i=>xx(60+(P-1-i)*40-1,y-1,wv+2,H+2)).join('');if(st===1&&M-d>0)o+=x_(36,y+82,'−',30,'gn')+seq(M-d).map(i=>{const id=k+(d+i),dr=m.h===id;return dr?'':tile(60+i*40,y+58,k,1,id)}).join('');return o};
    b=row('v',y1,A,a,da)+row('o',y2,B,b0,db);if(st===2)b+=(ra?br_(60,60+ra*40-4,y1+H+6,1,q(1,km(ra,l))):'')+(rb?br_(60,60+rb*40-4,y2+H+2,1,q(1,rb)):'');
    if(st===1&&m.h&&FZ)b+=tile(m.x-18,m.y-25,m.h[0],1,m.h);h=st===1?316:300;tf='1,0,0'}
   else{const s=(y,a1,b1,c)=>rc(60,y,640,74,'cd '+c,'rx="14"')+x_(380,y+22,a1,22,'gn')+x_(380,y+51,b1,24);b=s(20,wr(t,l),`${wr(t,l,z)} = ${ev(t,z)}`,'')+s(112,res,R.length?`${wr(R,l,z)}${R.length===1&&!R[0].v||R.length===1&&R[0].k===1?'':' = '+ev(R,z)}`:'0','lo')+sl_(80,264,600,10,z,`${l0} = ${z}`);h=300;tf=tfS(80,264,600,10)}
   return cp+gw(G(w,h,b,'Algebra tiles',tf))+'|4'}},
 val:{l:'Find the value',slug:'find-the-value',sub:'Replace the letter with a number',get f(){const u=S.t.val?.u||'p',x=['x','Value of the letter','n'];return u==='p'?[['a','Number × letter','n'],['b','Add','n'],x]:u==='m'?[['b','Start with','n'],['a','Number × letter','n'],x]:u==='s'?[['b','Take away','n'],['c','Divide by','n'],x]:[['b','Start with','n'],['a','Number × letter','n'],['c','Divide by','n'],x]},nm:[['z','Letter','z']],d:{a:'3',b:'4',x:'8'},tg:[['u','Expression',[['p','3z + 4'],['m','40 − 3z']]],],dt:{u:'p'},ex:{p:[{a:'3',b:'4',x:'8'},{z:'z'}],m:[{b:'40',a:'3',x:'3'},{z:'m'}],s:[{b:'2',c:'4',x:'22'},{z:'w'}],t:[{b:'4',a:'3',c:'4',x:'8'},{z:'z'}]},tip:'Drag the blue dot to change the value of the letter.',
  R(v,u){const {a,b,c,x}=v;return u==='p'?a*x+b:u==='m'?b-a*x:u==='s'?(x-b)/c:(b+a*x)/c},
  ok(v,X){const u=X.u,e=(u!=='s'&&lim(v.a,1,9,'number × letter'))||lim(v.b,1,u==='m'?99:30,u==='p'?'number to add':u==='s'?'number to take away':'start number')||('st'.includes(u)&&lim(v.c,2,9,'number to divide by'))||lim(v.x,1,u==='s'?60:20,'letter');if(e)return e;const r=this.R(v,u);return r<0?'We cannot take away more than we have. Change a number.':ok3(r*10)?'':'The answer has too many decimal places. Change a number.'},
  rnd:X=>{const u=X.u;for(;;){const a=rnd(2,9),b=rnd(1,12),c=rnd(2,6),x=rnd(2,12);if(u==='p')return {a:String(a),b:String(b),x:String(x)};if(u==='m'){const B=a*x+rnd(1,20);if(B<100)return {b:String(B),a:String(a),x:String(x)}}else if(u==='s')return {b:String(b),c:String(c),x:String(b+c*rnd(2,7))};else if((b+a*x)%c===0)return {b:String(b),a:String(a),c:String(c),x:String(x)}}},
  drag(h,[x],v,X){return {...X.v,x:String(clamp(Math.round(x),1,FZ.h2))}},
  draw(v,n,X){const {a,b,c,x}=v,u=X.u,l=lt(n.z,'z'),Z=V(l),r=this.R(v,u),ax=a*x,az=a===1?Z:a+Z,st0=a===1?`${x}`:`${a} × ${x}`,big=u==='s'||u==='t';
   const L=u==='p'?[`${az} + ${b}`,`${st0} + ${b}`,...(a>1?[`${ax} + ${b}`]:[]),fm(r)]:u==='m'?[`${b} − ${az}`,`${b} − ${st0}`,...(a>1?[`${b} − ${ax}`]:[]),fm(r)]:u==='s'?[fr(`${Z} − ${b}`,c),fr(`${x} − ${b}`,c),fr(x-b,c),fm(r)]:[fr(`${b} + ${az}`,c),fr(`${b} + ${st0}`,c),...(a>1?[fr(`${b} + ${ax}`,c)]:[]),fr(b+ax,c),fm(r)];
   const C=u==='s'?[`Put ${x} in the place of ${Z}.`,'Work out the top first.',`Then divide by ${c}.`]:[a>1?`${a}${Z} means ${a} × ${Z}. So write ${a} × ${x}. It is <b>not</b> ${a}${x}.`:`Put ${x} in the place of ${Z}.`,...(a>1?[u==='t'?'Work out the top first. Multiply before you add.':`Multiply first. Then ${u==='p'?'add':'subtract'}.`]:[]),...(u==='t'?['Add the numbers on the top.',`Then divide by ${c}.`]:[u==='p'?'Then add.':'Then subtract.'])];
   const N=L.length+1,st=S.step=clamp(S.step,0,N-1),sb=st>0,D=big?c:1,last=st===N-1;
   if(last){let xs=[];const top=u==='m'?Math.floor(b/a):999;for(let y=u==='m'?Math.max(0,Math.min(x,top-4)):x;xs.length<5&&y<=top;y+=D)xs.push(y);const ch=u==='s'?1:a,dn=u==='m';
    return cap(`When ${Z} goes up by ${D}, the value goes ${dn?'down':'up'} by {{${ch}}}.`,u==='s'?`${c} more, shared into ${c} equal parts, gives 1 more in each part.`:u==='t'?`${D} more in each of the ${a} group${a>1?'s':''} of ${Z} makes ${a*D} more on the top. ${a*D} ÷ ${c} = ${a}.`:`There ${a>1?`are ${a} groups`:'is 1 group'} of ${Z}. Each group gets 1 more${dn?', so we take away '+a+' more':''}.`)+gw(tbl([[Z,...xs.map(fm)],[L[0],...xs.map((y,i)=>i===0?fm(this.R({...v,x:y},u)):q(1,fm(this.R({...v,x:y},u))))]]))+'|'+N}
   const cp=st===0?cap(`Find the value of ${L[0]} when ${Z} = ${x}.`,a===1||u==='s'?`${Z} can be any number. Here, it is ${x}.`:`What does ${a}${Z} mean?`,'',1&&0):cap(`${L[0]} = {{${L[st]}}}`,C[st-1]);
   const nice=x<=12?12:x<=20?20:x<=40?40:60,mx=FZ?.h2||(u==='m'?Math.min(20,Math.floor(b/a)):u==='s'?nice:Math.min(20,nice)),W=600,x0=50,y=76,H=58,U=W/(u==='p'||u==='t'?a*mx+b:u==='m'?b:mx),lab=sb?String(x):Z,B=(X0,w,k,t)=>w<=0?'':rc(X0,y,w,H,k)+(w>17?x_(X0+w/2,y+H/2,t,w>34?24:16,'gn'):''),dv=(X0,w)=>w>0?seq(c).map(i=>rc(X0+i*w/c,y+H+12,w/c,34,i?'cd':'cd hi')).join('')+(st===N-2?x_(X0+w/c/2,y+H+66,q(1,fm(r)),24):x_(X0+w/c/2,y+H+66,Q,24)):'';let f='';
   const mult=a>1&&st>=2;
   if(u==='p')f=seq(a).map(i=>B(x0+i*x*U,x*U,'ga',lab)).join('')+B(x0+ax*U,b*U,'gb',b)+(mult?br_(x0,x0+ax*U,y-6,-1,`${ax}`):'')+br_(x0,x0+(ax+b)*U,y+H+6,1,st===N-2?q(1,fm(r)):Q);
   if(u==='m')f=br_(x0,x0+b*U,y-6,-1,b)+B(x0,(b-ax)*U,'gb','')+seq(a).map(i=>B(x0+(b-ax+i*x)*U,x*U,'ng',lab)).join('')+(b>ax?br_(x0,x0+(b-ax)*U,y+H+6,1,st===N-2?q(1,fm(r)):Q):'');
   if(u==='s')f=br_(x0,x0+x*U,y-6,-1,lab)+B(x0,(x-b)*U,'ga',st>=2?x-b:'')+B(x0+(x-b)*U,b*U,'ng',b)+dv(x0,(x-b)*U);
   if(u==='t')f=B(x0,b*U,'gb',b)+seq(a).map(i=>B(x0+(b+i*x)*U,x*U,'ga',lab)).join('')+(st>=N-3&&a>1||st>=N-3?br_(x0,x0+(b+ax)*U,y-6,-1,st>=N-3?b+ax:''):'')+dv(x0,(b+ax)*U);
   const ys=u==='p'||u==='m'?270:290;f+=sl_(x0,ys,W,mx,x,`${Z} = ${x}`);return cp+gw(topped(G(700,ys+36,f,'Bar model',tfS(x0,ys,W,mx)),mx))+'|'+N}},
 bal:{l:'Balance the equation',slug:'balance-the-equation',sub:'Do the same to both sides',get f(){const o=[['a','Letter tiles on the left','n'],['b','Ones on the left','n']];if(S.t.bal?.u==='b')o.push(['c','Letter tiles on the right','n']);o.push(['d','Ones on the right','n']);return o},nm:[['x','Letter','x']],d:{a:'3',b:'8',d:'44'},tg:[['u','Letter on',[['o','One side'],['b','Both sides']]]],dt:{u:'o'},ex:{o:[{a:'3',b:'8',d:'44'},{x:'x'}],b:[{a:'5',b:'3',c:'2',d:'24'},{x:'x'}]},tip:'Drag the blue dot to guess the number.',
  sol:v=>(v.d-v.b)/(v.a-(v.c||0)),
  ok(v,X){const e=lim(v.a,1,6,'letter tiles on the left')||lim(v.b,1,60,'ones on the left')||(X.u==='b'&&lim(v.c,1,5,'letter tiles on the right'))||lim(v.d,1,150,'ones on the right');if(e)return e;if(X.u==='b'&&v.c>=v.a)return 'Use more letter tiles on the left than on the right.';const s=this.sol(v);return s<1||s>20||!whole(s)?'The letter must be a whole number from 1 to 20. Change a number.':''},
  rnd:X=>{const s=rnd(2,15),b=rnd(1,20),c=X.u==='b'?rnd(1,3):0,a=c+rnd(X.u==='b'?1:2,X.u==='b'?3:6);return {a:String(a),b:String(b),...(c?{c:String(c)}:{}),d:String((a-c)*s+b)}},
  drag(h,[x],v,X){return {...X.v,mv:String(clamp(Math.round(x),0,20))}},
  draw(v,n,X){const {a,b,d}=v,c=X.u==='b'?v.c:0,l=lt(n.x,'x'),Z=V(l),s=this.sol(v),g0=Math.max(1,Math.round(s/2)),g=+(X.v.mv??(g0===s?s+2:g0)),side=(k,o)=>[k?km(k,l):'',o||!k?String(o):''].filter(Boolean).join(' + '),P=[{t:'ask'}];
   if(c)P.push({a:a-c,b,c:0,d,w:`Take away ${km(c,l)} from both sides.`});P.push({a:a-c,b:0,c:0,d:d-b,w:`Take away ${b} from both sides.`});if(a-c>1)P.push({a:a-c,b:0,c:0,d:d-b,sp:1,w:`Share both sides equally into ${a-c} groups.`});P.push({t:'chk'});
   const N=P.length,st=S.step=clamp(S.step,0,N-1),p=P[st],ask=st===0,chk=st===N-1,lv=ask?g:s,sv=k=>(k>1?`${k} × ${lv}`:String(lv)),SL=a*lv+b,SR=c*lv+d,df=ask?SL-SR:0,eq0=`${side(a,b)} = ${side(c,d)}`;
   const cp=ask?cap(`${eq0}. What number is ${Z}?`,df?`${Z} = ${g} is too ${df>0?'big':'small'}. The ${df>0?'left':'right'} side is heavier.`:`The balance is level. ${Z} = <b>${g}</b>`,'Drag the blue dot until the balance is level.'):chk?cap(`Check: ${sv(a)} + ${b} = {{${SL}}}`+(c?` &nbsp; ${sv(c)} + ${d} = {{${SR}}}`:''),`${c?'The two sides are equal':`The right side is also ${SR}`}, so ${Z} = ${s} is correct.`):p.sp?cap(`${Z} = ${d-b} ÷ ${a-c} = {{${s}}}`,p.w+' The balance stays level.'):cap(p.a===1&&!p.b?`${Z} = ${d} − ${b} = {{${s}}}`:p.b?`{{${side(p.a,p.b)}}} = ${d}`:`${km(p.a,l)} = ${d} − ${b} = {{${d-b}}}`,p.w+' The balance stays level.');
   const dy=df?Math.sign(df)*clamp(Math.abs(df)*2.2,9,46):0,cx=380,yb=92,xl=175,xr=585,q0=ask||chk?{a,b,c,d}:p;
   const pan=(x,y,k,o,sp,sd)=>{const w=k>4?30:38,cw=o?Math.max(38,20+13*String(o).length):0;let z=l_(x,y,x-105,y+118,'dm')+l_(x,y,x+105,y+118,'dm')+p_(`M${x-125} ${f1(y+118)}H${x+125}L${x+104} ${f1(y+134)}H${x-104}Z`,'pan');const base=y+118;
     if(sp){const m=a-c,W=Math.min(44,228/m);seq(m).forEach(i=>{const X0=x-m*W/2+i*W;z+=sd?rc(X0+1.5,base-46,W-3,46,i?'gb':'gb hi2','rx="6"')+x_(X0+W/2,base-23,s,Math.min(20,W*.5),'gn'):rc(X0+1.5,base-46,W-3,46,i?'ga':'ga hi2','rx="6"')+x_(X0+W/2,base-23,Z,22,'gn')});return z}
     const T=k*(w+3)+(k&&o?6:0)+cw;let X0=x-T/2;seq(k).forEach(i=>{z+=rc(X0,base-46,w,46,'ga','rx="6"')+x_(X0+w/2,base-23,chk||(ask&&0)?s:Z,chk?17:22,'gn');X0+=w+3});if(k&&o)X0+=6;if(o)z+=rc(X0,base-46,cw,46,'gb','rx="6"')+x_(X0+cw/2,base-23,o,21,'gn');return z};
   let f=p_(`M${cx} ${yb}V286M${cx-70} 290H${cx+70}`,'ln')+p_(`M${xl} ${f1(yb+dy)}L${cx} ${yb}L${xr} ${f1(yb-dy)}`,'bmx')+dot(cx,yb,8)+pan(xl,yb+dy,q0.a,q0.b,p.sp,0)+pan(xr,yb-dy,q0.c,q0.d,p.sp,1);
   if(ask)f+=x_(xl,yb+dy+158,`${sv(a)} + ${b} = ${SL}`,22)+x_(xr,yb-dy+158,c?`${sv(c)} + ${d} = ${SR}`:d,22)+sl_(90,372,580,20,g,`${Z} = ${g}`).replace('</text>','</text>');
   return cp+gw(G(760,ask?404:304,f,'A balance',ask?tfS(90,372,580,20):''))+'|'+N}},
 mdl:{l:'Solve with a bar model',slug:'solve-with-a-bar-model',sub:'The letter is like 1 unit',get f(){return [['T','Total','n'],S.t.mdl?.u==='t'?['k','How many times','n']:['k','Difference','n']]},nm:[['x','Letter','x'],['a','First','table tennis'],['b','Second','badminton']],d:{T:'70',k:'14'},tg:[['u','The second bar is',[['m','More'],['t','Times']]]],dt:{u:'m'},ex:{m:[{T:'70',k:'14'},{x:'x',a:'table tennis',b:'badminton'}],t:[{T:'60',k:'4'},{x:'p',a:'smaller',b:'greater'}]},tip:'Drag the blue dot to change the length of the letter bar.',
  sol:(v,u)=>u==='t'?v.T/(v.k+1):(v.T-v.k)/2,
  ok(v,X){const e=lim(v.T,3,9999,'total')||lim(v.k,X.u==='t'?2:1,X.u==='t'?6:9998,X.u==='t'?'number of times':'difference');if(e)return e;const s=this.sol(v,X.u);return s<=0?'The difference must be less than the total.':whole(s)?'':'The letter must be a whole number. Change a number.'},
  rnd:X=>{if(X.u==='t'){const k=rnd(2,6);return {T:String((k+1)*rnd(4,30)),k:String(k)}}const s=rnd(8,40),k=rnd(2,40);return {T:String(2*s+k),k:String(k)}},
  drag(h,[x],v,X){return {...X.v,mv:String(clamp(Math.round(x),1,FZ.h2))}},
  draw(v,n,X){const {T,k}=v,t=X.u==='t',s=this.sol(v,X.u),l=lt(n.x,'x'),Z=V(l),N=t?4:5,st=S.step=clamp(S.step,0,N-1),mx=Math.ceil(s*1.5)+1,g0=Math.max(1,Math.round(s*.6)),g=st?s:+(X.v.mv??(g0===s?s+1:g0)),big=t?k*g:g+k,now=g+big,W=430,x0=180,u=W/(t?k*mx:mx+k),h=56,y1=30,y2=112;
   const cp=st===0?cap(t?`The total is ${fm(T)}. The ${n.b} number is ${k} times the ${n.a} number.`:`The total is ${fm(T)}. There are ${fm(k)} more in ${n.b} than in ${n.a}.`,now===T?`${Z} = <b>${fm(g)}</b> gives the correct total: ${fm(g)} + ${fm(big)} = ${fm(now)}`:`Try ${Z} = ${fm(g)}: ${fm(g)} + ${fm(big)} = ${fm(now)}. The total is too ${now<T?'small':'big'}.`,'Drag the blue dot. Can you find the answer without guessing?')
    :t?[0,cap(`${Z} + ${km(k,l)} = {{${km(k+1,l)}}}, so ${km(k+1,l)} = ${fm(T)}`,`Think of ${km(k+1,l)} as ${k+1} units.`),cap(`${Z} = ${fm(T)} ÷ ${k+1} = {{${fm(s)}}}`,`1 unit is ${fm(s)}. This is the ${n.a} number.`),cap(`${km(k,l)} = ${k} × ${fm(s)} = {{${fm(k*s)}}}`,`Check: ${fm(s)} + ${fm(k*s)} = ${fm(T)}`)][st]
    :[0,cap(`${Z} + ${Z} + ${fm(k)} = {{${km(2,l)} + ${fm(k)}}}, so ${km(2,l)} + ${fm(k)} = ${fm(T)}`,`Think of ${km(2,l)} as 2 units.`),cap(`${km(2,l)} = ${fm(T)} − ${fm(k)} = {{${fm(T-k)}}}`,`Take away the extra ${fm(k)}. The two bars are equal now.`),cap(`${Z} = ${fm(T-k)} ÷ 2 = {{${fm(s)}}}`,`This is for ${n.a}.`),cap(`${Z} + ${fm(k)} = ${fm(s)} + ${fm(k)} = {{${fm(s+k)}}}`,`This is for ${n.b}. Check: ${fm(s)} + ${fm(s+k)} = ${fm(T)}`)][st];
   const B=(x,y,w,c,z)=>rc(x,y,w,h,c)+(w>15?x_(x+w/2,y+h/2,z,w>13*strip(z).length+8?23:Math.max(12,w/strip(z).length/.75),'gn'):''),kn=st>=(t?2:3),lb=kn&&!S.blanks?fm(s):Z,nmx=(z,y)=>x_(88,y+h/2,strip(z).slice(0,16),strip(z).length>11?17:21,'gn'),cut=!t&&st===2,TT=cut?T-k:T,xe=x0+(t?k*g:g+k)*u;
   let f=nmx(n.a,y1)+nmx(n.b,y2)+B(x0,y1,g*u,'pt',lb)+(t?seq(k).map(i=>B(x0+i*g*u,y2,g*u,'ga',lb)).join(''):B(x0,y2,g*u,'ga',lb)+B(x0+g*u,y2,k*u,cut?'ng':'gb',fm(k))+(cut?xx(x0+g*u,y2,k*u,h):''));
   const bx=Math.max(xe,x0+g*u)+16;f+=p_(`M${f1(bx)} ${y1}q10 0 10 10V${(y1+y2+h)/2-10}q0 10 10 10q-10 0 -10 10V${y2+h-10}q0 10 -10 10`,'dm')+x_(bx+52,(y1+y2+h)/2,st===0?fm(now):fm(TT),26);
   if(st===0)f+=l_(x0+g*u,y1-10,x0+g*u,y2+h+22,'dh')+hdl('x',x0+g*u,y1+h/2)+x_(x0+g*u,y2+h+40,`${Z} = ${fm(g)}`,24);
   return cp+gw(topped(G(720,st?196:236,f,'Bar model',st?'':`${f1(u)*1&&u},${x0},0`),mx))+'|'+N}},
 csh:{l:'Cash register',slug:'cash-register',sub:'An expression for the change',f:[['d','Price of 1 item ($)','v'],['m','Money paid ($)','v']],nm:[['x','Letter','p'],['t','Items','pens']],d:{d:'2',m:'10'},tip:'Drag the blue dot to change the number of items.',ok:v=>lim(v.d,.1,100,'price')||lim(v.m,1,1000,'money paid')||(v.m/v.d<2||v.m/v.d>=13?'Use numbers so that we can buy from 2 to 12 items.':''),rnd:()=>{const d=rnd(2,12),k=rnd(3,9);return {d:String(d),m:String(d*k+rnd(0,d-1))}},
  drag(h,[x],v,X){return {...X.v,mv:String(clamp(Math.round(x),0,Math.floor(v.m/v.d+1e-9)))}},
  draw(v,n,X){const {d,m}=v,F=Math.floor(m/d+1e-9),p=Math.min(+(X.v.mv??Math.min(3,F-1)),F),l=lt(n.x,'p'),Z=V(l),st=S.step=clamp(S.step,0,3),D=x=>{x=Math.round(x*100)/100;return x%1?x.toFixed(2):String(x)},E=`$(${D(m)} − ${d===1?'':D(d)}${Z})`,W=600,x0=50,u=W/m,y=76,h=60;
   const cp=[cap(`Each item costs $${D(d)}. We pay $${D(m)}. How much change do we get?`,`${p} ${n.t}: cost = $${D(d)} × ${p} = $${D(d*p)} &nbsp; change = $${D(m)} − $${D(d*p)} = {{$${D(m-d*p)}}}`,`Drag the blue dot to buy more or fewer ${n.t}.`),cap(`Let ${Z} be the number of ${n.t}. Cost = {{$${d===1?'':D(d)}${Z}}}`,`Change = {{${E}}}`,'The brackets show that $ is for the whole expression.'),cap(`When ${Z} goes up by 1, the change goes down by {{$${D(d)}}}.`,'Each item costs the same amount.'),cap(`The greatest value of ${Z} is {{${F}}}.`,`$${D(d)} × ${F+1} = $${D(d*(F+1))}. This is more than $${D(m)}. Also, ${Z} must be a whole number.`)][st];
   const k=st===3?F:p;let f=br_(x0,x0+W,y-6,-1,`$${D(m)} paid`)+rc(x0,y,W,h,'pt')+seq(k).map(i=>rc(x0+i*d*u,y,d*u,h,'gb')+(d*u>13*(D(d).length+1)?x_(x0+(i+.5)*d*u,y+h/2,'$'+D(d),20,'gn'):'')).join('');const cw=(m-k*d)*u;
   if(cw>1)f+=br_(x0+k*d*u,x0+W,y+h+8,1,cw>150||st===0||st===3?(st===1?q(1,E):`$${D(m-k*d)} ${cw>90?'change':''}`):'change');
   if(st===2){const xs=seq(Math.min(F,6)+1);return cp+gw(tbl([[Z,...xs],[E,...xs.map((i,j)=>j?q(1,'$'+D(m-d*i)):'$'+D(m-d*i))]]))+'|4'}
   if(st===0)f+=l_(x0+k*d*u,y,x0+k*d*u,y+h+78,'dh')+hdl('x',x0+k*d*u,y+h+78)+x_(clamp(x0+k*d*u,90,W+10),y+h+108,`${k} ${n.t}`,22);
   return cp+gw(G(700,st===0?272:200,f,'Money bar',st===0?`${d*u},${x0},0`:''))+'|4'}},
 mag:{l:'Magic square',slug:'magic-square',sub:'One letter gives nine numbers',f:[['x','Number in the middle','n']],nm:[['l','Letter','x']],d:{x:'8'},tip:'In the last step, drag the blue dot.',ok:v=>lim(v.x,5,50,'number in the middle'),rnd:()=>({x:String(rnd(5,20))}),drag(h,[x],v,X){return {...X.v,x:String(clamp(Math.round(x),5,FZ.h2))}},
  draw(v,n,X){const x=v.x,l=lt(n.l,'x'),Z=V(l),st=S.step=clamp(S.step,0,4),O=[3,-4,1,-2,0,2,-1,4,-3],e=o=>o?`${Z} ${o<0?'−':'+'} ${Math.abs(o)}`:Z,sh=[2,4,6,8],c=78,x0=st===3?60:st===4?70:90,mx=FZ?.h2||(x<=20?20:50);
   const cp=[cap('In a magic square, every row, column and diagonal has the same sum. Here, it is 15.','What are the missing numbers?'),cap('6 + 5 + 4 = 15, and every other line is also 15.','Compare each number with the 5 in the middle. How many more or less is it?'),cap(`Let the number in the middle be ${Z}. Write the others with ${Z}.`,`6 is 1 more than 5, so we write ${Z} + 1. 2 is 3 less than 5, so we write ${Z} − 3.`),cap(`Top row: ${O.slice(0,3).map(o=>`(${e(o)})`).join(' + ')} = {{3${Z}}}`,'3 − 4 + 1 = 0, so only the letters are left. Every line gives the same expression.'),cap(`When ${Z} = ${x}, every line adds up to 3 × ${x} = {{${3*x}}}`,`Any value of ${Z} makes a magic square.`,'Drag the blue dot.')][st];
   let f=O.map((o,i)=>{const X0=x0+i%3*c,Y=10+Math.floor(i/3)*c,t=st===0?(sh.includes(i)?5+o:Q):st===1?q(sh.includes(i)||1,5+o):st===4?x+o:o&&st===2&&![2,4].includes(i)?q(1,e(o)):e(o);return rc(X0,Y,c,c,'mg'+(i===4?' mid':st===3&&i<3?' hit':''))+x_(X0+c/2,Y+c/2,st===1&&sh.includes(i)?5+o:t,st===2||st===3?22:30,'gn')}).join('');
   if(st===3)f+=O.slice(0,0).join('')+[0,1,2].map(r=>x_(x0+3*c+56,10+(r+.5)*c,q(1,`3${Z}`),26)).join('')+[0,1,2].map(r=>x_(x0+(r+.5)*c,10+3*c+26,q(1,`3${Z}`),26)).join('');
   if(st===4)f+=[0,1,2].map(r=>x_(x0+3*c+50,10+(r+.5)*c,3*x,26)).join('')+[0,1,2].map(r=>x_(x0+(r+.5)*c,10+3*c+26,3*x,26)).join('')+sl_(20,346,360,mx,x,`${Z} = ${x}`);
   return cp+gw(topped(G(410,st===4?380:st===3?282:252,f,'Magic square',st===4?tfS(20,346,360,mx):''),mx))+'|5'}}
};
TL.val.tg[0][2].push(['s','(w − 2) ÷ 4'],['t','(4 + 3z) ÷ 4']);
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,6}(\.\d{1,3})?\s*$/.test(s)?+s:null;
/* a list of numbers with commas */
const pL=s=>{const a=String(s).split(',').map(x=>x.trim());return a.every(x=>/^\d{1,6}(\.\d{1,3})?$/.test(x))?a.map(Number):null};
const P1={n:pN,v:pV,l:pL,e:pE},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=Object.fromEntries((t.nm||[]).map(([k,,d])=>[k,esc((X.n[k]||'').trim()||d)])),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- word problems ---------- */
const nmT=(y,t)=>x_(70,y+24,t,20,'gn'),row=(y,t,a,x0=136)=>{let x=x0;return nmT(y,t)+a.map(([w,z,c])=>{const o=rc(x,y,w,48,c)+x_(x+w/2,y+24,z,22,'gn');x+=w;return o}).join('')};
const TY={
 age:{l:'Three ages',f:[['T','Total of the ages','n'],['d','Years older','n']],d:{T:'39',d:'4'},ok:v=>v.T<=v.d||(v.T-v.d)%5?'Raju’s age must be a whole number. Change a number.':'',rnd:()=>{const m=rnd(5,15),d=rnd(2,12);return {T:String(5*m+d),d:String(d)}},
  b(v){const {T,d}=v,m=(T-d)/5,M=V('m'),w=96;return {w:560,h:250,fin:4,s:`Raju is ${M} years old. Devi is twice as old as Raju. Ken is ${d} years older than Devi. The total of their ages is ${T} years. How old is Ken?`,
   b:e=>{const z=e?m:M;return row(20,'Raju',[[w,z,'ga']])+row(94,'Devi',[[w,z,'ga'],[w,z,'ga']])+row(168,'Ken',[[w,z,'ga'],[w,z,'ga'],[60,d,'gb']])+p_('M410 20q10 0 10 10V108q0 10 10 10q-10 0 -10 10V206q0 10 -10 10','dm')+x_(466,118,T,26)},
   st:[{o:'',w:'Write each age with '+M+'.',e:`Raju: ${M}<br>Devi: {{2${M}}}<br>Ken: {{2${M} + ${d}}}`},{o:'',w:'Add the 3 ages. Put the like terms together.',e:`${M} + 2${M} + 2${M} + ${d} = {{5${M} + ${d}}}`},{o:rc(328,168,60,48,'hfr'),w:`5${M} + ${d} = ${T}. Take away ${d} first.`,e:`5${M} = ${T} − ${d} = {{${T-d}}}`},{o:'',w:'Find 1 unit.',e:`${M} = ${T-d} ÷ 5 = {{${m}}}`},{o:'',w:'The question asks for Ken’s age.',e:`Ken: 2 × ${m} + ${d} = {{${2*m+d} years old}}`}]}}},
 mas:{l:'More in both parts',f:[['k','Number added to j','n'],['T','Total mass (kg)','n']],d:{k:'3',T:'45'},ok:v=>v.T<=2*v.k||(v.T-2*v.k)%3?'The value of the letter must be a whole number. Change a number.':'',rnd:()=>{const j=rnd(6,20),k=rnd(2,15);return {k:String(k),T:String(3*j+2*k)}},
  b(v){const {k,T}=v,j=(T-2*k)/3,J=V('j'),w=110;return {w:560,h:190,fin:3,s:`Andy weighs (${J} + ${k}) kg. Bill weighs ${J} kg more than Andy. The total mass of the two boys is ${T} kg. Find the value of ${J}. Then find Bill’s mass.`,
   b:e=>{const z=e?j:J;return row(24,'Andy',[[w,z,'ga'],[60,k,'gb']])+row(110,'Bill',[[w,z,'ga'],[60,k,'gb'],[w,z,'ga']])+p_('M432 24q10 0 10 10V81q0 10 10 10q-10 0 -10 10V148q0 10 -10 10','dm')+x_(494,91,T+' kg',24)},
   st:[{o:'',w:`Bill has another ${J}. Write his mass.`,e:`Bill: ${J} + ${k} + ${J} = {{2${J} + ${k}}}`},{o:'',w:`Add the two masses. There are 2 lots of ${k}.`,e:`Total = {{3${J} + ${2*k}}}`},{o:rc(246,24,60,48,'hfr')+rc(246,110,60,48,'hfr'),w:`Take away both lots of ${k}. Then find 1 unit.`,e:`3${J} = ${T} − ${2*k} = {{${T-2*k}}}<br>${J} = ${T-2*k} ÷ 3 = {{${j}}}`},{o:'',w:`Use ${J} = ${j} to find Bill’s mass.`,e:`2 × ${j} + ${k} = {{${2*j+k} kg}}`}]}}},
 tnk:{l:'A water tank',f:[['V','Water in the tank (ℓ)','n'],['n','Number of containers','n'],['r','Water left (ℓ)','n']],d:{V:'44',n:'3',r:'8'},ok:v=>lim(v.n,2,6,'number of containers')||(v.r>=v.V?'The water left must be less than the water at first.':(v.V-v.r)%v.n?'Each container must have a whole number of litres. Change a number.':''),rnd:()=>{const n=rnd(2,6),k=rnd(3,20),r=rnd(2,20);return {V:String(n*k+r),n:String(n),r:String(r)}},
  b(v){const {V:A,n,r}=v,k=(A-r)/n,K=V('k'),u=400/A,w=k*u;return {w:560,h:180,fin:3,s:`A tank had ${A} ℓ of water. The water was used to completely fill ${n} containers. Each container holds ${K} ℓ. There was ${r} ℓ of water left in the tank. Find ${K}.`,
   b:e=>br_(80,480,66,-1,A+' ℓ')+seq(n).map(i=>rc(80+i*w,70,w,54,'ga')+x_(80+(i+.5)*w,97,e?k:K,Math.min(22,w*.5),'gn')).join('')+rc(80+n*w,70,r*u,54,'gb')+br_(80+n*w,480,130,1,r+' ℓ',20),
   st:[{o:'',w:'Write the water in the containers.',e:`${n} containers hold {{${n}${K}}} ℓ`},{o:rc(80+n*w,70,r*u,54,'hfr'),w:'Take away the water that is left.',e:`${n}${K} = ${A} − ${r} = {{${A-r}}}`},{o:'',w:'Find 1 container.',e:`${K} = ${A-r} ÷ ${n} = {{${k}}}`},{o:'',w:'Check with the first number.',e:`${n} × ${k} + ${r} = {{${A}}}`}]}}},
 pat:{l:'Matchstick squares',f:[['q','Number of squares','n'],['M','Number of matchsticks','n']],d:{q:'20',M:'100'},ok:v=>lim(v.q,5,500,'number of squares')||(v.M<7||(v.M-1)%3?'The matchsticks must make a whole number of squares. Try 100, 61 or 40.':''),rnd:()=>({q:String(rnd(8,60)),M:String(3*rnd(10,80)+1)}),
  b(v){const {q:N,M}=v,n0=(M-1)/3,L=V('n'),z=64,x0=60,y=60;return {w:520,h:190,fin:9,s:`Squares are made in a row with matchsticks. 1 square uses 4 sticks, 2 squares use 7 sticks and 3 squares use 10 sticks. (a) How many sticks make ${L} squares? (b) How many sticks make ${N} squares? (c) How many squares can ${M} sticks make?`,
   b:()=>l_(x0,y,x0,y+z,'ms')+seq(5).map(i=>p_(`M${x0+i*z+5} ${y}H${x0+(i+1)*z-5}M${x0+(i+1)*z} ${y+5}V${y+z-5}M${x0+i*z+5} ${y+z}H${x0+(i+1)*z-5}`,'ms k'+i%2)).join('')+x_(x0+5*z+50,y+z/2,'…',34),
   st:[{o:p_(`M${x0} ${y}V${y+z}`,'ms r')+x_(x0,y+z+30,1,24)+seq(5).map(i=>x_(x0+(i+.5)*z,y+z+30,'+ 3',20)).join(''),w:'Start with 1 stick. Every new square adds 3 sticks.',e:`${L} squares: {{3${L} + 1}} sticks`},{o:'',w:`Put ${N} in the place of ${L}.`,e:`3 × ${N} + 1 = {{${3*N+1}}} sticks`},{o:'',w:`Now 3${L} + 1 = ${M}. Take away the first stick.`,e:`3${L} = ${M} − 1 = {{${M-1}}}`},{o:'',w:'Every square needs 3 of these sticks.',e:`${L} = ${M-1} ÷ 3 = {{${n0}}} squares`},{o:'',w:`<b>Another way:</b> Tom starts with 4 sticks and adds 3 for each of the other (${L} − 1) squares.`,e:`4 + 3 × (${L} − 1)<br>With ${L} = 5: 4 + 3 × 4 = {{16}}, and 3 × 5 + 1 = {{16}}`}]}}},
 trk:{l:'A number trick',f:[['a','Number to add','n']],d:{a:'6'},ok:v=>lim(v.a,2,12,'number to add')||(v.a%2?'Use an even number, so that half of it is a whole number.':''),rnd:()=>({a:String(2*rnd(1,6))}),
  b(v){const a=v.a,h=a/2,N=V('n'),R=(y,k,o,t)=>x_(90,y+20,t,20,'gn')+seq(k).map(i=>rc(190+i*52,y,46,40,'ga','rx="6"')+x_(213+i*52,y+20,N,22,'gn')).join('')+seq(o).map(i=>rc(190+k*52+i*27,y+8,24,24,'gb','rx="12"')).join('');
   return {w:640,h:280,fin:9,s:`Think of any number. Multiply it by 2. Add ${a}. Divide by 2. Take away the number that you started with. Your answer is ${h}! Why does this always work?`,b:()=>R(10,1,0,'Think'),
   st:[{o:R(62,2,0,'× 2'),w:`Let the number be ${N}. Multiply by 2.`,e:`{{2${N}}}`},{o:R(62,2,0,'× 2')+R(114,2,a,'+ '+a),w:`Add ${a}.`,e:`{{2${N} + ${a}}}`},{o:R(62,2,0,'× 2')+R(114,2,a,'+ '+a)+R(166,1,h,'÷ 2'),w:'Divide by 2. Halve the letters <b>and</b> the ones.',e:`${fr(`2${N} + ${a}`,2)} = {{${N} + ${h}}}`},{o:R(62,2,0,'× 2')+R(114,2,a,'+ '+a)+R(166,1,h,'÷ 2')+R(218,0,h,'− '+N),w:`Take away ${N}. There is no ${N} left.`,e:`${N} + ${h} − ${N} = {{${h}}}`}]}}},
 exc:{l:'Too many or too few',f:[['a','Each child gets','n'],['r','Stickers left over','n'],['b','Then each child gets','n'],['s','Stickers short','n']],d:{a:'5',r:'3',b:'7',s:'11'},ok:v=>v.b<=v.a?'The second number for each child must be greater.':v.b>12?'Use 12 or less for each child.':(v.r+v.s)%(v.b-v.a)||(v.r+v.s)/(v.b-v.a)<2?'The number of children must be a whole number, 2 or more. Change a number.':'',rnd:()=>{for(;;){const n=rnd(4,15),a=rnd(2,8),b=a+rnd(1,3),t=n*(b-a);if(t>3){const r=rnd(1,t-1);return {a:String(a),r:String(r),b:String(b),s:String(t-r)}}}},
  b(v){const {a,r,b,s}=v,n=(r+s)/(b-a),D=b-a,N=V('n'),tot=a*n+r,u=440/(b*n),e_=k=>k===1?N:k+N;return {w:560,h:230,fin:4,s:`A teacher gives stickers to ${N} children. If each child gets ${a} stickers, ${r} ${r===1?'is':'are'} left over. If each child gets ${b} stickers, the teacher needs ${s} more. How many children are there? How many stickers are there?`,
   b:()=>rc(60,40,a*n*u,54,'ga')+x_(60+a*n*u/2,67,e_(a),24,'gn')+rc(60+a*n*u,40,r*u,54,'gb')+x_(60+(a*n+r/2)*u,22,r,20)+rc(60,130,b*n*u,54,'ga')+x_(60+a*n*u/2,157,e_(b),24,'gn')+rc(60+tot*u,130,s*u,54,'ng')+x_(60+(tot+s/2)*u,204,s+' short',20)+l_(60+tot*u,34,60+tot*u,190,'dh'),
   st:[{o:'',w:'Write the number of stickers in the first way.',e:`Stickers = {{${e_(a)} + ${r}}}`},{o:'',w:'Write the same number of stickers in the second way.',e:`Stickers = {{${e_(b)} − ${s}}}`},{o:rc(60+a*n*u,40,r*u,54,'hfr')+rc(60+tot*u,130,s*u,54,'hfr'),w:`Compare the two bars. ${e_(b)} is longer than ${e_(a)} by ${r} and ${s} together.`,e:`${e_(b)} − ${e_(a)} = {{${e_(D)}}}<br>${e_(D)} = ${r} + ${s} = {{${r+s}}}`},{o:'',w:'Find the number of children.',e:`${N} = ${r+s} ÷ ${D} = {{${n}}} children`},{o:'',w:'Find the number of stickers. Check it in both ways.',e:`${a} × ${n} + ${r} = {{${tot}}}<br>${b} × ${n} − ${s} = {{${tot}}}`}]}}}
};
Object.values(TY).forEach(t=>{t.nm=[];t.tg=[];t.dt={};t.tip='Type new numbers, or use random numbers.';const ok=t.ok;t.ok=(v,X)=>{for(const [k,l] of t.f){const e=lim(v[k],1,999,l.replace(/ \(.*/,'').replace(/^./,c=>c.toLowerCase()));if(e)return e}return ok(v,X)}});
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='age';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:{},...Y.dt}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],X=Y.b(vals(Y.f,P.v),P),tx=[],N=X.st.length+1,st=S.step=clamp(S.step,0,N-1),z=X.st[st-1];
 const bs=X.b(X.fin&&st>=X.fin&&!S.blanks).replace(/<text.*?<\/text>/g,m=>(tx.push(m),''));
 const wl=X.st.slice(0,st).map((c,i)=>`<div class="stp ${i===st-1?'now':''}"><span>${c.w}</span><b>${i===st-1?T(c.e):c.e.replace(/\{\{(.*?)\}\}/g,'$1')}</b></div>`).join('');
 stage.innerHTML=top('Word problems',Y.l)+`<div class="fitw"><p class="story">${X.s}</p><div class="gw g2 wk3"><div>${G(X.w,X.h,bs+(z?.o||'')+tx.join(''),Y.l)}</div><div class="stps">${wl||'<div class="think">What can we write with the letter first?</div>'}</div></div></div>`+actions(N);
}
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['w','s','v','e','m']);const l=V(one([...'abcdkmnpqwxyz'])),F=(a,b)=>`<span class="ex">${a}</span><small>${b}</small>`,n=rnd(2,12),m=rnd(2,9),t=(k)=>k===1?l:k+l;
 if(k==='w')return one([()=>[F(`${n} more than ${l}`,'Expression'),`${l} + ${n}`],()=>[F(`${n} less than ${l}`,'Expression'),`${l} − ${n}`],()=>[F(`Subtract ${l} from ${n+10}`,'Expression'),`${n+10} − ${l}`],()=>[F(`${m} groups of ${l}`,'Expression'),`${m}${l}`],()=>[F(`Divide ${l} by ${m}`,'Expression'),fr(l,m)],()=>[F(`${n} more than ${m} times ${l}`,'Expression'),`${m}${l} + ${n}`]])();
 if(k==='s'){const a=rnd(3,12),b=rnd(1,a-1),c=rnd(3,12),d=rnd(1,c-1);return one([()=>[F(`${t(a)} + ${t(b)}`,'Simplify'),t(a+b)],()=>[F(`${t(a)} − ${t(b)} + ${c}`,'Simplify'),`${t(a-b)} + ${c}`],()=>[F(`${t(a)} + ${c} − ${t(b)} − ${d}`,'Simplify'),`${t(a-b)} + ${c-d}`],()=>[F(`${t(b)} + ${c} + ${t(a)}`,'Simplify'),`${t(a+b)} + ${c}`]])()}
 if(k==='v'){const x=rnd(2,10);return one([()=>[F(`${m}${l} + ${n}`,`${l} = ${x}`),String(m*x+n)],()=>[F(`${m*x+n} − ${m}${l}`,`${l} = ${x}`),String(n)],()=>[F(fr(`${m}${l}`,x),`${l} = ${x}`),String(m)],()=>[F(fr(`${l} + ${n*m-x>0?n*m-x:n*m}`,m),`${l} = ${n*m-x>0?x:m}`),String(n*m-x>0?n:n+1)]])()}
 if(k==='e'){const x=rnd(2,15);return one([()=>[F(`${m}${l} = ${m*x}`,`Find ${l}`),String(x)],()=>[F(`${l} + ${n} = ${x+n}`,`Find ${l}`),String(x)],()=>[F(`${m}${l} + ${n} = ${m*x+n}`,`Find ${l}`),String(x)],()=>[F(`${m*x+n} = ${n} + ${m}${l}`,`Find ${l}`),String(x)]])()}
 const a=rnd(5,15),b=rnd(1,a-1),X=a=>`<span class="ex">${a}</span>`;return one([()=>[X(`${t(a)} = ${t(b)} + ▢`),t(a-b)],()=>[X(`${t(a)} = ▢ × ${l}`),String(a)],()=>[X(`${t(b)} + ▢ = ${t(a)}`),t(a-b)],()=>[X(`${t(a)} − ▢ = ${t(b)}`),t(a-b)]])();
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c8',JSON.stringify(S))}catch(e){}};
function render(dir=0){
const zm=stage.querySelector('.fitw')?.style.zoom;
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;if(S.step===1)$$('.mvd[data-f]').forEach((g,i)=>{const [x,y]=g.dataset.f.split(',');g.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x*.5}px,${Math.min(0,+y)-26}px)`,offset:.5},{transform:'none'}],{duration:900*f,delay:240*f*i,easing:'ease-in-out',fill:'backwards'})});
  $$('.stp.now').forEach(e=>e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350*f,fill:'backwards'}))}
 if(!FZ)fit();else if(zm)stage.querySelector('.fitw').style.zoom=zm;panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=8;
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
 const t=S.tool,id=t+(t==='word'?S.word.ty:S.t[t]?.u||''),X=cur(),P=spec();syncMenu();$('#oBlank').checked=S.blanks;
 if(built!==id){built=id;let h='';
  if(t==='word')h+=sel('wT','Problem',Object.entries(TY).map(([k,y])=>[k,y.l]));
  if(t==='quiz')h+=sel('qK','Questions',[['w','Write an expression'],['s','Simplify'],['v','Find the value'],['e','Solve the equation'],['m','What is missing?'],['mix','A mix of all five']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l,ty])=>`<label class="f ${ty==='e'?'wf':''}"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="50" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type whole numbers.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="50" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${ty==='n'?'a whole number':ty==='e'?'letters, numbers, + and −, like 5q + 3 − 2q − 1':'a number like 14 or 3.5'}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k,,ty])=>[k,ty==='e'?sE(raw[k]):String(raw[k]).replace(/\s/g,'')]));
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
 if(par.startsWith('tg_')){const X=cur(),k=par.slice(3),o=X[k];X[k]=d.v;if(X.v)delete X.v.mv;const ex=spec().ex?.[d.v];if(ex){X.v={...ex[0]};if(Object.values(spec().ex).some(e=>JSON.stringify(e[1])===JSON.stringify(X.n)))X.n={...ex[1]}}$('#msg').textContent='';if(bad(vals(spec().f,X.v))){for(let i=0;i<9999&&bad(vals(spec().f,X.v));i++)X.v=spec().rnd(X);if(bad(vals(spec().f,X.v)))X[k]=o}go(0);return render(0)}
 switch(t.id){
  case 'set':use(Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value])));break;case 'rand':rand();break;case 'qNew':newQ();go(0);render(0);break;
  case 'toEnd':go(99);render(0);break;case 'toStart':if(cur().v)delete cur().v.mv;go(0);render(0);break;
  case 'hidePanel':document.body.classList.add('closed');fit();break;case 'openTab':document.body.classList.remove('closed');fit();break;
  case 'fs':try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(er){}}
});
$('#oBlank').addEventListener('change',e=>{S.blanks=e.target.checked;rv.clear();render(0)});
$('#pane').addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(i==='wT'){S.word.ty=v;go(0);render(0)}else if(i==='qK'){S.quiz.k=v;newQ();go(0);render(0)}});
/* drag a blue dot: the figure keeps its scale until the dot is let go */
let dg=null;
stage.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]');if(!h)return;e.preventDefault();const g=h.closest('svg'),t=g.dataset.tf.split(',').map(Number);dg={h:h.dataset.h,id:e.pointerId,m:g.getScreenCTM().inverse()};FZ={s:t[0],ox:t[1],oy:t[2],w:t[3],h:t[4],h2:+g.dataset.top||0,...(g.dataset.fz?(z=>({r:z[0],c:z[1]}))(g.dataset.fz.split(',').map(Number)):{})};document.body.classList.add('dragging');try{stage.setPointerCapture(e.pointerId)}catch(er){}});
stage.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(dg.m),X=cur(),P=spec(),o=P.drag([dg.h][0],[(p.x-FZ.ox)/FZ.s,(FZ.oy-p.y)/FZ.s],vals(P.f,X.v),X);if(!o)return;if(o.$h){dg.h=o.$h;delete o.$h}
 const nv=Object.fromEntries(Object.entries(o).map(([k,x])=>[k,typeof x==='string'?x:String(Math.round(x*100)/100)]));if(JSON.stringify(nv)===JSON.stringify(X.v)||bad(vals(P.f,nv)))return;X.v=nv;render(0)});
const drop=e=>{if(!dg||e.pointerId!==dg.id)return;const h=dg.h;dg=null;FZ=null;spec().drop?.(h,cur());document.body.classList.remove('dragging');render(0)};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function soft(){const keep=Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c8')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},...(typeof S.t[k].n==='object'?{n:{...S.t[k].n,...v.t[k].n}}:{})};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='box';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
