/* Chapter 2: Ratio. app.js runs this when the chapter opens. */
CHAPTERS[2]=site=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),seq=n=>Array.from({length:n},(_,i)=>i),one=a=>a[rnd(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b,gc=a=>a.reduce(gcd),sum=a=>a.reduce((x,y)=>x+y,0);
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`,rf=(a,b)=>{const g=gcd(a,b);a/=g;b/=g;return b===1?String(a):fr(a,b)};
/* 5/3 of something can also be a whole number of times */
const times=(a,b)=>a%b===0?(a===b?'equal to':`${a/b} times`):`${rf(a,b)} of`;
const pretty=s=>esc(s).replace(/(\d+)\/(\d+)/g,(m,a,b)=>fr(a,b)),cap1=s=>s[0].toUpperCase()+s.slice(1);
const rt=a=>a.join(' : '),simp=a=>a.map(x=>x/gc(a));
/* typed values: whole number, ratio 2:3 or 2:3:5, fraction 3/4 */
const pN=s=>/^\s*\d{1,5}\s*$/.test(s)?+s:null,pR=s=>/^\s*\d{1,4}(\s*:\s*\d{1,4}){1,2}\s*$/.test(s)?s.split(':').map(Number):null,pF=s=>{const m=String(s).match(/^\s*(\d{1,3})\s*\/\s*(\d{1,3})\s*$/);return m?[+m[1],+m[2]]:null};

/* ---------- state ---------- */
let S={tool:'cmp',step:0,blanks:false,speed:'normal',t:{},word:{ty:'tot',p:{}},quiz:{k:'mix',c:4,q:[]}};
const rv=new Set(),open=new Set();let bi=0,total=1,built='';
const T=s=>String(s).replace(/\{\{(.*?)\}\}/g,(m,v)=>{const i=bi++;return S.blanks&&!rv.has(i)?`<button class="reveal" data-rv="${i}" aria-label="Reveal">?</button>`:`<b class="res">${v}</b>`});
const Q='<span class="q">?</span>',q=(on,t)=>on&&!S.blanks?t:Q;
const top=(h,s)=>`<div class="top"><h1>${h}</h1><span>${s}</span></div>`;
const cap=(t,x,ck,fin)=>`<div class="cap ${fin?'fin':''}"><div><div class="ct">${T(t)}</div>${x?`<div class="cx">${T(x)}</div>`:''}${ck?`<div class="ck">${ck}</div>`:''}</div></div>`;
/* opens the next activity, or the next chapter */
const nxt=c=>{const x=site.next(slugOf());return x?`<a class="bigbtn ${c}" href="${x.href}">Next: ${x.label}</a>`:''};
const actions=(n,last='Start again')=>{total=n;return `<div class="actions"><button class="bigbtn" data-act="back" ${S.step===0?'disabled':''}>Back</button><div class="dots">${seq(n).map(i=>`<i class="${i<=S.step?'dt':''}"></i>`).join('')}</div>${S.step<n-1?'<button class="bigbtn primary" data-act="next">Next step</button>':last!=='Start again'||!site.next(slugOf())?`<button class="bigbtn primary" data-act="next">${last}</button>${nxt('')}`:'<button class="bigbtn" data-act="again">Start again</button>'+nxt('primary')}</div>`};
const story=(own,def)=>`<p class="story">${own&&own.trim()?pretty(own):def}</p>`;
const K=['ka','kb','kc'],B3=(a,b,c)=>c==null?`{{${a}}} : {{${b}}}`:`{{${a}}} : {{${b}}} : {{${c}}}`,BR=a=>a.map(x=>`{{${x}}}`).join(' : ');
/* keep a ratio on one line */
const nb=h=>h.replace(/(\d|▢) : (?=\d|▢)/g,'$1\u00a0:\u00a0');
const LX=(n,c)=>n.slice(0,c).join(' : ');

/* ---------- drawing ---------- */
/* n counters, in rings of g */
const cnt=(n,g,k,an)=>`<div class="cn">${seq(Math.ceil(n/g)).map(r=>`<span class="ring ${g>1?'on':''} ${an?'pop':''}" style="--k:${r};--gc:${g<=3?g:Math.ceil(Math.sqrt(g))}">${seq(Math.min(g,n-r*g)).map(()=>`<i class="${k}"></i>`).join('')}</span>`).join('')}</div>`;
const rows=(a,g,n,an)=>`<div class="rows ${an?'':'lg'}">${a.map((x,i)=>`<b>${n[i]}</b>${cnt(x,g,K[i],an)}<span class="rn">${g>1?`${x/g} group${x/g===1?'':'s'}`:x}</span>`).join('')}</div>`;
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
const NM=(d)=>[['x','First',d[0]],['y','Second',d[1]],['z','Third',d[2]]];
const TL={
 cmp:{l:'Compare quantities',slug:'compare-quantities',sub:'Write a ratio',f:[['r','Ratio','r']],d:{r:'4:5'},nm:NM(['apples','pears','plums']),tip:'Type 2 or 3 numbers with colons between them, like 4:5 or 3:2:5.',
  ok:v=>v.r.some(x=>!x)?'Use numbers from 1.':Math.max(...v.r)>20?'Use numbers up to 20, so that everyone can count them.':'',rnd:()=>({r:rt(seq(rnd(2,3)).map(()=>rnd(1,9))).replace(/\s/g,'')}),
  draw(v,n,X){const r=v.r,c=r.length,t=sum(r),rev=[...r].reverse(),rn=n.slice(0,c),st=S.step=clamp(S.step,0,4);
   const h=[cap(c===2?`How can we compare the ${n[0]} and the ${n[1]}?`:'How can we compare the numbers of things?','Count them. Then write a ratio.'),
    cap(`${LX(rn.map(cap1),c)} = ${BR(r)}`,`We say “${r.join(' to ')}”.`),
    cap(`${LX([...rn].reverse().map(cap1),c)} = ${BR(rev)}`,'The order of the numbers follows the order of the words.'),
    cap(`${cap1(n[0])} : Total = {{${r[0]}}} : {{${t}}}`,`${r.join(' + ')} = ${t} altogether`),
    cap(`{{${rf(r[0],t)}}} of all the things are ${n[0]}.`,`The number of ${n[0]} is {{${rf(r[0],r[1])}}} of the number of ${n[1]}.`,'A ratio can also be written as a fraction.')][st];
   const inv=st===2;return h+rows(inv?rev:r,1,inv?[...rn].reverse():rn).replace(/k([abc])"/g,(m,x)=>inv?`k${'abc'['abc'.indexOf(x)*-1+c-1]}"`:m)+(st>=3?`<div class="stackb">${r.map((x,i)=>`<span class="${K[i]}" style="flex:${x}">${x}</span>`).join('')}</div><div class="alt">${t} altogether</div>`:'')+(st===0&&X.s&&X.s.trim()?'':'')+'|'+5}},
 eq:{l:'Equivalent ratios',slug:'equivalent-ratios',sub:'Put things into equal groups',f:[['r','Ratio','r']],d:{r:'12:8'},nm:NM(['squares','circles','stars']),tip:'Up to 60 things are drawn one by one. Greater numbers are drawn as bars.',
  ok:v=>v.r.some(x=>!x||x>999)?'Use numbers from 1 to 999.':'',rnd:()=>{const c=rnd(2,3);let b;do b=seq(c).map(()=>rnd(1,7));while(gc(b)>1||new Set(b).size<2);const k=one([2,3,4,5,6]);return {r:b.map(x=>x*k).join(':')}},
  draw(v,n){const r=v.r,g=gc(r),ds=[];let m=g,k=1;for(let p=2;m>1;p++)while(m%p===0){m/=p;k*=p;ds.push(k)}
   const N=ds.length+2,st=S.step=clamp(S.step,0,N-1),i=Math.min(st,ds.length),d=i?ds[i-1]:1,fin=st===N-1,rn=n.slice(0,r.length),now=r.map(x=>x/d),sm=sum(r)<=60;
   const h=st===0?cap(`${rt(r)}`,`${LX(rn.map(cap1),r.length)}. Can we put them into equal groups?`):fin?cap(`${rt(r)} = {{${rt(simp(r))}}}`,g>1?'This is the simplest form. 1 is the only common factor left.':'It is already in its simplest form.',g>1?`Did the number of ${n[0]} or ${n[1]} change?`:'',1):cap(`Put them in groups of ${d}.`,`${now.map((x,j)=>`{{${x}}} group${x===1?'':'s'} of ${rn[j]}`).join(', ')}`);
   const big=now.every(x=>x<=24)&&sum(now)<=40,picd=sm?rows(r,d,rn,1):d>1||big?big?units(r.map((x,j)=>row(rn[j],now[j],K[j],{t:()=>d,dn:[0,now[j],x]}))):`<div class="think">Each number is still large. Find another common factor.</div>`:`<div class="stackb tall">${r.map((x,j)=>`<span class="${K[j]}" style="flex:${x}">${x} ${rn[j]}</span>`).join('')}</div>`;
   const rs=[r.map(String)],ks=[];for(let j=0;j<i;j++){rs.push(r.map(x=>`{{${x/ds[j]}}}`));ks.push('÷ '+(j?ds[j]/ds[j-1]:ds[j]))}
   return h+two(picd,lad(rs,ks,rn.map(cap1)))+'|'+N}},
 tab:{l:'Ratio table',slug:'ratio-table',sub:'Make more of the same mixture',f:[['r','1 batch','r'],['n','Number of batches','n']],d:{r:'2:3',n:'5'},nm:NM(['cups of syrup','cups of water','cups of lemon juice']),tip:'Press Next to add 1 batch.',
  ok:v=>Math.max(...v.r)>30||v.r.some(x=>!x)?'Use numbers from 1 to 30 in 1 batch.':v.n<2||v.n>8?'Use 2 to 8 batches.':'',rnd:()=>({r:seq(rnd(0,4)?2:3).map(()=>rnd(1,6)).join(':'),n:String(rnd(4,7))}),
  draw(v,n){const r=v.r,N=v.n+1,st=S.step=clamp(S.step,0,N-1),k=Math.min(st+1,v.n),fin=st===N-1,rn=n.slice(0,r.length),sm=sum(r)<=14;
   const h=fin?cap(`Every column simplifies to ${rt(simp(r))}.`,'The amounts change, but the ratio stays the same.'):cap(k===1?`1 batch has the ratio ${rt(r)}.`:`${k} batches: ${BR(r.map(x=>x*k))}`,k===1?`${LX(rn.map(cap1),r.length)}`:`Multiply each number by ${k}.`);
   const tb=`<div class="tscroll"><table class="rt"><tr><th>Batches</th>${seq(v.n).map(i=>`<td class="${i===k-1&&!fin?'cur':''}">${i+1}</td>`).join('')}</tr>${r.map((x,j)=>`<tr><th>${cap1(rn[j])}</th>${seq(v.n).map(i=>`<td class="${i<k?K[j]:''} ${i===k-1&&!fin?'cur':''}">${i<k?(i===k-1&&!fin&&k>1?T(`{{${x*(i+1)}}}`):x*(i+1)):''}</td>`).join('')}</tr>`).join('')}</table></div>`;
   return h+(sm?`<div class="bat">${seq(k).map(i=>`<div class="${i===k-1?'pop':''}">${r.map((x,j)=>cnt(x,1,K[j])).join('')}</div>`).join('')}</div>`:'')+tb+'|'+N}},
 mis:{l:'Missing numbers',slug:'missing-numbers',sub:'Do the same to every number',f:[['r','Ratio','r'],['k','Multiply or divide by','n']],d:{r:'2:4:5',k:'4'},tg:[['dir','Change',[['mul','Multiply'],['div','Divide']]],['h','Missing number',[['0','1st'],['1','2nd'],['2','3rd']]]],dt:{dir:'mul',h:'1'},tip:'To divide, the ratio must be divisible by that number.',
  ok:(v,X)=>v.r.some(x=>!x)?'Use numbers from 1.':v.k<2||v.k>20?'Multiply or divide by 2 to 20.':X.dir==='div'&&gc(v.r)%v.k?`All the numbers must be divisible by ${v.k}. Try ${v.r.map(x=>x*v.k).join(':')}.`:Math.max(...v.r)*(X.dir==='mul'?v.k:1)>9999?'Use smaller numbers.':'',
  rnd:X=>{const k=rnd(2,9),b=seq(rnd(2,3)).map(()=>rnd(1,9));X.h=String(rnd(0,b.length-1));return {r:(X.dir==='div'?b.map(x=>x*k):b).join(':'),k:String(k)}},
  draw(v,n,X){const r=v.r,m=X.dir==='mul',to=r.map(x=>m?x*v.k:x/v.k),h=Math.min(+X.h,r.length-1),o=h?0:1,st=S.step=clamp(S.step,0,3),op=m?'×':'÷';
   const h0=[cap(`${rt(r)} = ${to.map((x,i)=>i===h?Q:x).join(' : ')}`,'What was done to the first ratio?'),cap(`Look at the pair we know: ${r[o]} and ${to[o]}.`,m?`${to[o]} ÷ ${r[o]} = {{${v.k}}}, so each number was multiplied by {{${v.k}}}.`:`${r[o]} ÷ ${to[o]} = {{${v.k}}}, so each number was divided by {{${v.k}}}.`),cap(`Do the same to ${r[h]}.`,`${r[h]} ${op} ${v.k} = {{${to[h]}}}`),cap(`${rt(r)} = ${to.map((x,i)=>i===h?`{{${x}}}`:x).join(' : ')}`,'',`Check: both ratios simplify to ${rt(simp(r))}.`,1)][st];
   return h0+`<div class="big">${lad([r.map(String),to.map((x,i)=>i===h?(st>=2?`{{${x}}}`:Q):String(x))],[r.map((_,i)=>st>=2||st===1&&i===o?`${op} ${v.k}`:st===1&&i!==h?`${op} ${v.k}`:`${op} ?`)])}</div>`+'|4'}},
 join:{l:'Join two ratios',slug:'join-two-ratios',sub:'Make the shared quantity the same',f:[['p','First ratio','r'],['q','Second ratio','r']],d:{p:'2:3',q:'5:4'},tg:[['w','The two ratios are',[['ac','A:B, A:C'],['bc','A:B, B:C'],['cb','A:B, C:B']]]],dt:{w:'ac'},nm:[['x','A','Kim'],['y','B','Sara'],['z','C','Tom']],tip:'Each ratio needs 2 numbers.',
  ok:v=>v.p.length!==2||v.q.length!==2?'Use 2 numbers in each ratio.':[...v.p,...v.q].some(x=>!x||x>20)?'Use numbers from 1 to 20.':'',rnd:()=>{const f=()=>{let a,b;do{a=rnd(1,7);b=rnd(1,7)}while(a===b||gcd(a,b)>1);return `${a}:${b}`};return {p:f(),q:f()}},
  draw(v,n,X){const w=X.w,c1=w==='ac'?0:1,c2=w==='cb'?1:0,a=v.p,b=v.q,L=lcm(a[c1],b[c2]),k1=L/a[c1],k2=L/b[c2],A=a.map(x=>x*k1),Bb=b.map(x=>x*k2),sh=n[c1],o2=w==='ac'?[0,2]:w==='bc'?[1,2]:[2,1],r=[A[0],A[1],Bb[1-c2]],g=gc(r),same=a[c1]===b[c2];
   const N=g>1?5:4,st=S.step=clamp(S.step,0,N-1),nm1=[n[0],n[1]],nm2=o2.map(i=>n[i]),big=Math.max(...r)<=30;
   const l1=lad(st>=2&&k1>1?[a.map(String),A.map(x=>`{{${x}}}`)]:[a.map(String)],['× '+k1],nm1),l2=lad(st>=2&&k2>1?[b.map(String),Bb.map(x=>`{{${x}}}`)]:[b.map(String)],['× '+k2],nm2,o2);
   const h=[cap('Which name is in both ratios?',`${sh} has ${a[c1]} unit${a[c1]===1?'':'s'} in the first ratio and ${b[c2]} in the second.`),cap(same?`${sh} already has the same number of units.`:`Make ${sh} the same in both ratios.`,same?`${a[c1]} units in both`:`The lowest common multiple of ${a[c1]} and ${b[c2]} is {{${L}}}.`),cap(`Now ${sh} has {{${L}}} units in both ratios.`,'The units are the same size, so we can join the ratios.'),cap(`${n.join(' : ')} = {{${rt(r)}}}`,'',g>1?'Can it be simplified?':`${n[1]} : ${n[2]} = ${rt(simp([r[1],r[2]]))}`,1),cap(`${n.join(' : ')} = {{${rt(simp(r))}}}`,'',`Divide each number by ${g}.`,1)][st];
   return h+`<div class="pair"><div>${l1}</div><div>${l2}</div></div>`+(st>=3&&big&&!S.blanks?units((st===4?simp(r):r).map((x,i)=>row(n[i],x,K[i]))):'')+'|'+N}},
 frac:{l:'Ratio and fraction',slug:'ratio-and-fraction',sub:'Say it in two ways',f:[['f','A is this fraction of B','f']],d:{f:'3/5'},nm:[['x','A','Mina’s ribbon'],['y','B','Jay’s ribbon']],tip:'Type a fraction like 3/5. It can be greater than 1, like 5/4.',
  ok:v=>!v.f[0]||!v.f[1]?'Type a fraction like 3/5.':Math.max(...v.f)>20?'Use numbers up to 20.':'',rnd:()=>{let a,b;do{a=rnd(1,9);b=rnd(2,9)}while(a===b||gcd(a,b)>1);return {f:`${a}/${b}`}},
  draw(v,n){const [a,b]=v.f,st=S.step=clamp(S.step,0,4),t=a+b,tail=st===3;
   const h=[cap(`${n[0]} is ${fr(a,b)} of ${n[1]}.`,`Cut ${n[1]} into ${b} equal unit${b===1?'':'s'}. ${n[0]} has ${a} of the same units.`),cap(`${n[0]} : ${n[1]} = {{${a}}} : {{${b}}}`,`${a} unit${a===1?'':'s'} to ${b} unit${b===1?'':'s'}`),cap(`${n[1]} : ${n[0]} = {{${b}}} : {{${a}}}`,`So ${n[1]} is {{${rf(b,a)}}} ${b%a===0?'times':'of'} ${n[0]}.`),cap(`${n[0]} : Total = {{${a}}} : {{${t}}}`,`So ${n[0]} is {{${rf(a,t)}}} of the total.`),cap(`Which is the whole: ${n[1]} or the total?`,`${fr(a,b)} compares with ${n[1]}. ${rf(a,t)} compares with the total.`,'Always check what the fraction is a fraction of.')][st];
   return h+units([row(n[0],a,'ka',{up:st===1||st===2?[0,a,`${a} unit${a===1?'':'s'}`]:null}),row(n[1],b,'kb',{dn:st===1||st===2?[0,b,`${b} unit${b===1?'':'s'}`]:null})],{side:tail?`${t} units`:null})+'|5'}},
 area:{l:'Length and area',slug:'length-and-area',sub:'Does the area follow the same ratio?',f:[['r','Ratio of the lengths','r']],d:{r:'1:3'},tip:'Use 2 numbers up to 10.',
  ok:v=>v.r.length!==2?'Use 2 numbers.':v.r.some(x=>!x||x>10)?'Use numbers from 1 to 10.':'',rnd:()=>{let a,b;do{a=rnd(1,5);b=rnd(2,7)}while(a>=b||gcd(a,b)>1);return {r:`${a}:${b}`}},
  draw(v){const [a,b]=v.r,st=S.step=clamp(S.step,0,3),m=Math.max(a,b),sq=(x,k,l)=>`<div class="sqw"><div class="sqg ${k} ${st>=2?'gr':''}" style="--n:${x};width:calc(min(34vh,300px)*${x/m})">${st>=2?seq(x*x).map(()=>'<i></i>').join(''):''}</div><b>Square ${l}</b><span>${st>=2?`${x} × ${x} = ${T(`{{${x*x}}}`)} square units`:`${x} unit${x===1?'':'s'} long`}</span></div>`;
   const g=gcd(a,b);
   const h=[cap(`Length of A : Length of B = ${a} : ${b}`,'What is the ratio of their areas? Make a guess.'),cap(`Is the ratio of the areas also ${a} : ${b}?`,'How can we find out?'),cap('Count the square units.',`Area of A : Area of B = {{${a*a}}} : {{${b*b}}}`),cap(`Area of A : Area of B = {{${rt(simp([a*a,b*b]))}}}`,'',`Multiply each number in the length ratio by itself: ${a/g} × ${a/g} and ${b/g} × ${b/g}.`,1)][st];
   return h+`<div class="sqs">${sq(a,'ka','A')}${sq(b,'kb','B')}</div>`+'|4'}}
};
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const P1={n:pN,r:pR,f:pF},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=(t.nm||[]).map(([k,,d])=>esc((X.n[k]||'').trim()||d)),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- word problems ---------- */
const uline=(g,t)=>g===1?`1 unit = {{${t}}}`:`${um(g,0,t)} &nbsp; ${dvd(1,t,g)}`;
const um=(k,u,a)=>`${k} unit${k===1?'':'s'} = ${a}`,dvd=(k,t,n)=>`1 unit = ${t} ÷ ${n} = {{${t/n}}}`,mlt=(k,u)=>`${k} unit${k===1?'':'s'} = ${u} × ${k} = {{${u*k}}}`;
const whole=(t,k,w)=>t%k?`${t} cannot be put into ${k} equal units exactly. ${t-t%k||k} or ${t-t%k+k} would work for ${w}.`:'';
const r2=(m=8)=>{let a,b;do{a=rnd(1,m);b=rnd(1,m)}while(a===b||gcd(a,b)>1);return [a,b]};
const chk2=r=>r.length!==2?'Use 2 numbers in the ratio.':r.some(x=>!x||x>15)?'Use numbers from 1 to 15 in the ratio.':'';
const TY={
 tot:{l:'Total is known',f:[['r','Ratio','r'],['t','Total ($)','n']],d:{r:'3:5',t:'96'},nm:[['x','First name','Adi'],['y','Second name','Bella']],ok:v=>chk2(v.r)||whole(v.t,sum(v.r),'the total'),rnd:()=>{const r=r2(),u=rnd(3,25);return {r:rt(r).replace(/\s/g,''),t:String(sum(r)*u)}},
  b:(v,n)=>{const [a,b]=v.r,s=a+b,u=v.t/s;return {s:`${n.x} and ${n.y} share $${v.t} in the ratio ${a} : ${b}. How much money does ${n.y} get?`,k:[`The total is $${v.t}.`,`The ratio is ${a} : ${b}.`],f:`The amount ${n.y} gets.`,
   p:[{h:`How many equal units are there altogether?`,m:k=>units([row(n.x,a,'ka'),row(n.y,b,'kb',{dn:[0,b,k>2?q(1,'$'+u*b):Q]})],{side:'$'+v.t}),e:[`${a} + ${b} = {{${s}}} units, so ${s} units = $${v.t}`,`1 unit = $${v.t} ÷ ${s} = {{$${u}}}`,`${b} unit${b===1?'':'s'} = $${u} × ${b} = {{$${u*b}}}`],a:`${n.y} gets $${u*b}.`}],c:`$${u*a} + $${u*b} = $${v.t} &nbsp; $${u*a} : $${u*b} = ${rt(simp(v.r))}`}}},
 dif:{l:'Difference is known',f:[['r','Ratio','r'],['d','Difference','n']],d:{r:'8:5',d:'18'},nm:[['x','First things','red fish'],['y','Second things','blue fish']],ok:v=>chk2(v.r)||(v.r[0]===v.r[1]?'The two numbers in the ratio must be different.':whole(v.d,Math.abs(v.r[0]-v.r[1]),'the difference')),rnd:()=>{const r=r2(9);return {r:r.join(':'),d:String(Math.abs(r[0]-r[1])*rnd(3,20))}},
  b:(v,n)=>{const [a,b]=v.r,g=Math.abs(a-b),u=v.d/g,m=Math.min(a,b),mo=a>b;return {s:`The ratio of the number of ${n.x} to the number of ${n.y} is ${a} : ${b}. There are ${v.d} ${mo?'more':'fewer'} ${n.x} than ${n.y}. How many are there altogether?`,k:[`${cap1(n.x)} : ${n.y} = ${a} : ${b}`,`The difference is ${v.d}.`],f:'The total number.',
   p:[{h:'Which units show the difference?',m:k=>{const R=[row(cap1(n.x),a,'ka'),row(cap1(n.y),b,'kb')];(mo?R[0]:R[1])[mo?'up':'dn']=[m,g,v.d];return units(R,{side:k>2?q(1,(a+b)*u):Q})},e:[`${Math.max(a,b)} − ${m} = {{${g}}} unit${g===1?'':'s'}`,uline(g,v.d),`${a} + ${b} = ${a+b} units &nbsp; `+mlt(a+b,u)],a:`There are ${(a+b)*u} altogether.`}],c:`${a*u} and ${b*u}. The difference is ${v.d}, and ${a*u} + ${b*u} = ${(a+b)*u}.`}}},
 part:{l:'One part is known',f:[['f','A is this fraction of B','f'],['a','A has','n']],d:{f:'4/7',a:'36'},nm:[['x','A','Farah'],['y','B','Glen'],['i','Things','stamps']],ok:v=>!v.f[0]||!v.f[1]||Math.max(...v.f)>15?'Use numbers from 1 to 15 in the fraction.':whole(v.a,v.f[0],'the first amount'),rnd:()=>{const r=r2(9);return {f:r.join('/'),a:String(r[0]*rnd(3,20))}},
  b:(v,n)=>{const [a,b]=v.f,u=v.a/a;return {s:`${n.x} has ${v.a} ${n.i}. This is ${fr(a,b)} of the number of ${n.i} ${n.y} has. How many ${n.i} do they have altogether?`,k:[`${n.x} has ${v.a} ${n.i}.`,`This is ${fr(a,b)} of ${n.y}’s ${n.i}.`],f:`How many ${n.i} they have altogether.`,
   p:[{h:`${n.x} : ${n.y} = ${a} : ${b}. Which units do we know?`,m:k=>units([row(n.x,a,'ka',{up:[0,a,v.a]}),row(n.y,b,'kb')],{side:k>1?q(1,(a+b)*u):Q}),e:[uline(a,v.a),`${a} + ${b} = ${a+b} units &nbsp; `+mlt(a+b,u)],a:`They have ${(a+b)*u} ${n.i} altogether.`}],c:`${n.y} has ${b*u} ${n.i}. ${v.a} + ${b*u} = ${(a+b)*u}`}}},
 tix:{l:'Different numbers of each',f:[['r','Price ratio','r'],['p','Number of the first','n'],['c','Number of the second','n'],['t','Total cost ($)','n']],d:{r:'7:4',p:'2',c:'3',t:'78'},nm:[['x','First item','adult ticket'],['y','Second item','child ticket']],ok:v=>chk2(v.r)||(!v.p||!v.c||v.p>6||v.c>6?'Use 1 to 6 of each.':v.p*v.r[0]+v.c*v.r[1]>40?'There would be too many units to see. Use smaller numbers.':whole(v.t,v.p*v.r[0]+v.c*v.r[1],'the total cost')),rnd:()=>{const r=r2(7),p=rnd(2,3),c=rnd(2,4);return {r:r.join(':'),p:String(p),c:String(c),t:String((p*r[0]+c*r[1])*rnd(2,6))}},
  b:(v,n)=>{const [a,b]=v.r,A=a*v.p,B=b*v.c,s=A+B,u=v.t/s,al=(k,a)=>i=>k;return {s:`The ratio of the price of 1 ${n.x} to the price of 1 ${n.y} is ${a} : ${b}. The total cost of ${v.p} ${n.x}${v.p>1?'s':''} and ${v.c} ${n.y}${v.c>1?'s':''} is $${v.t}. What is the price of 1 ${n.x}?`,k:[`Price ratio = ${a} : ${b}`,`${v.p} and ${v.c} cost $${v.t} altogether.`],f:`The price of 1 ${n.x}.`,
   p:[{h:`How many units are ${v.p} ${n.x}${v.p>1?'s':''} and ${v.c} ${n.y}${v.c>1?'s':''}?`,m:k=>units([{n:`${v.p} × ${n.x}`,u:A,k:i=>Math.floor(i/a)%2?'ka2':'ka',up:[0,a,k>2?q(1,'$'+u*a):Q]},{n:`${v.c} × ${n.y}`,u:B,k:i=>Math.floor(i/b)%2?'kb2':'kb'}],{side:'$'+v.t}),e:[`${v.p} × ${a} + ${v.c} × ${b} = {{${s}}} units, so ${s} units = $${v.t}`,`1 unit = $${v.t} ÷ ${s} = {{$${u}}}`,`${a} unit${a===1?'':'s'} = $${u} × ${a} = {{$${u*a}}}`],a:`1 ${n.x} costs $${u*a}.`}],c:`1 ${n.y} costs $${u*b}. ${v.p} × $${u*a} + ${v.c} × $${u*b} = $${v.t}`}}},
 link:{l:'Join two ratios first',f:[['r','A : B','r'],['f','C is this fraction of B','f'],['t','A and C altogether','n']],d:{r:'3:4',f:'5/6',t:'57'},nm:[['x','A','mugs'],['y','B','plates'],['z','C','bowls']],ok:v=>{const e=chk2(v.r)||(!v.f[0]||!v.f[1]||Math.max(...v.f)>12?'Use numbers from 1 to 12 in the fraction.':'');if(e)return e;const L=lcm(v.r[1],v.f[1]),A=v.r[0]*L/v.r[1],C=v.f[0]*L/v.f[1];return Math.max(A,L,C)>40?'There would be too many units to see. Use smaller numbers.':whole(v.t,A+C,'A and C altogether')},rnd:()=>{const r=r2(6),f=r2(6),L=lcm(r[1],f[1]);return {r:r.join(':'),f:f.join('/'),t:String((r[0]*L/r[1]+f[0]*L/f[1])*rnd(2,8))}},
  b:(v,n)=>{const L=lcm(v.r[1],v.f[1]),A=v.r[0]*L/v.r[1],C=v.f[0]*L/v.f[1],s=A+C,u=v.t/s,R=()=>[row(cap1(n.x),A,'ka'),row(cap1(n.y),L,'kb'),row(cap1(n.z),C,'kc')];return {s:`The ratio of the number of ${n.x} to the number of ${n.y} is ${rt(v.r)}. The number of ${n.z} is ${fr(...v.f)} of the number of ${n.y}. There are ${v.t} ${n.x} and ${n.z} altogether. How many ${n.z} are there?`,k:[`${cap1(n.x)} : ${n.y} = ${rt(v.r)}`,`${cap1(n.z)} : ${n.y} = ${rt(v.f)}`,`${cap1(n.x)} and ${n.z}: ${v.t}`],f:`The number of ${n.z}.`,
   p:[{h:`Make the number of units of ${n.y} the same.`,m:k=>k<2||S.blanks?`<div class="pair"><div>${lad(k&&L/v.r[1]>1?[v.r.map(String),[A,L].map(x=>`{{${x}}}`)]:[v.r.map(String)],['× '+L/v.r[1]],[n.x,n.y])}</div><div>${lad(k&&L/v.f[1]>1?[v.f.map(String),[C,L].map(x=>`{{${x}}}`)]:[v.f.map(String)],['× '+L/v.f[1]],[n.z,n.y],[2,1])}</div></div>`:units(R()),e:[`${cap1(n.y)}: {{${L}}} units in both`,`${cap1(n.x)} : ${n.y} : ${n.z} = {{${A} : ${L} : ${C}}}`],a:`${cap1(n.x)} : ${n.y} : ${n.z} = ${A} : ${L} : ${C}`},{h:`Which units make ${v.t}?`,m:k=>{const r=R();r[0].up=[0,A,`${A} units`];r[2].dn=[0,C,k>2?q(1,C*u):Q];return units(r)},e:[`${A} + ${C} = {{${s}}}, so ${s} units = ${v.t}`,dvd(1,v.t,s),mlt(C,u)],a:`There are ${C*u} ${n.z}.`}],c:`There are ${A*u} ${n.x}. ${A*u} + ${C*u} = ${v.t}`}}},
 eqf:{l:'Equal fractions of two amounts',f:[['p','This fraction of A','f'],['q','equals this fraction of B','f'],['d','Difference','n']],d:{p:'1/3',q:'3/5',d:'24'},nm:[['x','A','Lena'],['y','B','Omar'],['i','Things','beads']],ok:v=>{for(const f of [v.p,v.q])if(!f[0]||f[0]>f[1]||f[1]>12)return 'Use fractions up to 1, with a denominator up to 12.';const L=lcm(v.p[0],v.q[0]),A=v.p[1]*L/v.p[0],B=v.q[1]*L/v.q[0];return A===B?'The two fractions must be different.':Math.max(A,B)>40?'There would be too many units to see. Use smaller numbers.':whole(v.d,Math.abs(A-B),'the difference')},rnd:()=>{const f=()=>{const d=rnd(2,8);let n;do n=rnd(1,d-1);while(gcd(n,d)>1);return [n,d]},p=f(),q=f(),L=lcm(p[0],q[0]);return {p:p.join('/'),q:q.join('/'),d:String(Math.abs(p[1]*L/p[0]-q[1]*L/q[0])*rnd(2,9))}},
  b:(v,n)=>{const L=lcm(v.p[0],v.q[0]),A=v.p[1]*L/v.p[0],B=v.q[1]*L/v.q[0],g=Math.abs(A-B),u=v.d/g,mo=A>B,m=Math.min(A,B),kk=(a,b)=>i=>i<L?a:b;return {s:`${fr(...v.p)} of ${n.x}’s ${n.i} is equal to ${fr(...v.q)} of ${n.y}’s ${n.i}. ${mo?n.x:n.y} has ${v.d} more ${n.i} than ${mo?n.y:n.x}. How many ${n.i} does ${n.y} have?`,k:[`${fr(...v.p)} of ${n.x}’s = ${fr(...v.q)} of ${n.y}’s`,`The difference is ${v.d}.`],f:`The number of ${n.i} ${n.y} has.`,
   p:[{h:'The equal parts must have the same number of units. Make the numerators the same.',m:k=>k?units([{n:n.x,u:A,k:kk('ka','off'),up:[0,L,`${L} units`]},{n:n.y,u:B,k:kk('kb','off')}]):`<div class="pair"><div class="bigf">${fr(...v.p)}<small>of ${n.x}’s</small></div><div class="bigf">${fr(...v.q)}<small>of ${n.y}’s</small></div></div>`,e:[`${fr(...v.p)} = {{${fr(L,A)}}} &nbsp; ${fr(...v.q)} = {{${fr(L,B)}}}`,`${n.x} : ${n.y} = {{${A} : ${B}}}`],a:`${n.x} : ${n.y} = ${A} : ${B}`},{h:'Which units show the difference?',m:k=>{const r=[row(n.x,A,'ka'),row(n.y,B,'kb')];(mo?r[0]:r[1])[mo?'up':'dn']=[m,g,v.d];if(mo)r[1].dn=[0,B,k>1?q(1,B*u):Q];else r[0].up=null;return units(r)},e:[uline(g,v.d),mlt(B,u)],a:`${n.y} has ${B*u} ${n.i}.`}],c:`${n.x} has ${A*u}. ${fr(...v.p)} of ${A*u} = ${A*u*v.p[0]/v.p[1]} and ${fr(...v.q)} of ${B*u} = ${B*u*v.q[0]/v.q[1]}`}}},
 chg:{l:'Before and after',f:[['r','Ratio before','r'],['s','Ratio after','r'],['x','The first person gets','n']],d:{r:'2:3',s:'5:6',x:'8'},nm:[['x','First name','Hana'],['y','Second name','Ivan'],['i','Things','stickers']],ok:v=>{const e=chk2(v.r)||chk2(v.s);if(e)return e;const L=lcm(v.r[1],v.s[1]),a=v.r[0]*L/v.r[1],c=v.s[0]*L/v.s[1];return c<=a?'The first person gets more, so the ratio after must be greater. Try 5:6 after 2:3.':Math.max(c,L)>40?'There would be too many units to see. Use smaller numbers.':whole(v.x,c-a,'the number received')},rnd:()=>{const r=r2(7),s=r2(7),L=lcm(r[1],s[1]),g=s[0]*L/s[1]-r[0]*L/r[1];return {r:r.join(':'),s:s.join(':'),x:String(Math.max(1,g)*rnd(2,9))}},
  b:(v,n)=>{const L=lcm(v.r[1],v.s[1]),a=v.r[0]*L/v.r[1],c=v.s[0]*L/v.s[1],g=c-a,u=v.x/g;return {s:`The ratio of the number of ${n.i} ${n.x} has to the number ${n.y} has is ${rt(v.r)}. After ${n.x} gets ${v.x} more ${n.i}, the ratio becomes ${rt(v.s)}. How many ${n.i} does ${n.y} have?`,k:[`Before: ${rt(v.r)}`,`${n.x} gets ${v.x} more.`,`After: ${rt(v.s)}`],f:`The number of ${n.i} ${n.y} has.`,
   p:[{h:`Who has the same number before and after? Make ${n.y}’s units the same.`,m:k=>`<div class="pair"><div>${lad(k&&L/v.r[1]>1?[v.r.map(String),[a,L].map(x=>`{{${x}}}`)]:[v.r.map(String)],['× '+L/v.r[1]],['Before: '+n.x,n.y])}</div><div>${lad(k&&L/v.s[1]>1?[v.s.map(String),[c,L].map(x=>`{{${x}}}`)]:[v.s.map(String)],['× '+L/v.s[1]],['After: '+n.x,n.y])}</div></div>`,e:[`${n.y} has {{${L}}} units before and after`],a:`Before ${a} : ${L}. After ${c} : ${L}.`},{h:`How many units are the ${v.x} ${n.i}?`,m:k=>units([row(n.x+' before',a,'ka'),{n:n.x+' after',u:c,k:i=>i<a?'ka':'kc',dn:[a,g,v.x]},row(n.y,L,'kb',{dn:[0,L,k>1?q(1,L*u):Q]})]),e:[`${c} − ${a} = {{${g}}} &nbsp; `+uline(g,v.x),mlt(L,u)],a:`${n.y} has ${L*u} ${n.i}.`}],c:`Before: ${a*u} : ${L*u} = ${rt(simp(v.r))}. After: ${c*u} : ${L*u} = ${rt(simp(v.s))}.`}}}
};
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='tot';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:Object.fromEntries(Y.nm.map(([k,,d])=>[k,d])),s:''}};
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
 if(k==='mix')k=one(['simp','miss','share','frac']);
 if(k==='simp'){const c=rnd(0,3)?2:3;let b;do b=seq(c).map(()=>rnd(1,9));while(gc(b)>1||new Set(b).size<2);const m=rnd(2,9);return [`${rt(b.map(x=>x*m))} =`,rt(b)]}
 if(k==='miss'){const [a,b]=r2(9),m=rnd(2,9),h=rnd(0,1),d=rnd(0,1),x=[a,b],y=[a*m,b*m];return [d?`${rt(x)} = ${h?`${y[0]} : ▢`:`▢ : ${y[1]}`}`:`${rt(y)} = ${h?`${a} : ▢`:`▢ : ${b}`}`,String(d?y[h]:x[h])]}
 if(k==='share'){const [a,b]=r2(7),u=rnd(2,12);return [`$${(a+b)*u} in the ratio ${a} : ${b}`,`$${a*u} and $${b*u}`]}
 const [a,b]=r2(9);return [`A : B = ${a} : ${b}. A is ▢ of B.`,rf(a,b)];
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c2',JSON.stringify(S))}catch(e){}};
function render(dir=0){
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 S.tool==='word'?rWord():S.tool==='quiz'?rQuiz():rTool();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1;if(stage.querySelector('.phase .now')?.textContent==='Devise a plan')$$('.uu').forEach((e,i)=>e.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 -4px 0 0)'}],{duration:700*f,delay:i*250*f,fill:'backwards',easing:'ease-in-out'}));
  $$('.aw').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:450*f,delay:i*60*f,fill:'backwards'}))}
 fit();panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=2;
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
  if(t==='quiz')h+=sel('qK','Questions',[['simp','Simplify'],['miss','Missing number'],['share','Share in a ratio'],['frac','Ratio as a fraction'],['mix','A mix of all four']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="13" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type a ratio like 3:5 and a fraction like 2/3.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="20" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${ty==='n'?'a whole number':ty==='r'?'a ratio like 3:5':'a fraction like 2/3'}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k])=>[k,String(raw[k]).replace(/\s/g,'')]));
 if(X.s){const mp=new Map(P.f.map(([k])=>[X.v[k],nw[k]]));X.s=X.s.replace(/\d+(?:\s*[:/]\s*\d+)*/g,z=>mp.get(z.replace(/\s/g,''))??z)}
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
 if(par.startsWith('tg_')){const X=cur(),k=par.slice(3),o=X[k];X[k]=d.v;$('#msg').textContent='';if(bad(vals(spec().f,X.v))){if(S.tool==='mis'){const v=vals(spec().f,X.v);X.v.r=v.r.map(x=>x*v.k).join(':')}if(bad(vals(spec().f,X.v)))X[k]=o}go(0);return render(0)}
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
try{const v=JSON.parse(localStorage.getItem('p6c2')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},n:{...S.t[k].n,...v.t[k].n}};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='cmp';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
