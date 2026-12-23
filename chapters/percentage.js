/* Chapter 3: Percentage. app.js runs this when the chapter opens. */
CHAPTERS[3]=site=>{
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
let S={tool:'who',step:0,blanks:false,speed:'normal',t:{},word:{ty:'left',p:{}},quiz:{k:'mix',c:4,q:[]}};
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
/* bars made of equal units */
function units(R,{side=null,lab=1,fresh=0}={}){
 const mx=Math.max(...R.map(r=>r.u));
 return `<div class="um ${side!=null?'sd':''}"><div class="ur ${lab?'':'nl'}">${R.map(r=>{const w=r.u/mx*100,b=(p,cls)=>p?`<div class="bz"><div class="brace ${cls}" style="left:${p[0]/mx*100}%;width:${p[1]/mx*100}%"><span class="n">${p[2]}</span></div></div>`:'';
  return `${b(r.up,'up')?`<span></span>${b(r.up,'up')}`:''}<b>${r.n}</b><div class="ub"><div class="uu" style="width:${w}%">${seq(r.u).map(i=>`<i class="${r.k(i)}">${r.t?r.t(i):''}</i>`).join('')}</div></div>${b(r.dn,'dn')?`<span></span>${b(r.dn,'dn')}`:''}`}).join('')}</div>${side!=null?`<div class="sbr"><i></i><b>${side}</b></div>`:''}</div>`;
}
const row=(n,u,k,o={})=>({n,u,k:()=>k,...o});
/* equivalent ratios written under each other, with arrows */
const arr='<svg width="16" height="26" viewBox="0 0 16 26" aria-hidden="true"><path d="M8 2V22M2.5 16.5L8 22.5L13.5 16.5" fill="none" stroke="#d6246e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
function lad(rs,ks,heads,on=[]){
 const c=rs[0].length,line=(a,cls,sep)=>a.map((x,i)=>`${i?`<span class="sep">${sep}</span>`:''}<span class="${cls} ${cls==='tm'?K[on[i]??i]+'t':''}">${x}</span>`).join('');
 return `<div class="lad" style="grid-template-columns:repeat(${c-1},auto auto) auto">${heads?line(heads,'hd3',':'):''}${rs.map((r,i)=>(i?line(r.map((_,j)=>`${arr}<em>${Array.isArray(ks[i-1])?ks[i-1][j]:ks[i-1]}</em>`),'aw',''):'')+line(r.map(x=>T(x)),'tm',':')).join('')}</div>`;
}
const two=(a,b)=>`<div class="wk2">${a}<div>${b}</div></div>`;

/* ---------- manipulatives ---------- */
/* numbers: money keeps its cents, other amounts drop spare zeros */
const fm=x=>String(Math.round(x*100)/100),$m=x=>{const r=Math.round(x*100)/100;return '$'+(Number.isInteger(r)?r:r.toFixed(2))},neat=x=>Math.abs(x*100-Math.round(x*100))<1e-6,whl=x=>Math.abs(x-Math.round(x))<1e-9,pc=x=>fm(x)+'%',ov=(p)=>fr(fm(p),100);
/* a percentage bar. segs: [size in %, class, words]; up: [from, to, words]; ticks: percentages under the bar; mx: length of the whole row */
function pb(segs,{up=[],ticks=[0,100],mx=100,name='',tall=0}={}){
 let l=0;const W=x=>x/mx*100;
 return `<div class="pbr ${name?'nm':''}">${up.length?`${name?'<span></span>':''}<div class="bz2">${up.map(([a,b,t])=>`<div class="brace up" style="left:${W(a)}%;width:${W(b-a)}%"><span class="n">${t}</span></div>`).join('')}</div>`:''}${name?`<b>${name}</b>`:''}<div class="pbx ${tall?'tall':''}">${segs.map(([w,k,t=''])=>{const o=`<div class="ps ${k}" style="left:${W(l)}%;width:${W(w)}%">${t}</div>`;l+=w;return o}).join('')}</div>${ticks.length?`${name?'<span></span>':''}<div class="tks">${ticks.map(t=>{const [v,s]=Array.isArray(t)?t:[t,pc(t)];return `<i style="left:${W(v)}%">${s}</i>`}).join('')}</div>`:''}</div>`;
}
/* labels that would touch move down a row, and words in a thin part turn sideways */
function tidy(){
 $$('.tks').forEach(t=>{let e=-1e9;[...t.children].forEach(i=>{const b=i.getBoundingClientRect();if(b.left<e+18){i.classList.add('low');t.classList.add('two')}else e=b.right})});
 $$('.ps').forEach(p=>{if(p.scrollWidth>p.clientWidth+1)p.classList.add('thin')});
}
/* percentage beside amount, with the same step done to both */
const ptab=(rs,ks,h='Amount')=>lad(rs,ks,['Percentage',h]).replace(/<span class="sep">:<\/span>/g,'<span class="sep">→</span>');
const cells=(p,k='ka',k2='')=>`<div class="hun">${seq(100).map(i=>{const r=Math.floor(i/10),c=i%10,n=c*10+r;return `<button tabindex="-1" data-cell="${n}" class="${n<p?k:k2}" aria-label="Shade ${n+1}"></button>`}).join('')}</div>`;
const PT='Type a percentage as 20 or 20%.';
const TL={
 hun:{l:'Hundred square',slug:'hundred-square',sub:'Tap a square to shade up to it',f:[['x','Percentage or fraction','x']],d:{x:'35%'},tip:'Type 35% or a fraction like 11/50.',
  ok:v=>!whl(v.x.p)||v.x.p<1||v.x.p>100?'This must be a whole number of squares out of 100. Try 35% or 11/50.':'',rnd:()=>({x:rnd(0,1)?rnd(2,98)+'%':(d=>rnd(1,d-1)+'/'+d)(one([4,5,10,20,25,50]))}),
  draw(v){const p=Math.round(v.x.p),st=S.step=clamp(S.step,0,3),g=gcd(p,100),f=v.x.f;
   const h=[cap('What percentage of the whole is shaded?','The whole has 100 equal parts.'),cap(`${p} out of 100 equal parts = {{${pc(p)}}}`,f&&f[1]!==100?`${fr(...f)} = ${fr(p,100)}`:'1 part out of 100 is 1%.'),cap(`${pc(p)} = ${fr(p,100)}${g>1?` = {{${rf(p,100)}}}`:''}`,g>1?`Divide the numerator and the denominator by ${g}.`:'This fraction is already in its simplest form.'),cap(`${pc(p)} = ${fr(p,100)} = {{${p/100}}}`,`The part not shaded is {{${pc(100-p)}}}.`)][st];
   return h+cells(p,'ka','off')+'|4'}},
 amt:{l:'Percentage of an amount',slug:'percentage-of-an-amount',sub:'GST, discount and interest',f:[['p','Percentage','p'],['n','Whole amount ($)','v']],d:{p:'9',n:'50'},tg:[['m','Then',[['of','Stop'],['inc','Add it'],['dec','Take it off']]]],dt:{m:'inc'},tip:PT+' Add it for GST or interest. Take it off for a discount.',
  ok:(v,X)=>!(v.p>0)||v.p>100?'Use a percentage from 1 to 100.':!(v.n>0)||v.n>99999?'Use an amount up to $99 999.':!neat(v.p*v.n/100)?'The answer would have part of a cent. Change one of the numbers.':'',rnd:X=>({p:String(X.m==='inc'?one([2,3,4,5,9,9,10,12,15]):rnd(1,18)*5),n:String(rnd(2,60)*(rnd(0,1)?10:20))}),
  draw(v,n,X){const p=v.p,N=v.n,x=p*N/100,inc=X.m==='inc',of=X.m==='of',R=inc?N+x:N-x,L=of?3:5,st=S.step=clamp(S.step,0,L-1),one1=N/100,T2=inc?100+p:100-p;
   const h=[cap(of?`What is ${pc(p)} of ${$m(N)}?`:inc?`${$m(N)} goes up by ${pc(p)}. What is the new amount?`:`${$m(N)} goes down by ${pc(p)}. What is the new amount?`,`The whole: 100% → ${$m(N)}`),cap(`1% of ${$m(N)} = ${$m(N)} ÷ 100 = {{${neat(one1)?$m(one1):'$'+one1}}}`,`${pc(p)} is ${fm(p)} times as much.`),cap(`${pc(p)} of ${$m(N)} = {{${$m(x)}}}`,`${ov(p)} × ${$m(N)} = {{${$m(x)}}}`),cap(`${$m(N)} ${inc?'+':'−'} ${$m(x)} = {{${$m(R)}}}`,inc?'Add the increase to the amount at first.':'Take the decrease away from the amount at first.'),cap(`In 1 step: ${ov(T2)} × ${$m(N)} = {{${$m(R)}}}`,'',`100% ${inc?'+':'−'} ${pc(p)} = ${pc(T2)}`,1)][st];
   const mx=inc?Math.max(100+p,110):100,a=q(st>=2,$m(x)),tot=q(st>=3,$m(R));
   return h+(of?pb([[p,'kb',pc(p)],[100-p,'ka']],{up:[[0,p,a]],ticks:[0,p,[100,'100% → '+$m(N)]],tall:1}):inc?pb([[100,'ka',$m(N)],[p,'kb',a]],{mx,ticks:[0,100,100+p],up:st>=3?[[0,100+p,tot]]:[],tall:1}):pb([[100-p,'ka',tot],[p,'kb',a]],{ticks:[0,100-p,100],up:[[0,100,$m(N)]],tall:1}))+'|'+L}},
 who:{l:'Find the whole',slug:'find-the-whole',sub:'Find 1%, then 100%',f:[['p','Percentage','p'],['a','Amount we know','v']],d:{p:'15',a:'60'},tg:[['m','We know',[['part','A part'],['dec','After a decrease'],['inc','After an increase']]]],dt:{m:'part'},tip:PT,
  ok:(v,X)=>{const lim=X.m==='inc'?200:99;if(!(v.p>0)||v.p>lim)return `Use a percentage from 1 to ${lim}.`;if(!(v.a>0)||v.a>99999)return 'Use an amount up to 99 999.';const s=X.m==='part'?v.p:X.m==='dec'?100-v.p:100+v.p;return neat(v.a*100/s)?'':`The whole would not be a neat number. Try ${Math.max(1,Math.round(v.a/s))*s} for the amount.`},
  rnd:X=>{const p=rnd(1,X.m==='inc'?12:18)*5,s=X.m==='part'?p:X.m==='dec'?100-p:100+p,k=one([.2,.4,.5,1,2,3,4,5,6]);return {p:String(p),a:String(Math.round(s*k*100)/100)}},
  draw(v,n,X){const m=X.m,p=v.p,s=m==='part'?p:m==='dec'?100-p:100+p,W=v.a*100/s,N=m==='part'?4:5,st0=S.step=clamp(S.step,0,N-1),st=m==='part'&&st0?st0+1:st0,mx=m==='inc'?100+p:100,w=q(st>=3,fm(W));
   const h=[m==='part'?cap(`${pc(p)} of a number is ${fm(v.a)}. What is the number?`,'The number is the whole. It is 100%.'):cap(`After a ${pc(p)} ${m==='dec'?'decrease':'increase'}, the amount is ${fm(v.a)}. What was it before?`,'The amount before the change is 100%.'),cap(`100% ${m==='dec'?'−':'+'} ${pc(p)} = {{${pc(s)}}}`,`So ${fm(v.a)} is ${pc(s)} of the amount before.`),cap(`1% → ${fm(v.a)} ÷ ${fm(s)} = {{${neat(v.a/s)?fm(v.a/s):+(v.a/s).toFixed(4)}}}`,`${pc(s)} → ${fm(v.a)}, so divide by ${fm(s)}.`),cap(`100% → {{${fm(W)}}}`,'Multiply 1% by 100.'),cap(`The whole is {{${fm(W)}}}.`,'',`Check: ${ov(s)} × ${fm(W)} = ${fm(v.a)}`,1)][st];
   const kn=[0,s,fm(v.a)],bar=m==='part'?pb([[p,'kb'],[100-p,'ka']],{up:[kn],ticks:[0,p,[100,'100% → '+w]],tall:1}):m==='dec'?pb([[100-p,'ka'],[p,'off','decrease']],{up:[[0,s,fm(v.a)]],ticks:[0,s,[100,'100% → '+w]],tall:1}):pb([[100,'ka'],[p,'kb','increase']],{mx,up:[kn],ticks:[0,[100,'100% → '+w],s],tall:1});
   const rs=[[pc(s),fm(v.a)]],ks=[];if(st>=2){rs.push(['1%',`{{${+(v.a/s).toFixed(4)}}}`]);ks.push('÷ '+fm(s))}if(st>=3){rs.push(['100%',`{{${fm(W)}}}`]);ks.push('× 100')}
   return h+two(bar,ptab(rs,ks))+'|'+N}},
 chg:{l:'Percentage change',slug:'percentage-change',sub:'Compare the change with the amount at first',f:[['a','Before','v'],['b','After','v']],d:{a:'80',b:'100'},nm:[['x','First label','Before'],['y','Second label','After']],tip:'The answer is given to 1 decimal place when it is not exact.',
  ok:v=>!(v.a>0)||!(v.b>=0)?'Use numbers greater than 0.':v.a===v.b?'The two amounts must be different.':Math.max(v.a,v.b)>999999?'Use smaller numbers.':v.b>v.a*3?'The bar would be too long. Use an increase of up to 200%.':'',rnd:()=>{const a=one([20,25,40,50,60,80,120,150,200,250,400]);let p;do p=rnd(-15,20)*5;while(!p||!whl(a*(100+p)/100));return {a:String(a),b:String(a*(100+p)/100)}},
  draw(v,n){const {a,b}=v,d=Math.abs(a-b),up=b>a,r=d/a*100,ex=Math.abs(r*10-Math.round(r*10))<1e-9,P=ex?pc(r):(Math.round(r*10)/10).toFixed(1)+'%',wr=d/b*100,st=S.step=clamp(S.step,0,4),mx=Math.max(100,b/a*100)*1.06,w=up?'increase':'decrease';
   const h=[cap(`${fm(a)} changes to ${fm(b)}. What is the percentage ${w}?`,'Which amount is 100%?'),cap(`The amount at first is 100%.`,`${n[0]}: ${fm(a)} → 100%`),cap(`${up?`${fm(b)} − ${fm(a)}`:`${fm(a)} − ${fm(b)}`} = {{${fm(d)}}}`,`This is the ${w}.`),cap(`${fr(fm(d),fm(a))} × 100% ${ex?'=':'≈'} {{${P}}}`,`${cap1(w)} ÷ amount at first`),cap(`Percentage ${w} ${ex?'=':'≈'} {{${P}}}`,ex?'':'Correct to 1 decimal place',b?`Common mistake: ${fr(fm(d),fm(b))} × 100% uses the new amount. That would give ${fm(wr)}%.`:'Everything is gone, so the decrease is 100%.',1)][st];
   const B=b/a*100,g=q(st>=2,fm(d));
   return h+pb([[100,'ka',fm(a)]],{mx,name:n[0],ticks:st>=1?[0,100]:[]})+(up?pb([[100,'ka'],[B-100,'kb',g]],{mx,name:n[1],up:[[0,B,fm(b)]],ticks:st>=3?[0,100,[B,q(1,ex?pc(100+r):'')]]:[]}):pb([[B,'ka',b?fm(b):''],[100-B,'off',g]],{mx,name:n[1],ticks:st>=3?[0,[B,q(1,ex?pc(100-r):'')],100]:[]}))+'|5'}},
 two:{l:'Two changes in a row',slug:'two-changes-in-a-row',sub:'The whole changes after the first change',f:[['n','At first','v'],['p','First change (%)','p'],['q','Second change (%)','p']],d:{n:'200',p:'20',q:'20'},tg:[['m','First',[['inc','Increase'],['dec','Decrease']]],['w','Second',[['inc','Increase'],['dec','Decrease']]]],dt:{m:'inc',w:'dec'},tip:PT,
  ok:(v,X)=>!(v.n>0)||v.n>99999?'Use an amount up to 99 999.':!(v.p>0)||!(v.q>0)||v.p>100||v.q>100||(X.m==='dec'&&v.p===100)?'Use percentages from 1 to 100.':(()=>{const a=v.n*(100+(X.m==='inc'?1:-1)*v.p)/100,b=a*(100+(X.w==='inc'?1:-1)*v.q)/100;return neat(a)&&neat(b)?'':'The answer would have too many decimal places. Try 100, 200 or 400 at first.'})(),
  rnd:()=>({n:String(one([100,200,300,400,500,800])),p:String(rnd(1,10)*5),q:String(rnd(1,10)*5)}),
  draw(v,n,X){const s1=X.m==='inc'?1:-1,s2=X.w==='inc'?1:-1,a=v.n,x=a*v.p/100,b=a+s1*x,y=b*v.q/100,c=b+s2*y,o=(c-a)/a*100,st=S.step=clamp(S.step,0,4),mx=Math.max(a,b,c)/a*100*1.04,w=s=>s>0?'increase':'decrease',sg=s=>s>0?'+':'−';
   const h=[cap(`${fm(a)}, then a ${pc(v.p)} ${w(s1)}, then a ${pc(v.q)} ${w(s2)}`,v.p===v.q&&s1!==s2?'Will it go back to the amount at first?':'Can we just add or subtract the percentages?'),cap(`${pc(v.p)} of ${fm(a)} = {{${fm(x)}}}`,`${fm(a)} ${sg(s1)} ${fm(x)} = {{${fm(b)}}}`),cap(`Now the whole is ${fm(b)}.`,`${pc(v.q)} of ${fm(b)} = {{${fm(y)}}}, not ${pc(v.q)} of ${fm(a)}`),cap(`${fm(b)} ${sg(s2)} ${fm(y)} = {{${fm(c)}}}`,Math.abs(o)<1e-9?'It is back to the amount at first.':`This is ${fm(Math.abs(c-a))} ${c>a?'more':'less'} than at first.`),cap(Math.abs(o)<1e-9?'Overall: {{no change}}':`Overall: a {{${pc(Math.abs(o))}}} ${w(o)}`,'',`${ov(100+s1*v.p)} × ${ov(100+s2*v.q)} = ${ov(+(100+o).toFixed(4))} of the amount at first`,1)][st];
   const A=100,Bp=b/a*100,Cp=c/a*100,R=(nm,from,to,o,t,g)=>{const N=`${nm}<br><span class="res">${t}</span>`;return to>=from?pb([[from,'ka',fm(o)],[to-from,'kb',g]],{mx,name:N,ticks:[]}):pb([[to,'ka',t],[from-to,'off',g]],{mx,name:N,ticks:[]})};
   return h+pb([[A,'ka',fm(a)]],{mx,name:'At first',ticks:[]})+(st>=1?R('After 1st change',A,Bp,a,q(1,fm(b)),`${sg(s1)} ${pc(v.p)}`):'')+(st>=2?(st>=3?R('After 2nd change',Bp,Cp,b,q(1,fm(c)),`${sg(s2)} ${pc(v.q)}`):pb([[Bp,'kc',`100% → ${q(1,fm(b))}`]],{mx,name:'New whole',ticks:[]})):'')+'|5'}},
 rem:{l:'Percentage of the remainder',slug:'percentage-of-the-remainder',sub:'A percentage of a percentage',f:[['p','First part of the whole','p'],['q','Then this much of the remainder','p']],d:{p:'30',q:'40'},nm:[['x','First part','eaten'],['y','Second part','given away'],['z','Last part','left']],tip:PT,
  ok:v=>!(v.p>0)||!(v.q>0)||v.p>=100||v.q>=100?'Use percentages from 1 to 99.':'',rnd:()=>({p:String(rnd(1,8)*10),q:String(rnd(1,9)*10)}),
  draw(v,n){const {p,q:r}=v,m=100-p,y=m*r/100,z=m-y,st=S.step=clamp(S.step,0,4),tn=p%10===0&&r%10===0;
   const h=[cap(`${pc(p)} is ${n[0]}. Then ${pc(r)} of the <u>remainder</u> is ${n[1]}.`,`What percentage of the whole is ${n[1]}? What is ${n[2]}?`),cap(`Remainder = 100% − ${pc(p)} = {{${pc(m)}}}`,'The remainder is the new whole for the second part.'),cap(`${pc(r)} of ${pc(m)} = ${ov(r)} × ${pc(m)} = {{${pc(y)}}}`,`${cap1(n[1])}: {{${pc(y)}}} of the whole`),cap(`${pc(m)} − ${pc(y)} = {{${pc(z)}}}`,`${cap1(n[2])}: {{${pc(z)}}} of the whole`),cap(`${pc(p)} + ${pc(y)} + ${pc(z)} = 100%`,`${cap1(n[2])} in 1 step: ${ov(100-r)} × ${ov(m)} = {{${pc(z)}}}`,`Not ${pc(p)} + ${pc(r)} = ${pc(p+r)}. The two percentages have different wholes.`)][st];
   const sh=st>=2;return h+`<div class="arw"><div class="area2 ${tn&&sh?'grd':''}"><div class="ka" style="left:0;width:${p}%;top:0;height:100%">${pc(p)}<small>${n[0]}</small></div>${sh?`<div class="kb" style="left:${p}%;width:${m}%;top:0;height:${r}%">${q(1,pc(y))}<small>${n[1]}</small></div><div class="kc" style="left:${p}%;width:${m}%;top:${r}%;height:${100-r}%">${q(st>=3,pc(z))}<small>${n[2]}</small></div>`:`<div class="off" style="left:${p}%;width:${m}%;top:0;height:100%">${q(st>=1,pc(m))}<small>remainder</small></div>`}</div></div>`+'|5'}}
};
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,6}(\.\d{1,2})?\s*$/.test(s)?+s:null,pP=s=>{const m=String(s).match(/^\s*(\d{1,3}(?:\.\d{1,2})?)\s*%?\s*$/);return m?+m[1]:null},pX=s=>{const f=pF(s);if(f)return f[0]&&f[1]&&f[0]<=f[1]?{f,p:100*f[0]/f[1]}:null;const p=pP(s);return p==null?null:{p}};
const P1={n:pN,r:pR,f:pF,v:pV,p:pP,x:pX},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=(t.nm||[]).map(([k,,d])=>esc((X.n[k]||'').trim()||d)),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- word problems ---------- */
/* find 100% from a known percentage */
const w1=(s,a,f=fm)=>`${pc(s)} → ${f(a)} &nbsp; 1% → ${f(a)} ÷ ${fm(s)} = {{${neat(a/s)?f(a/s):+(a/s).toFixed(4)}}}`,w2=(W,f=fm)=>`100% → {{${f(W)}}}`;
const okp=(p,l='percentage',hi=99)=>!(p>0)||p>hi?`Use a ${l} from 1 to ${hi}.`:'',okw=(W,int=1)=>(int?whl(W):neat(W))&&W<=99999?'':`The answer would be ${fm(W)}. Change a number so that it is ${int?'a whole number':'a neat amount'}.`;
const p5=(a=1,b=19)=>rnd(a,b)*5;
const TY={
 left:{l:'Some spent, some left',f:[['p','Percentage left','p'],['a','Amount spent ($)','v']],d:{p:'65',a:'84'},nm:[['x','Name','Dina']],ok:v=>okp(v.p)||okw(v.a*100/(100-v.p),0),rnd:()=>{const p=p5();return {p:String(p),a:String((100-p)*one([1,2,3,4,5])*2)}},
  b:(v,n)=>{const s=100-v.p,W=v.a*100/s;return {s:`${n.x} spent ${$m(v.a)} and had ${pc(v.p)} of the money left. How much money did ${n.x} have at first?`,k:[`${$m(v.a)} was spent.`,`${pc(v.p)} was left.`],f:'The amount of money at first.',
   p:[{h:'What percentage was spent?',m:k=>pb([[s,'kb','spent'],[v.p,'ka','left']],{up:[[0,s,$m(v.a)]],ticks:[0,[s,q(k,pc(s))],100]}),e:[`100% − ${pc(v.p)} = {{${pc(s)}}}`],a:`${pc(s)} was spent.`},{h:`${pc(s)} → ${$m(v.a)}. What does 100% stand for?`,m:k=>pb([[s,'kb','spent'],[v.p,'ka','left']],{up:[[0,s,$m(v.a)]],ticks:[0,s,[100,'100% → '+q(k>1,$m(W))]]}),e:[w1(s,v.a,$m),w2(W,$m)],a:`${n.x} had ${$m(W)} at first.`}],c:`${ov(s)} × ${$m(W)} = ${$m(v.a)}`}}},
 dif:{l:'Difference is known',f:[['p','First kind','p'],['d','Difference','v']],d:{p:'35',d:'54'},nm:[['x','First kind','green'],['y','Second kind','white'],['i','Things','tiles']],ok:v=>okp(v.p)||(v.p===50?'The two kinds must be different. Do not use 50%.':okw(v.d*100/Math.abs(100-2*v.p))),rnd:()=>{let p;do p=p5(2,18);while(p===50);return {p:String(p),d:String(Math.abs(100-2*p)*rnd(1,6))}},
  b:(v,n)=>{const p=v.p,r=100-p,g=Math.abs(r-p),W=v.d*100/g,mo=p>r,lo=Math.min(p,r),mk=k=>pb([[p,'ka',pc(p)]],{name:cap1(n.x),ticks:[],mx:Math.max(p,r)*1.02,up:mo?[[lo,p,fm(v.d)]]:[]})+pb([[r,'kb',q(k,pc(r))]],{name:cap1(n.y),ticks:[],mx:Math.max(p,r)*1.02,up:mo?[]:[[lo,r,fm(v.d)]]});return {s:`${pc(p)} of the ${n.i} in a box are ${n.x}. The rest are ${n.y}. There are ${fm(v.d)} ${mo?'fewer':'more'} ${n.y} ${n.i} than ${n.x} ${n.i}. How many ${n.i} are there altogether?`,k:[`${pc(p)} are ${n.x}. The rest are ${n.y}.`,`The difference is ${fm(v.d)}.`],f:`The total number of ${n.i}.`,
   p:[{h:`What percentage does the difference of ${fm(v.d)} stand for?`,m:k=>mk(k),e:[`100% − ${pc(p)} = {{${pc(r)}}}`,`${pc(Math.max(p,r))} − ${pc(lo)} = {{${pc(g)}}}`],a:`The difference is ${pc(g)} of all the ${n.i}.`},{h:`${pc(g)} → ${fm(v.d)}. What does 100% stand for?`,m:k=>pb([[g,'kc',fm(v.d)],[100-g,'off']],{ticks:[0,g,[100,'100% → '+q(k>1,fm(W))]]}),e:[w1(g,v.d),w2(W)],a:`There are ${fm(W)} ${n.i} altogether.`}],c:`${fm(W*p/100)} ${n.x} and ${fm(W*r/100)} ${n.y}. The difference is ${fm(v.d)}.`}}},
 mix:{l:'Fraction and percentage',f:[['f','First group','f'],['p','Second group','p'],['a','The rest','v']],d:{f:'1/4',p:'45',a:'72'},nm:[['x','First group','men'],['y','Second group','women'],['z','The rest','children'],['w','Place','museum']],ok:v=>{const a=100*v.f[0]/v.f[1];return !v.f[0]||!v.f[1]||!neat(a)?'Use a fraction that changes to a percentage exactly, like 3/8 or 2/5.':okp(v.p)||(a+v.p>=100?'The first two groups must be less than 100% together.':okw(v.a*100/(100-a-v.p)))},rnd:()=>{const d=one([4,5,10,20]),f=[rnd(1,d-1),d],p=p5(1,12);return {f:f.join('/'),p:String(p),a:String(Math.max(1,100-100*f[0]/d-p)*rnd(1,5))}},
  b:(v,n)=>{const a=100*v.f[0]/v.f[1],r=100-a-v.p,W=v.a*100/r,B=k=>pb([[a,'ka',n.x],[v.p,'kb',n.y],[r,'kc',n.z]],{up:[[100-r,100,fm(v.a)]],ticks:[0,[a,q(k,pc(a))],[a+v.p,q(k,pc(a+v.p))],100]});return {s:`${fr(...v.f)} of the visitors at a ${n.w} were ${n.x}, ${pc(v.p)} were ${n.y} and the rest were ${n.z}. There were ${fm(v.a)} ${n.z}. How many visitors were there?`,k:[`${fr(...v.f)} were ${n.x}. ${pc(v.p)} were ${n.y}.`,`${fm(v.a)} were ${n.z}.`],f:'The number of visitors.',
   p:[{h:'Change the fraction to a percentage. Then find the rest.',m:k=>B(k),e:[`${fr(...v.f)} × 100% = {{${pc(a)}}}`,`100% − ${pc(a)} − ${pc(v.p)} = {{${pc(r)}}}`],a:`${pc(r)} were ${n.z}.`},{h:`${pc(r)} → ${fm(v.a)}. What does 100% stand for?`,m:k=>pb([[a,'ka',n.x],[v.p,'kb',n.y],[r,'kc',n.z]],{up:[[100-r,100,fm(v.a)]],ticks:[0,100-r,[100,'100% → '+q(k>1,fm(W))]]}),e:[w1(r,v.a),w2(W)],a:`There were ${fm(W)} visitors.`}],c:`${ov(r)} × ${fm(W)} = ${fm(v.a)}`}}},
 same:{l:'Same amount spent',f:[['p','First person spent','p'],['q','Second person spent','p'],['t','Total left ($)','v']],d:{p:'25',q:'40',t:'108'},nm:[['x','First name','Eve'],['y','Second name','Finn']],ok:v=>{const e=okp(v.p)||okp(v.q);if(e)return e;const z=sm2(v);return z.A>30||z.B>30?'There would be too many units to see. Use percentages like 20%, 25% or 40%.':neat(v.t/(z.A+z.B-2*z.L))?'':`The total left must be divisible by ${z.A+z.B-2*z.L}.`},rnd:()=>{const a=[10,20,25,40,50,60,75],p=one(a);let r;do r=one(a);while(r===p);const z=sm2({p,q:r});return {p:String(p),q:String(r),t:String((z.A+z.B-2*z.L)*rnd(2,15))}},
  b:(v,n)=>{const z=sm2(v),{A,B,L}=z,l=A+B-2*L,u=v.t/l,M=(k,o)=>units([{n:n.x,u:A,k:i=>i<L?'kb':'ka',up:[0,L,'spent']},{n:n.y,u:B,k:i=>i<L?'kb':'ka'}]),f1=[v.p/gcd(v.p,100),100/gcd(v.p,100)],f2=[v.q/gcd(v.q,100),100/gcd(v.q,100)];return {s:`${n.x} spent ${pc(v.p)} of her money and ${n.y} spent ${pc(v.q)} of his money. They spent the same amount. They had ${$m(v.t)} left altogether. How much money did they have altogether at first?`,k:[`${pc(v.p)} of ${n.x}’s = ${pc(v.q)} of ${n.y}’s`,`${$m(v.t)} was left altogether.`],f:'The total amount at first.',
   p:[{h:'Change the percentages to fractions with the same numerator.',m:k=>k?M():`<div class="pair"><div class="bigf">${pc(v.p)}<small> of ${n.x}’s</small></div><div class="bigf">${pc(v.q)}<small> of ${n.y}’s</small></div></div>`,e:[`${pc(v.p)} = ${fr(...f1)}${f1[0]!==L?` = {{${fr(L,A)}}}`:''} &nbsp; ${pc(v.q)} = ${fr(...f2)}${f2[0]!==L?` = {{${fr(L,B)}}}`:''}`],a:`${n.x} had ${A} units and ${n.y} had ${B} units.`},{h:`How many units are the ${$m(v.t)} left?`,m:k=>M(),e:[`${A-L} + ${B-L} = {{${l}}} units = ${$m(v.t)}`,`1 unit = ${$m(v.t)} ÷ ${l} = {{${$m(u)}}}`,`${A} + ${B} = ${A+B} units = {{${$m(u*(A+B))}}}`],a:`They had ${$m(u*(A+B))} altogether at first.`}],c:`${n.x}: ${pc(v.p)} of ${$m(u*A)} = ${$m(u*L)}. ${n.y}: ${pc(v.q)} of ${$m(u*B)} = ${$m(u*L)}.`}}},
 eq:{l:'Equal parts of two amounts',f:[['f','This fraction of A','f'],['p','equals this much of B','p'],['a','A has','v']],d:{f:'3/5',p:'45',a:'120'},nm:[['x','A','Gita'],['y','B','Hugo'],['i','Things','cards']],ok:v=>!v.f[0]||!v.f[1]||v.f[0]>v.f[1]||v.f[1]>20?'Use a fraction up to 1, with a denominator up to 20.':okp(v.p,'percentage',100)||okw(v.a*v.f[0]/v.f[1])||okw(v.a*v.f[0]/v.f[1]*100/v.p),rnd:()=>{const d=rnd(3,8),n=rnd(1,d-1);return {f:n+'/'+d,p:String(p5(2,16)),a:String(d*rnd(4,40))}},
  b:(v,n)=>{const [c,d]=v.f,m=v.a*c/d,W=m*100/v.p;return {s:`${n.x} has ${fm(v.a)} ${n.i}. ${fr(c,d)} of ${n.x}’s ${n.i} is equal to ${pc(v.p)} of ${n.y}’s ${n.i}. How many ${n.i} does ${n.y} have?`,k:[`${n.x} has ${fm(v.a)}.`,`${fr(c,d)} of ${n.x}’s = ${pc(v.p)} of ${n.y}’s`],f:`The number of ${n.i} ${n.y} has.`,
   p:[{h:`Find ${fr(c,d)} of ${n.x}’s ${n.i} first.`,m:k=>units([{n:n.x,u:d,k:i=>i<c?'kb':'ka',up:[0,c,q(k>1,fm(m))],dn:[0,d,fm(v.a)]}]),e:[`${d} units = ${fm(v.a)} &nbsp; 1 unit = {{${fm(v.a/d)}}}`,`${c} unit${c===1?'':'s'} = {{${fm(m)}}}`],a:`${fr(c,d)} of ${n.x}’s ${n.i} = ${fm(m)}`},{h:`${pc(v.p)} of ${n.y}’s ${n.i} is ${fm(m)}. What does 100% stand for?`,m:k=>pb([[v.p,'kb'],[100-v.p,'ka']],{name:n.y,up:[[0,v.p,fm(m)]],ticks:[0,v.p,[100,'100% → '+q(k>1,fm(W))]]}),e:[w1(v.p,m),w2(W)],a:`${n.y} has ${fm(W)} ${n.i}.`}],c:`${fr(c,d)} of ${fm(v.a)} = ${fm(m)} and ${pc(v.p)} of ${fm(W)} = ${fm(m)}`}}},
 rem:{l:'Part of the remainder',f:[['p','First part','p'],['r','Of the remainder','x'],['a','Left','v']],d:{p:'20',r:'3/8',a:'75'},nm:[['x','Name','Mr Raj'],['i','Things','mangoes']],tip:'Type a percentage like 20%. The second part can be a fraction like 3/8 or a percentage like 40%.',ok:v=>okp(v.p)||(!(v.r.p>0)||v.r.p>=100?'The part of the remainder must be less than the whole remainder.':okw(v.a*100/((100-v.p)*(1-v.r.p/100)))),rnd:()=>{const p=p5(2,15),r=rnd(0,1)?rnd(1,9)*10+'%':(d=>rnd(1,d-1)+'/'+d)(one([3,4,5,6,8])),z=pX(r);return {p:String(p),r,a:String(rnd(4,90)*3)}},
  b:(v,n)=>{const m=100-v.p,R=v.r,sR=R.f?fr(...R.f):pc(R.p),y=m*R.p/100,z=m-y,ex=neat(z),W=v.a*100/z,Rem=v.a/(1-R.p/100),sL=R.f?fr(R.f[1]-R.f[0],R.f[1]):pc(100-R.p);return {s:`${n.x} sold ${pc(v.p)} of his ${n.i} in the morning and ${sR} of the remainder in the afternoon. He had ${fm(v.a)} ${n.i} left. How many ${n.i} did he have at first?`,k:[`${pc(v.p)} sold in the morning.`,`${sR} of the remainder sold in the afternoon.`,`${fm(v.a)} left.`],f:`The number of ${n.i} at first.`,
   p:[{h:'Look at the remainder first. What part of it was left?',m:k=>pb([[v.p,'ka','morning'],[y,'kb','afternoon'],[z,'kc','left']],{up:[[v.p,100,'remainder']],ticks:[0,v.p,100]}),e:[`${R.f?'1':'100%'} − ${sR} = {{${sL}}} of the remainder = ${fm(v.a)}`,`Remainder = ${fm(v.a)} ÷ ${R.f?sL:ov(100-R.p)} = {{${fm(Rem)}}}`],a:`The remainder was ${fm(Rem)}.`},{h:`What percentage of all the ${n.i} is ${fm(Rem)}?`,m:k=>pb([[v.p,'ka','morning'],[m,'kc','remainder']],{up:[[v.p,100,fm(Rem)]],ticks:[0,v.p,[100,'100% → '+q(k>1,fm(W))]]}),e:[`100% − ${pc(v.p)} = ${pc(m)} &nbsp; `+w1(m,Rem),w2(W)],a:`${n.x} had ${fm(W)} ${n.i} at first.`}],c:`Morning ${fm(W*v.p/100)}, afternoon ${fm(Rem-v.a)}, left ${fm(v.a)}. Total ${fm(W)}.`}}},
 add:{l:'One number, one percentage',f:[['n','First kind at first','v'],['x','First kind sold','v'],['p','Second kind sold','p'],['t','Total left','v']],d:{n:'45',x:'15',p:'30',t:'100'},nm:[['a','First kind','pies'],['b','Second kind','tarts']],ok:v=>!(v.n>v.x)?'The number sold must be smaller than the number at first.':okp(v.p)||(v.t<=v.n-v.x?`The total left must be more than ${fm(v.n-v.x)}.`:okw((v.t-v.n+v.x)*100/(100-v.p))),rnd:()=>{const n=rnd(6,16)*5,x=rnd(1,5)*5,p=p5(1,16),W=rnd(1,10)*20;return {n:String(n),x:String(x),p:String(p),t:String(n-x+W*(100-p)/100)}},
  b:(v,n)=>{const l=v.n-v.x,r=v.t-l,s=100-v.p,W=r*100/s;return {s:`A stall had ${fm(v.n)} ${n.a} and some ${n.b}. It sold ${fm(v.x)} ${n.a} and ${pc(v.p)} of the ${n.b}. There were ${fm(v.t)} ${n.a} and ${n.b} left altogether. How many ${n.b} did the stall have at first?`,k:[`${fm(v.n)} ${n.a}. ${fm(v.x)} were sold.`,`${pc(v.p)} of the ${n.b} were sold.`,`${fm(v.t)} were left altogether.`],f:`The number of ${n.b} at first.`,
   p:[{h:`How many ${n.b} were left?`,m:k=>`<div class="think">Left: ${n.a} + ${n.b} = ${fm(v.t)}</div>`+pb([[s,'kb',q(k>1,fm(r))],[v.p,'off','sold']],{name:cap1(n.b),ticks:[0,s,100]}),e:[`${cap1(n.a)} left = ${fm(v.n)} − ${fm(v.x)} = {{${fm(l)}}}`,`${cap1(n.b)} left = ${fm(v.t)} − ${fm(l)} = {{${fm(r)}}}`],a:`${fm(r)} ${n.b} were left.`},{h:`What percentage of the ${n.b} is ${fm(r)}?`,m:k=>pb([[s,'kb','left'],[v.p,'off','sold']],{name:cap1(n.b),up:[[0,s,fm(r)]],ticks:[0,s,[100,'100% → '+q(k>1,fm(W))]]}),e:[`100% − ${pc(v.p)} = ${pc(s)} &nbsp; `+w1(s,r),w2(W)],a:`There were ${fm(W)} ${n.b} at first.`}],c:`${pc(v.p)} of ${fm(W)} = ${fm(W*v.p/100)} sold. ${fm(W-W*v.p/100)} + ${fm(l)} = ${fm(v.t)} left.`}}},
 chn:{l:'Two different wholes',f:[['a','First kind sold','v'],['p','Second kind, of those sold','p'],['q','Sold, of all made','p']],d:{a:'126',p:'30',q:'45'},nm:[['x','First kind','muffins'],['y','Second kind','scones']],ok:v=>okp(v.p)||okp(v.q)||okw(v.a*100/(100-v.p))||okw(v.a*100/(100-v.p)*100/v.q),rnd:()=>{const p=p5(1,15),r=p5(2,18);return {p:String(p),q:String(r),a:String((100-p)*rnd(1,6))}},
  b:(v,n)=>{const s=100-v.p,Z=v.a*100/s,W=Z*100/v.q;return {s:`A baker sold ${fm(v.a)} ${n.x}. ${pc(v.p)} of the items sold were ${n.y} and the rest were ${n.x}. The baker sold ${pc(v.q)} of all the items made. How many items did the baker make?`,k:[`${fm(v.a)} ${n.x} were sold.`,`${pc(v.p)} of the items <b>sold</b> were ${n.y}.`,`${pc(v.q)} of the items <b>made</b> were sold.`],f:'The number of items made.',
   p:[{h:'The first whole is the items sold.',m:k=>pb([[v.p,'kb',n.y],[s,'ka',n.x]],{name:'Sold',up:[[v.p,100,fm(v.a)]],ticks:[0,v.p,[100,'100% → '+q(k>1,fm(Z))]]}),e:[w1(s,v.a),w2(Z)],a:`${fm(Z)} items were sold.`},{h:'The second whole is the items made.',m:k=>pb([[v.q,'kc','sold'],[100-v.q,'off','not sold']],{name:'Made',up:[[0,v.q,fm(Z)]],ticks:[0,v.q,[100,'100% → '+q(k>1,fm(W))]]}),e:[w1(v.q,Z),w2(W)],a:`The baker made ${fm(W)} items.`}],c:`${pc(v.q)} of ${fm(W)} = ${fm(Z)} and ${pc(s)} of ${fm(Z)} = ${fm(v.a)}`}}}
};
/* units for two people who spend the same amount */
function sm2(v){const f=p=>{const k=10,g=gcd(Math.round(p*k),100*k);return [Math.round(p*k)/g,100*k/g]},[a,b]=f(v.p),[c,d]=f(v.q),L=lcm(a,c);return {L,A:b*L/a,B:d*L/c}}
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='left';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:Object.fromEntries(Y.nm.map(([k,,d])=>[k,d])),s:''}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],n=Object.fromEntries(Y.nm.map(([k,,d])=>[k,esc((P.n[k]||'').trim()||d)])),X=Y.b(vals(Y.f,P.v),n);
 const st=[{ph:0}];X.p.forEach((p,i)=>{st.push({ph:1,i,k:0});p.e.forEach((_,k)=>st.push({ph:2,i,k:k+1}))});const li=X.p.length-1;st.push({ph:3,i:li,k:X.p[li].e.length});
 const s=st[S.step=clamp(S.step,0,st.length-1)],p=X.p[s.i];let h=story(P.s,X.s);
 if(!p)h+=P.s.trim()?'<div class="think">What do we know? What do we need to find?</div>':`<div class="kn"><div><b class="h">What do we know?</b>${X.k.map(x=>`<span class="li">${x}</span>`).join('')}</div><div><b class="h">What do we need to find?</b>${X.f}</div></div>`;
 else{
  if(s.i&&!S.blanks)h+=`<div class="dn2">${X.p.slice(0,s.i).map(z=>`<span class="z">${z.a}</span>`).join('')}</div>`;
  if(s.ph===1)h+=`<div class="hint">${p.h}</div>`;
  h+=p.m(s.k);
  if(s.k)h+=`<div class="wl">${p.e.slice(0,s.k).map(e=>`<div class="e">${T(e)}</div>`).join('')}${s.k===p.e.length&&!S.blanks?`<div class="a">${p.a}</div>`:''}</div>`;
  if(s.ph===3&&!S.blanks)h+=`<div class="chkb"><b>Check:</b> ${X.c}</div>`;
 }
 stage.innerHTML=nb(top('Word problems',Y.l)+`<div class="fitw"><div class="phase">${['Understand the problem','Devise a plan','Carry out the plan','Look back'].map((x,i)=>`<span class="${i===s.ph?'now':''}">${x}</span>`).join('')}</div>${h}</div>`+actions(st.length));
}
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['of','who','chg','frac']);
 if(k==='of'){const p=p5(1,19),n=rnd(1,30)*20;return [`${p}% of ${n}`,fm(p*n/100)]}
 if(k==='who'){const p=one([5,10,15,20,25,30,40,45,60,70,75,80]),W=rnd(1,25)*20;return [`${p}% of ▢ is ${fm(p*W/100)}.`,String(W)]}
 if(k==='chg'){const a=one([20,25,40,50,60,80,120,200,250]);let p;do p=rnd(-15,20)*5;while(!p||!whl(a*(100+p)/100));return [`${a} → ${a*(100+p)/100}`,`${Math.abs(p)}% ${p>0?'increase':'decrease'}`]}
 const d=one([4,5,8,10,20,25,50]);let n;do n=rnd(1,d-1);while(gcd(n,d)>1);return [`${fr(n,d)} = ▢%`,fm(100*n/d)+'%'];
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c3',JSON.stringify(S))}catch(e){}};
function render(dir=0){
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;if(stage.querySelector('.phase .now')?.textContent==='Devise a plan')$$('.uu').forEach((e,i)=>e.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 -4px 0 0)'}],{duration:700*f,delay:i*250*f,fill:'backwards',easing:'ease-in-out'}));
  $$('.aw').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:450*f,delay:i*60*f,fill:'backwards'}))}
 tidy();fit();panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=3;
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
  if(t==='word')h+=sel('wT','Problem type',Object.entries(TY).map(([k,y])=>[k,y.l]));
  if(t==='quiz')h+=sel('qK','Questions',[['of','Percentage of an amount'],['who','Find the whole'],['chg','Percentage change'],['frac','Fraction to percentage'],['mix','A mix of all four']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="13" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type a percentage as 20 or 20%, and a fraction like 2/5.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="20" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${{v:'a number, without a comma or a sign',p:'a percentage like 20',f:'a fraction like 2/5',x:'a percentage like 35% or a fraction like 2/5'}[ty]}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k,,ty])=>[k,String(raw[k]).replace(ty==='p'?/[\s%]/g:/\s/g,'')]));
 if(X.s){const mp=new Map(P.f.map(([k])=>[X.v[k],nw[k]]));X.s=X.s.replace(/\d+\/\d+|\d+(?:\.\d+)?/g,z=>mp.get(z.replace(/\s/g,''))??z)}
 X.v=nw;go(0);render(0);return true;
}
function rand(){const X=cur(),P=spec();for(let i=0;i<20000;i++){const v=P.rnd(X);if(bad(vals(P.f,v))||JSON.stringify(v)===JSON.stringify(X.v))continue;return use(v)}}
function pick(s){if(!SLUG[s])return;S.tool=SLUG[s];go(0);render(0)}
site.on(document,'click',e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset,par=t.parentElement.id;
 if(d.act==='again'){go(0);return render(0)}if(d.act)return d.act==='next'?next():back();
 if(d.rv!=null){rv.add(+d.rv);return render(0)}
 if(d.cell!=null){S.t.hun.v.x=(+d.cell+1)+'%';return render(0)}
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
function soft(){const keep=Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c3')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},n:{...S.t[k].n,...v.t[k].n}};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='who';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
