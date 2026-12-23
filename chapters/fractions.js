/* Chapter 1: Fractions. app.js runs this when the chapter opens. */
CHAPTERS[1]=site=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),seq=n=>Array.from({length:n},(_,i)=>i),one=a=>a[rnd(0,a.length-1)];
/* ---------- fractions are [numerator, denominator] ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b,red=([n,d])=>{const g=gcd(n,d)||1;return [n/g,d/g]};
const add=(a,b)=>red([a[0]*b[1]+b[0]*a[1],a[1]*b[1]]),sub=(a,b)=>red([a[0]*b[1]-b[0]*a[1],a[1]*b[1]]),mul=(a,b)=>red([a[0]*b[0],a[1]*b[1]]),inv=a=>[a[1],a[0]],div=(a,b)=>mul(a,inv(b)),val=a=>a[0]/a[1],int=a=>a[0]%a[1]===0,ONE=[1,1];
const parse=s=>{s=String(s).trim();let m=s.match(/^(?:(\d{1,3})\s+)?(\d{1,3})\s*\/\s*(\d{1,3})$/);if(m)return +m[3]?[(+m[1]||0)*m[3]+ +m[2],+m[3]]:null;m=s.match(/^\d{1,3}$/);return m?[+s,1]:null};
const txt=f=>{const w=Math.floor(f[0]/f[1]),r=f[0]%f[1];return f[1]===1||!r?String(w):(w?w+' ':'')+r+'/'+f[1]};
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const I=f=>f[1]===1?String(f[0]):fr(f[0],f[1]);                                   /* as it is, may be improper */
const H=f=>{const w=Math.floor(f[0]/f[1]),r=f[0]%f[1];return f[1]===1?String(f[0]):!w||!r?I(!r&&w?[w,1]:f):`<span class="mx">${w}${fr(r,f[1])}</span>`}; /* mixed */
const A=f=>H(red(f)),pretty=s=>esc(s).replace(/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)/g,(m,w,a,b,c,d)=>w?`<span class="mx">${w}${fr(a,b)}</span>`:fr(c,d));
const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- state ---------- */
let S={tool:'share',step:0,blanks:false,speed:'normal',
 share:{v:{p:'2/3',q:'4'},sh:'pie',s:''},whole:{v:{p:'4',q:'2/3'},sh:'bar',s:'',r:'any'},frac:{v:{p:'3/4',q:'3/8'},sh:'bar',s:'',r:'any'},
 strip:{v:{p:'2/3'},pcs:[],last:6},flip:{v:{p:'3/4',q:'3/8'},k:'ff'},word:{ty:'rest',p:{}},quiz:{k:'mix',c:4,q:[]}};
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c1')||'null');if(v)for(const k in S)if(v[k]!=null)S[k]=typeof S[k]==='object'?{...S[k],...v[k]}:v[k]}catch(e){}
const save=()=>{try{localStorage.setItem('p6c1',JSON.stringify(S))}catch(e){}};
const rv=new Set(),open=new Set();let bi=0,total=1,built='';
const T=s=>String(s).replace(/\{\{(.*?)\}\}/g,(m,v)=>{const i=bi++;return S.blanks&&!rv.has(i)?`<button class="reveal" data-rv="${i}" aria-label="Reveal">?</button>`:`<b class="res">${v}</b>`});
const Q='<span class="q">?</span>',q=(on,t)=>on&&!S.blanks?t:Q;
const top=(h,s)=>`<div class="top"><h1>${h}</h1><span>${s}</span></div>`;
const cap=(t,x,ck,fin)=>`<div class="cap ${fin?'fin':''}"><div><div class="ct">${T(t)}</div>${x?`<div class="cx">${T(x)}</div>`:''}${ck?`<div class="ck">${ck}</div>`:''}</div></div>`;
/* opens the next activity, or the next chapter */
const nxt=c=>{const x=site.next(slugOf());return x?`<a class="bigbtn ${c}" href="${x.href}">Next: ${x.label}</a>`:''};
const actions=(n,last='Start again')=>{total=n;return `<div class="actions"><button class="bigbtn" data-act="back" ${S.step===0?'disabled':''}>Back</button><div class="dots">${seq(n).map(i=>`<i class="${i<=S.step?'dt':''}"></i>`).join('')}</div>${S.step<n-1?'<button class="bigbtn primary" data-act="next">Next step</button>':last!=='Start again'||!site.next(slugOf())?`<button class="bigbtn primary" data-act="next">${last}</button>${nxt('')}`:'<button class="bigbtn" data-act="again">Start again</button>'+nxt('primary')}</div>`};
const story=(own,def)=>`<p class="story">${own.trim()?pretty(own):def}</p>`;

/* ---------- pictures: W wholes, each cut into U parts; c(i) gives [class, label, delay] ---------- */
function pic(sh,W,U,c,big=1){
 const at=(k)=>k==null?'':` pop" style="--k:${k}`;
 const w1=w=>{
  if(sh==='bar')return `<div class="bar">${seq(U).map(i=>{const [k,t='',d]=c(w*U+i);return `<i class="${k}${at(d)}">${t}</i>`}).join('')}</div>`;
  const P=a=>[50+48*Math.sin(a),50-48*Math.cos(a)].map(x=>x.toFixed(2)).join(' ');
  return `<svg class="pie" viewBox="0 0 100 100" aria-hidden="true">${seq(U).map(i=>{const [k,t='',d]=c(w*U+i),a=i/U*2*Math.PI,b=(i+1)/U*2*Math.PI,m=(a+b)/2,r=U===1?0:32;
   return `<g class="${k}${at(d)}">${U===1?'<circle cx="50" cy="50" r="48"></circle>':`<path d="M50 50L${P(a)}A48 48 0 ${U<2?1:0} 1 ${P(b)}Z"></path>`}${t!==''&&U<=24?`<text x="${50+r*Math.sin(m)}" y="${50-r*Math.cos(m)}" font-size="${U>12?6:U>8?8:10}">${t}</text>`:''}</g>`}).join('')}</svg>`};
 if(!big)return w1(0);
 const cols=sh==='bar'?(W===1?1:U<=6?Math.min(W,4):2):Math.min(W,4),z=sh==='bar'?'minmax(0,1fr)':`minmax(0,${W===1?'min(38vh,340px)':W<=4?'min(27vh,220px)':'min(19vh,170px)'})`;
 return `<div class="wh" style="grid-template-columns:repeat(${cols},${z})">${seq(W).map(w1).join('')}</div>`;
}
/* ---------- 1. fraction ÷ whole number ---------- */
function rShare(){
 const X=S.share,p=parse(X.v.p),n=+X.v.q,[a,b]=p,sq=X.sh==='sq',k=sq?n:n/gcd(a,n),U=b*k,m=a*k,s=m/n,ans=red([a,b*n]);
 const steps=[0,...(k>1?[1]:[]),2,3,4],N=steps.length,st=steps[S.step=clamp(S.step,0,N-1)],cut=st>0||k===1,u=cut?U:b,on=cut?m:a;
 const who=i=>sq?i%n:Math.floor(i/s);
 const sqr=(f,lab)=>`<div class="sq" style="grid-template-columns:repeat(${st>0?n:1},1fr);grid-template-rows:repeat(${b},1fr)">${seq(b*(st>0?n:1)).map(i=>{const o=i<(st>0?m:a);return f(i,o)}).join('')}</div>`;
 const main=sq?sqr((i,o)=>`<i class="${!o?'off':st>=2?'z'+who(i)%4:'on'}">${o&&st>=2?who(i)+1:''}</i>`):pic(X.sh,1,u,i=>i>=on?['off']:st>=2?['z'+who(i)%4,who(i)+1,who(i)]:['on',i===0&&st===0?fr(1,b).replace(/<[^>]+>/g,'')&&'':'']);
 const mini=j=>sq?`<div class="sq" style="grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${b},1fr)">${seq(b*n).map(i=>`<i class="${i<m&&i%n===j?'z'+j%4:'off'}"></i>`).join('')}</div>`:pic(X.sh,1,U,i=>[i<m&&who(i)===j?'z'+j%4:'off'],0);
 const kids=st>=2?`<div class="kids">${seq(n).map(j=>`<div class="kid pop" style="--k:${j}">${mini(j)}<span>Child ${j+1}</span></div>`).join('')}</div>`:'';
 const each=`${pl(s,'part')} out of ${U}`,E=`${I(p)} ÷ ${n}`;
 const c=st===0?cap(`${E} = ?`,`Share ${I(p)} equally ${n===2?'between':'among'} ${n} children.`):st===1?cap(`Cut each part into ${k} equal parts.`,`The whole now has ${U} equal parts. ${m} of them are shaded.`):st===2?cap(`Share the ${m} parts equally ${n===2?'between':'among'} ${n}.`,`Each child gets ${each}: ${T(`{{${I([s,U])}${red([s,U])[1]!==U?` = ${I(ans)}`:''}}}`)}`):st===3?cap(`Dividing by ${n} is the same as multiplying by ${fr(1,n)}.`,`Each child gets ${fr(1,n)} of ${I(p)}.`):cap(`${E} = {{${I(ans)}}}`,'',`Check: ${I(ans)} × ${n} = ${A(p)}`,1);
 const th=X.sh==='pie'?'pizza':X.sh==='bar'?'chocolate bar':'cake';
 stage.innerHTML=top('Share a fraction','Divide a fraction by a whole number')+`<div class="fitw">${story(X.s,`There is ${int(p)?'1':I(p)+' of a'} ${th}. It is shared equally ${n===2?'between':'among'} ${n} children. What fraction of the ${th} does each child get?`)}${c}${main}${kids}${st===3?`<div class="eqs"><div>${T(`${E} = ${I(p)} × {{${fr(1,n)}}} = {{${I(ans)}}}`)}</div></div>`:''}</div>`+actions(N);
}
/* ---------- 2 and 3. how many groups fit? ---------- */
function rGroup(t){
 const X=S[t],p=parse(X.v.p),d=parse(X.v.q),D=p[1],L=lcm(D,d[1]),W=Math.max(1,Math.ceil(val(p)-1e-9)),m=p[0]*L/D,g=d[0]*L/d[1],full=Math.floor(m/g),left=m%g,ans=div(p,d),wh=t==='whole';
 const steps=[0,...(L!==D?[1]:[]),2,3,4],N=steps.length,st=steps[S.step=clamp(S.step,0,N-1)],U=st===0?D:L,on=st===0?p[0]:m,E=`${H(p)} ÷ ${H(d)}`;
 const main=pic(X.sh,W,U,i=>{if(i>=on)return ['off'];if(st<2)return ['on'];const k=Math.floor(i/g);return k<full?['z'+k%4,k+1,st===2?k:null]:['lo','',st===2?k:null]});
 const eachW=L===D?'':`Cut ${W>1?'each':'the'} whole into ${L} equal parts.`,it=wh?(X.sh==='bar'?'chocolate bar':'pizza'):X.sh==='bar'?'ribbon':'pancake';
 const def=!wh&&X.sh==='bar'?`A ribbon is ${H(p)} m long. It is cut into pieces. Each piece is ${H(d)} m long. How many pieces are there?`:`There ${val(p)<=1?'is':'are'} ${H(p)}${val(p)<1?' of a':''} ${it}${val(p)>1?'s':''}. One serving is ${H(d)}${val(d)<1?` of a ${it}`:` ${it}s`}. How many servings are there?`;
 const lt=left?(full?`${pl(left,'part')} left. A full group needs ${g}, so that is {{${I(red([left,g]))}}} of a group.`:`There ${left===1?'is':'are'} only ${pl(left,'part')}. A full group needs ${g}, so that is {{${I(red([left,g]))}}} of a group.`):'';
 const c=st===0?cap(`${E} = ?`,`How many groups of ${H(d)} are there in ${H(p)}?`):st===1?cap(eachW,`${H(d)} is ${pl(g,'part')}. ${H(p)} is ${pl(m,'part')}.`):st===2?cap(full?`Make groups of ${pl(g,'part')}. There ${full===1?'is':'are'} {{${full}}} full group${full===1?'':'s'}.`:`Make groups of ${pl(g,'part')}.`,lt||'No parts are left.'):st===3?cap(`Dividing by ${H(d)} is the same as multiplying by ${I(inv(d))}.`,d[0]===1?`There are ${pl(d[1],'group')} of ${H(d)} in 1 whole.`:`There are ${A(inv(d))} groups of ${H(d)} in 1 whole.`):cap(`${E} = {{${H(ans)}}}`,'',`Check: ${H(ans)} × ${H(d)} = ${A(p)}`,1);
 stage.innerHTML=top(wh?'Groups in whole numbers':'Groups in a fraction',wh?'Divide a whole number by a fraction':'Divide a fraction by a fraction')+`<div class="fitw">${story(X.s,def)}${c}${main}${st===3?`<div class="eqs"><div>${T(`${E} = ${I(p)} × {{${I(inv(d))}}} = {{${H(ans)}}}`)}</div></div>`:''}</div>`+actions(N);
}
/* ---------- 4. fraction strips: drag or tap ---------- */
const DN=[2,3,4,5,6,8,9,10,12],sum=a=>a.reduce((t,d)=>add(t,[1,d]),[0,1]);
function rStrip(){
 const X=S.strip,p=parse(X.v.p),P=X.pcs,t=sum(P),same=P.length&&P.every(d=>d===P[0]),df=val(t)-val(p),eq=sub(t,p)[0]===0;
 const msg=!P.length?cap(`Build ${I(p)} with equal pieces.`,'Drag a piece into the tray, or tap it. Tap a piece in the tray to take it out.')
  :eq?cap(same?`${pl(P.length,'piece')} of ${fr(1,P[0])} fit${P.length===1?'s':''} exactly.`:`These pieces make ${I(p)} exactly.`,same?`${I(p)} ÷ ${fr(1,P[0])} = {{${P.length}}}`:'Now try it with pieces of one size.')
  :cap(df<0?`Not yet. The pieces are shorter than ${I(p)}.`:`Too long. The pieces are longer than ${I(p)}.`,same?`${P.length} × ${fr(1,P[0])} = ${A(t)}`:`The pieces make ${A(t)}.`,df>0&&same?`${fr(1,P[0])} pieces ${DN.includes(P[0])&&p[0]*P[0]%p[1]===0?'fit, but there are too many now.':`do not fit ${I(p)} exactly. Try another size.`}`:'');
 stage.innerHTML=top('Fraction strips','Which pieces fit?')+`<div class="fitw">${msg}<div class="tray"><div class="st"><div class="pc d1" style="width:100%">1 whole</div></div><div class="st"><div class="pc on" style="width:${val(p)*100}%">${I(p)}</div></div>
 <div class="st box" id="tray" aria-label="Tray">${P.map((d,i)=>`<button class="pc d${d}" data-out="${i}" style="width:${100/d}%" aria-label="Take out 1/${d}">${fr(1,d)}</button>`).join('')||'<span class="hintx">Put pieces here</span>'}</div></div>
 <div class="pal">${DN.map(d=>`<button class="pc d${d}" data-add="${d}" aria-label="Add 1/${d}">${fr(1,d)}</button>`).join('')}</div></div><div class="actions"><button class="bigbtn" data-act="back" ${P.length?'':'disabled'}>Take one out</button><button class="bigbtn" id="clr" ${P.length?'':'disabled'}>Clear</button><button class="bigbtn primary" data-act="next">Add another ${txt([1,X.last])}</button>${nxt('')}</div>`;
}
function addPc(d){const X=S.strip;X.last=d;const P=[...X.pcs,d];if(val(sum(P))<=1+1e-9)X.pcs=P;rv.clear();render(0)}
/* ---------- 5. flip the divisor ---------- */
function rFlip(){
 const X=S.flip,p=parse(X.v.p),d=parse(X.v.q),mixd=(p[1]>1&&p[0]>p[1])||(d[1]>1&&d[0]>d[1]),r=inv(d),g1=gcd(p[0],r[1]),g2=gcd(r[0],p[1]);let a=[p[0]/g1,p[1]/g2],b=[r[0]/g2,r[1]/g1];
 const g3=gcd(a[0],a[1]),g4=gcd(b[0],b[1]);a=[a[0]/g3,a[1]/g3];b=[b[0]/g4,b[1]/g4];const can=g1*g2*g3*g4>1,ans=div(p,d),im=ans[1]>1&&ans[0]>ans[1];
 const steps=['q',...(mixd?['i']:[]),'f',...(can?['c']:[]),'m','z'],N=steps.length,st=steps[S.step=clamp(S.step,0,N-1)];
 const card=(h,c,l)=>`<div><div class="cd ${c}">${h}</div><div class="lab">${l}</div></div>`,x=(o,n)=>o===n?o:`<s>${o}</s><small>${n}</small>`,cf=(o,n)=>o[1]===1&&n[1]===1&&o[0]===n[0]?String(o[0]):fr(x(o[0],n[0]),x(o[1],n[1]));
 let h;
 if(st==='q')h=card(H(p),'','Dividend')+card(`÷ ${H(d)}`,'a','Divisor');
 else if(st==='i')h=card(I(p),'','Dividend')+card(`÷ ${I(d)}`,'a','Divisor');
 else if(st==='f')h=card(I(p),'','Stays the same')+card(`× ${I(r)}`,'b','Turned over');
 else if(st==='c')h=card(cf(p,a),'','')+card(`× ${cf(r,b)}`,'b','');
 else{const mm=[a[0]*b[0],a[1]*b[1]];h=card(I(a),'','')+card(`× ${I(b)}`,'b','')+`<span>=</span>`+card(T(`{{${I(mm)}}}`),'','')+(st==='z'&&im?`<span>=</span>`+card(T(`{{${H(ans)}}}`),'',''):'')}
 const C={q:[`${H(p)} ÷ ${H(d)} = ?`,'Which number is the divisor?'],i:['Change mixed numbers to improper fractions.',[p,d].filter(f=>f[1]>1&&f[0]>f[1]).map(f=>`${H(f)} = ${I(f)}`).join(' &nbsp; ')],f:['Keep the first number. Turn the divisor over.','÷ becomes ×.'],c:['Simplify before you multiply.','Divide a numerator and a denominator by the same number.'],m:['Multiply the numerators. Multiply the denominators.',`${a[0]} × ${b[0]} = ${a[0]*b[0]} &nbsp; ${a[1]} × ${b[1]} = ${a[1]*b[1]}`]}[st];
 stage.innerHTML=top('Turn the divisor over','Change ÷ into ×')+`<div class="fitw">${st==='z'?cap(`${H(p)} ÷ ${H(d)} = {{${H(ans)}}}`,'',`Check: ${H(ans)} × ${H(d)} = ${A(p)}`,1):cap(...C)}<div class="xp" id="xp">${h}</div>${st==='f'?`<div class="think">Why does this work? See it with parts in “${p[1]===1?'Groups in whole numbers':d[1]===1?'Share a fraction':'Groups in a fraction'}”.</div>`:''}</div>`+actions(N);
}
/* ---------- 6. word problems ---------- */
const bup=(l,w,t)=>`<div class="brace up" style="left:${l}%;width:${w}%"><span class="n">${t}</span></div>`,bdn=(l,w,t)=>bup(l,w,t).replace('brace up','brace dn');
/* parts: [size, colour, label, pieces, what a piece shows]; up and down name the braces over each part */
function mod(ps,up=[],dn=[],whole=''){
 const tot=ps.reduce((s,x)=>s+val(x[0]),0);let l=0;const pos=ps.map(x=>{const w=val(x[0])/tot*100,o=[l,w];l+=w;return o});
 return `<div class="mdl"><div class="br">${up.map((t,i)=>t?bup(...pos[i],t):'').join('')}</div><div class="bt">${ps.map((x,i)=>`<div class="u ${x[1]}" style="left:${pos[i][0]}%;width:${pos[i][1]}%">${x[3]?seq(x[3]).map(j=>`<i>${x[4]?x[4](j):''}</i>`).join(''):`<i>${x[2]||''}</i>`}</div>`).join('')}</div><div class="br">${whole?bdn(0,100,whole):dn.map((t,i)=>t?bdn(...pos[i],t):'').join('')}</div></div>`;
}
const num=j=>j+1,dv=(a,b)=>`${H(a)} ÷ ${H(b)} = ${I(a)} × ${I(inv(b))} = {{${A(div(a,b))}}}`,mi=(a,b)=>`${H(a)} − ${H(b)} = {{${A(sub(a,b))}}}`,pls=(a,b)=>`${H(a)} + ${H(b)} = {{${A(add(a,b))}}}`,tm=(a,b)=>`${H(a)} × ${H(b)} = {{${A(mul(a,b))}}}`;
const cnt=(x,w)=>int(x)&&x[0]>0&&val(x)<=30?'':`This makes ${txt(red(x))} ${w}. Choose numbers that give a whole number up to 30.`;
const F=(f,l,k='f')=>[f,l,k],unit=()=>[1,rnd(2,12)],prop=(m=8)=>{const d=rnd(2,m);return red([rnd(1,d-1),d])};
const TY={
 rest:{l:'Use some, share the rest',f:[F('a','Eaten'),F('n','Number of friends','n')],d:{a:'1/4',n:'6'},nm:[['x','Name','Nia'],['t','Thing','cake']],
  ok:v=>val(v.a)>=1&&'The fraction eaten must be less than 1.',rnd:()=>({a:prop(),n:[rnd(2,8),1]}),
  b:(v,n)=>{const r=sub(ONE,v.a),e=div(r,v.n),N=v.n[0];return {s:`${n.x} ate ${H(v.a)} of a ${n.t}. ${N} friends shared the rest of the ${n.t} equally. What fraction of the ${n.t} did each friend get?`,k:[`${n.x} ate ${H(v.a)}.`,`${N} friends shared the rest equally.`],f:`The fraction of the whole ${n.t} that each friend got.`,
   p:[{h:'What fraction was left?',m:k=>mod([[v.a,'k3',n.x],[r,'k5','friends']],[H(v.a),q(k,A(r))],[],`1 ${n.t}`),e:[mi(ONE,v.a)],a:`${A(r)} of the ${n.t} was left.`},{h:`Cut the rest into ${N} equal parts.`,m:k=>mod([[v.a,'k3',n.x],[r,'k5','',N,j=>j?'':q(k,A(e))]],[H(v.a),A(r)],[],`1 ${n.t}`),e:[dv(r,v.n)],a:`Each friend got ${A(e)} of the ${n.t}.`}],c:`${A(e)} × ${N} = ${A(r)} &nbsp; ${A(r)} + ${H(v.a)} = 1`}}},
 rem:{l:'Fraction of the remainder',f:[F('a','First item'),F('b','Of the remainder'),F('n','How many of the second item','n')],d:{a:'1/4',b:'2/3',n:'4'},nm:[['x','Name','Dev'],['y','First item','a bag'],['z','Second item','books']],
  ok:v=>(val(v.a)>=1||val(v.b)>=1)&&'Both fractions must be less than 1.',rnd:()=>({a:prop(6),b:prop(5),n:[rnd(2,8),1]}),
  b:(v,n)=>{const r=sub(ONE,v.a),s=mul(v.b,r),l=sub(r,s),e=div(s,v.n),N=v.n[0];return {s:`${n.x} spent ${H(v.a)} of some money on ${n.y} and ${H(v.b)} of the remainder on ${N} ${n.z}. The ${n.z} cost the same each. What fraction of the money did ${n.x} spend on each of the ${n.z}?`,k:[`${H(v.a)} of the money on ${n.y}.`,`${H(v.b)} of the remainder on ${N} ${n.z}.`],f:`The fraction of all the money spent on 1 of the ${n.z}.`,
   p:[{h:'What fraction was the remainder?',m:k=>mod([[v.a,'k3',n.y],[r,'k5','remainder']],[H(v.a),q(k,A(r))],[],'all the money'),e:[mi(ONE,v.a)],a:`The remainder was ${A(r)} of the money.`},{h:`What fraction was spent on the ${n.z}?`,m:k=>mod([[v.a,'k3',n.y],[s,'k1',n.z],[l,'k5','left']],['',q(k,A(s)),''],[],'all the money'),e:[`${H(v.b)} of ${A(r)} = `+tm(v.b,r)],a:`${n.x} spent ${A(s)} of the money on the ${n.z}.`},{h:`Divide this equally by ${N}.`,m:k=>mod([[v.a,'k3',n.y],[s,'k1','',N,j=>j?'':q(k,A(e))],[l,'k5','left']],['',A(s),''],[],'all the money'),e:[dv(s,v.n)],a:`${n.x} spent ${A(e)} of the money on each.`}],c:`${A(e)} × ${N} = ${A(s)}`}}},
 each:{l:'How many people share?',f:[F('a','Spent'),F('b','Saved'),F('c','Each child gets')],d:{a:'1/3',b:'1/6',c:'1/8'},nm:[['x','Name','Mrs Lim']],
  ok:v=>val(add(v.a,v.b))>=1?'The first two fractions must add up to less than 1.':cnt(div(sub(ONE,add(v.a,v.b)),v.c),'children'),rnd:()=>({a:unit(),b:unit(),c:unit()}),
  b:(v,n)=>{const u=add(v.a,v.b),r=sub(ONE,u),N=div(r,v.c)[0];return {s:`${n.x} spends ${H(v.a)} of a salary and saves ${H(v.b)} of it. The rest is divided equally among the children in the family. Each child gets ${H(v.c)} of the salary. How many children are there?`,k:[`Spends ${H(v.a)} and saves ${H(v.b)}.`,`Each child gets ${H(v.c)} of the salary.`],f:'The number of children.',
   p:[{h:'What fraction is spent and saved?',m:k=>mod([[v.a,'k3','spent'],[v.b,'k4','saved'],[r,'k5','rest']],[H(v.a),H(v.b),''],[],'salary'),e:[pls(v.a,v.b)],a:`${A(u)} is spent and saved.`},{h:'What fraction is left?',m:k=>mod([[u,'k3','spent and saved'],[r,'k5','rest']],[A(u),q(k,A(r))],[],'salary'),e:[mi(ONE,u)],a:`${A(r)} of the salary is left.`},{h:`How many groups of ${H(v.c)} are there in ${A(r)}?`,m:k=>mod([[u,'k3','spent and saved'],[r,'k5','children',k&&!S.blanks?N:0,num]],['',A(r)],['',k&&!S.blanks?`${N} × ${H(v.c)}`:Q]),e:[dv(r,v.c)],a:`There ${N===1?'is':'are'} ${pl(N,'child').replace(/childs/,'children')}.`}],c:`${N} × ${H(v.c)} = ${A(r)} &nbsp; ${A(r)} + ${A(u)} = 1`}}},
 box:{l:'Two kinds, two box sizes',f:[F('a','First kind'),F('b','One box of the first'),F('c','One box of the second')],d:{a:'3/5',b:'1/10',c:'1/5'},nm:[['t','Things','beads'],['x','First kind','red'],['y','Second kind','blue']],
  ok:v=>val(v.a)>=1?'The first fraction must be less than 1.':cnt(div(v.a,v.b),'boxes for the first kind')||cnt(div(sub(ONE,v.a),v.c),'boxes for the second kind'),rnd:()=>({a:prop(6),b:unit(),c:unit()}),
  b:(v,n)=>{const r=sub(ONE,v.a),M=div(v.a,v.b)[0],K=div(r,v.c)[0];return {s:`${H(v.a)} of the ${n.t} in a jar are ${n.x}. The rest are ${n.y}. Each box of ${n.x} ${n.t} holds ${H(v.b)} of all the ${n.t}. Each box of ${n.y} ${n.t} holds ${H(v.c)} of all the ${n.t}. How many boxes are needed altogether?`,k:[`${H(v.a)} are ${n.x}. The rest are ${n.y}.`,`One ${n.x} box holds ${H(v.b)}. One ${n.y} box holds ${H(v.c)}.`],f:'The total number of boxes.',
   p:[{h:`How many boxes for the ${n.x} ${n.t}?`,m:k=>mod([[v.a,'k2',n.x,k&&!S.blanks?M:0,num],[r,'k1',n.y]],[H(v.a),''],[],`all the ${n.t}`),e:[dv(v.a,v.b)],a:`${pl(M,'box').replace('boxs','boxes')} for the ${n.x} ${n.t}.`},{h:`What fraction are ${n.y}?`,m:k=>mod([[v.a,'k2',n.x],[r,'k1',n.y]],[H(v.a),q(k,A(r))],[],`all the ${n.t}`),e:[mi(ONE,v.a)],a:`${A(r)} of the ${n.t} are ${n.y}.`},{h:`How many boxes for the ${n.y} ${n.t}? How many altogether?`,m:k=>mod([[v.a,'k2','',M,num],[r,'k1',n.y,k&&!S.blanks?K:0,num]],[H(v.a),A(r)],[],`all the ${n.t}`),e:[dv(r,v.c),`${M} + ${K} = {{${M+K}}}`],a:`${M+K} boxes are needed altogether.`}],c:`${M} × ${H(v.b)} = ${H(v.a)} &nbsp; ${K} × ${H(v.c)} = ${A(r)}`}}},
 rope:{l:'Use some length, cut the rest',f:[F('t','Rope (m)','n'),F('n','Number of parcels','n'),F('a','For each parcel (m)'),F('c','For each mat (m)')],d:{t:'12',n:'6',a:'1/2',c:'1 1/2'},nm:[['x','First name','Siva'],['y','Second name','Hui Min']],
  ok:v=>val(mul(v.n,v.a))>=val(v.t)?'The parcels use up all the rope. Use a longer rope.':cnt(div(sub(v.t,mul(v.n,v.a)),v.c),'mats'),rnd:()=>({t:[rnd(6,24),1],n:[rnd(2,8),1],a:prop(6),c:add([rnd(0,2),1],prop(5))}),
  b:(v,n)=>{const u=mul(v.n,v.a),r=sub(v.t,u),N=div(r,v.c)[0];return {s:`A rope was ${H(v.t)} m long. ${n.x} used ${H(v.a)} m of it for each of ${v.n[0]} parcels. ${n.y} used all the remaining rope to make mats. Each mat used ${H(v.c)} m. How many mats did ${n.y} make?`,k:[`${H(v.t)} m of rope. ${v.n[0]} parcels, ${H(v.a)} m each.`,`Each mat used ${H(v.c)} m.`],f:'The number of mats.',
   p:[{h:'How much rope did the parcels use?',m:k=>mod([[u,'k3','parcels',v.n[0]],[r,'k5','mats']],[q(k,A(u)+' m'),''],[],`${H(v.t)} m`),e:[tm(v.n,v.a)],a:`The parcels used ${A(u)} m.`},{h:'How much rope was left?',m:k=>mod([[u,'k3','parcels'],[r,'k5','mats']],[A(u)+' m',q(k,A(r)+' m')],[],`${H(v.t)} m`),e:[mi(v.t,u)],a:`${A(r)} m of rope was left.`},{h:`How many groups of ${H(v.c)} m are there in ${A(r)} m?`,m:k=>mod([[u,'k3','parcels'],[r,'k5','mats',k&&!S.blanks?N:0,num]],['',A(r)+' m'],[],`${H(v.t)} m`),e:[dv(r,v.c)],a:`${n.y} made ${pl(N,'mat')}.`}],c:`${N} × ${H(v.c)} = ${A(r)} &nbsp; ${A(r)} + ${A(u)} = ${H(v.t)}`}}},
 pour:{l:'Mix, then pour equally',f:[F('a','First amount (ℓ)'),F('b','Second amount (ℓ)'),F('c','Each cup (ℓ)')],d:{a:'1 1/2',b:'2 1/4',c:'3/8'},nm:[['x','Name','Mira'],['y','First drink','lime juice'],['z','Second drink','water']],
  ok:v=>cnt(div(add(v.a,v.b),v.c),'cups'),rnd:()=>({a:add([rnd(0,2),1],prop(5)),b:add([rnd(0,3),1],prop(5)),c:prop(8)}),
  b:(v,n)=>{const t=add(v.a,v.b),N=div(t,v.c)[0];return {s:`${n.x} mixed ${H(v.a)} ℓ of ${n.y} with ${H(v.b)} ℓ of ${n.z}. All of it was poured into cups. Each cup held ${H(v.c)} ℓ. How many cups were used?`,k:[`${H(v.a)} ℓ and ${H(v.b)} ℓ were mixed.`,`Each cup held ${H(v.c)} ℓ.`],f:'The number of cups.',
   p:[{h:'How much was there altogether?',m:k=>mod([[v.a,'k5',n.y],[v.b,'k1',n.z]],[H(v.a)+' ℓ',H(v.b)+' ℓ'],[],q(k,A(t)+' ℓ')),e:[pls(v.a,v.b)],a:`There was ${A(t)} ℓ altogether.`},{h:`How many groups of ${H(v.c)} ℓ are there in ${A(t)} ℓ?`,m:k=>mod([[t,'k1','',k&&!S.blanks?N:1,k&&!S.blanks?num:()=>Q]],[A(t)+' ℓ'],[],k&&!S.blanks?`${N} cups of ${H(v.c)} ℓ`:'?'),e:[dv(t,v.c)],a:`${n.x} used ${pl(N,'cup')}.`}],c:`${N} × ${H(v.c)} = ${A(t)}`}}}
};
const wp=()=>{const W=S.word,Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:Object.fromEntries(Y.nm.map(([k,,d])=>[k,d])),s:''}};
function rWord(){
 const W=S.word;if(!TY[W.ty])W.ty='rest';const Y=TY[W.ty],P=wp(),v=Object.fromEntries(Y.f.map(([k])=>[k,parse(P.v[k])])),n=Object.fromEntries(Y.nm.map(([k,,d])=>[k,esc((P.n[k]||'').trim()||d)])),X=Y.b(v,n);
 const st=[{ph:0}];X.p.forEach((p,i)=>{st.push({ph:1,i,k:0});p.e.forEach((_,k)=>st.push({ph:2,i,k:k+1}))});const li=X.p.length-1;st.push({ph:3,i:li,k:X.p[li].e.length});
 const s=st[S.step=clamp(S.step,0,st.length-1)],p=X.p[s.i];let h=story(P.s,X.s);
 if(!p)h+=P.s.trim()?'<div class="think">What do we know? What do we need to find?</div>':`<div class="kn"><div><b class="h">What do we know?</b>${X.k.map(x=>`<span class="li">${x}</span>`).join('')}</div><div><b class="h">What do we need to find?</b>${X.f}</div></div>`;
 else{
  if(s.i&&!S.blanks)h+=`<div class="dn2">${X.p.slice(0,s.i).map(z=>`<span class="z">${z.a}</span>`).join('')}</div>`;
  if(s.ph===1)h+=`<div class="hint">${p.h}</div>`;
  h+=p.m(s.k);
  if(s.k)h+=`<div class="wl">${p.e.slice(0,s.k).map(e=>`<div class="e">${T(e)}</div>`).join('')}${s.k===p.e.length&&!S.blanks?`<div class="a">${p.a}</div>`:''}</div>`;
  if(s.ph===3)h+=`<div class="chkb"><b>Check:</b> ${X.c}</div>`;
 }
 stage.innerHTML=top('Word problems',Y.l)+`<div class="fitw"><div class="phase">${['Understand the problem','Devise a plan','Carry out the plan','Look back'].map((x,i)=>`<span class="${i===s.ph?'now':''}">${x}</span>`).join('')}</div>${h}</div>`+actions(st.length);
}
/* ---------- 7. quick questions ---------- */
function mk(k){if(k==='mix')k=one(['fw','wf','ff']);return k==='fw'?[prop(9),[rnd(2,9),1]]:k==='wf'?[[rnd(1,12),1],prop(8)]:[prop(9),prop(9)]}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k),k=x.join();if(!s.has(k)){s.add(k);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}">${I(a)} ÷ ${I(b)} = ${S.step||open.has(i)?`<span class="res">${A(div(a,b))}</span>`:Q}</button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers')}

/* ---------- draw ---------- */
const R={share:rShare,whole:()=>rGroup('whole'),frac:()=>rGroup('frac'),strip:rStrip,flip:rFlip,word:rWord,quiz:rQuiz};
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
function render(dir=0){
 bi=0;document.body.classList.toggle('noanim',S.speed==='off'||dir!==1);document.documentElement.style.setProperty('--sp',S.speed==='slow'?2:1);
 R[S.tool]();
 if(dir===1&&!still()){const f=S.speed==='slow'?2:1,b=$('#xp .cd.b');
  if(b&&b.nextElementSibling?.textContent==='Turned over')b.animate([{transform:'perspective(700px) rotateX(180deg)'},{transform:'none'}],{duration:900*f,easing:'ease-in-out'});
  if(stage.querySelector('.phase .now')?.textContent==='Devise a plan')$$('.mdl>div').forEach((e,i)=>e.animate([{clipPath:'inset(-60px 100% -60px 0)'},{clipPath:'inset(-60px -4px -60px 0)'}],{duration:700*f,delay:i*220*f,fill:'backwards',easing:'ease-in-out'}))}
 fit();panel();save();
}
const go=k=>{rv.clear();open.clear();S.step=k};
function next(){if(S.tool==='strip')return addPc(S.strip.last);if(S.step>=total-1){const x=S.tool!=='quiz'&&site.next(slugOf());if(x)return void(location.hash=x.href);if(S.tool==='quiz')newQ();go(0);render(0)}else{go(S.step+1);render(1)}}
function back(){if(S.tool==='strip'){S.strip.pcs=S.strip.pcs.slice(0,-1);return render(0)}if(S.step>0){go(S.step-1);render(-1)}}

/* ---------- settings ---------- */
/* chapter menu: the list of chapters is in app.js */
const CHAPS=site.chapters,HERE=1;
const SLUG={'share-a-fraction':'share','groups-in-whole-numbers':'whole','groups-in-a-fraction':'frac','fraction-strips':'strip','turn-the-divisor-over':'flip','word-problems':'word','quick-questions':'quiz'};
const NAME={share:'Share a fraction',whole:'Groups in whole numbers',frac:'Groups in a fraction',strip:'Fraction strips',flip:'Turn the divisor over',word:'Word problems',quiz:'Quick questions'};
const slugOf=()=>Object.keys(SLUG).find(k=>SLUG[k]===S.tool);
let chapSel=HERE;
$('#chap').innerHTML=CHAPS.map(c=>`<option value="${c.n}">${c.n}: ${c.t}</option>`).join('');
function fillTools(){$('#tool').innerHTML=CHAPS.find(c=>c.n===chapSel).tools.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}
function syncMenu(){$('#chap').value=HERE;$('#tool').value=slugOf()}
fillTools();
$('#chap').addEventListener('change',e=>site.open(+e.target.value));
$('#tool').addEventListener('change',e=>{pick(e.target.value);site.setTool(e.target.value)});
const FIELDS={share:[F('p','Fraction'),F('q','Share among')],whole:[F('p','Whole number'),F('q','Size of a group')],frac:[F('p','Fraction'),F('q','Size of a group')],strip:[F('p','Fraction to build')],flip:[F('p','Dividend'),F('q','Divisor')]};
const SH={share:[['pie','Circle'],['bar','Bar'],['sq','Square']],whole:[['bar','Bar'],['pie','Circle']],frac:[['bar','Bar'],['pie','Circle']]};
const seg=(id,l,o)=>`<div class="f"><span>${l}</span><div class="seg2" id="${id}">${o.map(([v,t])=>`<button data-v="${v}">${t}</button>`).join('')}</div></div>`,sel=(id,l,o)=>`<label class="f"><span>${l}</span><select id="${id}">${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const cur=()=>S.tool==='word'?wp():S[S.tool],flds=()=>S.tool==='word'?TY[S.word.ty].f:FIELDS[S.tool]||[];
const setv=(e,v)=>{if(e&&document.activeElement!==e)e.value=v};
function panel(){
 const t=S.tool,id=t+(t==='word'?S.word.ty:''),X=cur();syncMenu();$('#oBlank').checked=S.blanks;
 if(built!==id){built=id;let h='';
  if(t==='word')h+=sel('wT','Problem type',Object.entries(TY).map(([k,y])=>[k,y.l]));
  if(SH[t])h+=seg('sh','Picture',SH[t]);
  if(t==='quiz')h+=sel('qK','Questions',[['fw','Fraction ÷ whole number'],['wf','Whole number ÷ fraction'],['ff','Fraction ÷ fraction'],['mix','A mix of all three']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{h+=`<div class="grid2">${flds().map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="9" autocomplete="off"></label>`).join('')}</div><p class="tip">Type a fraction like 3/4, a mixed number like 1 3/5, or a whole number.</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p>`;
   if(t==='whole'||t==='frac')h+=sel('rk','Random answers',[['any','Any answer'],['int','Whole-number answers'],['non','Answers that are not whole']]);
   if(t==='flip')h+=sel('fk','Random questions',[['fw','Fraction ÷ whole number'],['wf','Whole number ÷ fraction'],['ff','Fraction ÷ fraction'],['mm','With a mixed number']]);
   h+='<button class="btn acc wide" id="rand">Random numbers</button>';
   if(t==='word')h+=`<div class="grid2">${TY[S.word.ty].nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="14" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 flds().forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});
 if(t==='word'){$('#wT').value=S.word.ty;TY[S.word.ty].nm.forEach(([k])=>setv($('#n_'+k),X.n[k]))}
 setv($('#own'),X.s);if($('#rk'))$('#rk').value=X.r;if($('#fk'))$('#fk').value=X.k;if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('sh',X.sh);on('qC',X.c);
}
/* returns a message when the numbers cannot be used */
function bad(v){
 const t=S.tool;for(const [k,l,ty] of flds()){const f=v[k];if(!f||!f[0])return `${l}: type a number like 3/4, 1 3/5 or 6.`;if(f[1]>30)return `${l}: use a denominator up to 30.`;if(val(f)>99)return `${l}: use a number up to 99.`;if(ty==='n'&&(f[1]!==1||k==='n'&&(f[0]<2||f[0]>12)))return `${l}: use a whole number${k==='n'?' from 2 to 12':''}.`}
 if(t==='word')return TY[S.word.ty].ok(v)||'';
 const {p,q:d}=v;
 if(t==='share')return val(p)>1?'Use a fraction up to 1.':d[1]!==1||d[0]<2||d[0]>9?'Share among 2 to 9 children.':p[1]*d[0]/gcd(p[0],d[0])>60?'There would be too many parts to see. Use smaller numbers.':'';
 if(t==='strip')return val(p)>1?'Use a fraction up to 1.':'';
 if(t==='whole'&&(p[1]!==1||p[0]>8))return 'Use a whole number from 1 to 8.';
 if(t==='whole'||t==='frac'){const L=lcm(p[1],d[1]);return val(p)>8?'Use a number up to 8.':val(d)>8?'Use a smaller group.':L>40||Math.ceil(val(p))*L>96?'There would be too many parts to see. Use smaller numbers.':''}
 return '';
}
function use(raw){
 const X=cur(),v=Object.fromEntries(Object.entries(raw).map(([k,s])=>[k,parse(s)])),e=bad(v);$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(Object.entries(v).map(([k,f])=>[k,txt(f)]));
 if(X.s){const mp=new Map(Object.keys(nw).map(k=>[X.v[k],nw[k]]));X.s=X.s.replace(/\d+ \d+\/\d+|\d+\/\d+|\d+/g,z=>mp.get(z)??z)}
 X.v=nw;if(S.tool==='strip')X.pcs=[];go(0);render(0);return true;
}
function rand(){
 const t=S.tool,X=cur();
 for(let i=0;i<20000;i++){let v;
  if(t==='word')v=TY[S.word.ty].rnd();else if(t==='share')v={p:prop(8),q:[rnd(2,6),1]};else if(t==='strip'){const d=one(DN);v={p:red([rnd(1,d-1),d])}}
  else if(t==='whole')v={p:[rnd(1,6),1],q:prop(8)};else if(t==='frac')v={p:prop(9),q:prop(10)};
  else{const k=X.k,m=()=>add([rnd(1,4),1],prop(6));const z=k==='mm'?one([[m(),prop(8)],[[rnd(2,20),1],m()],[m(),m()]]):mk(k);v={p:z[0],q:z[1]}}
  if(bad(v))continue;if((t==='whole'||t==='frac')&&X.r!=='any'&&int(div(v.p,v.q))!==(X.r==='int'))continue;
  if(t==='frac'&&v.p.join()===v.q.join())continue;
  const s=Object.fromEntries(Object.entries(v).map(([k,f])=>[k,txt(f)]));if(JSON.stringify(s)===JSON.stringify(X.v))continue;return use(s)}
}
function pick(s){if(!SLUG[s])return;S.tool=SLUG[s];go(0);render(0)}
site.on(document,'click',e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset,par=t.parentElement.id;
 if(d.act==='again'){go(0);return render(0)}if(d.act)return d.act==='next'?next():back();
 if(d.rv!=null){rv.add(+d.rv);return render(0)}
 if(d.open!=null){const k=+d.open;open.has(k)?open.delete(k):open.add(k);return render(0)}
 if(d.out!=null){S.strip.pcs=S.strip.pcs.filter((_,i)=>i!==+d.out);return render(0)}
 if(d.add!=null){if(e.detail===0)addPc(+d.add);return}
 if(par==='spd'){S.speed=d.v;return render(0)}if(par==='sh'){S[S.tool].sh=d.v;go(0);return render(0)}if(par==='qC'){S.quiz.c=+d.v;newQ();go(0);return render(0)}
 switch(t.id){
  case 'set':use(Object.fromEntries(flds().map(([k])=>[k,$('#v_'+k).value])));break;case 'rand':rand();break;case 'qNew':newQ();go(0);render(0);break;
  case 'clr':S.strip.pcs=[];render(0);break;
  case 'toEnd':if(S.tool==='strip'){const p=red(parse(S.strip.v.p)),k=DN.find(x=>x%p[1]===0&&x>p[1])||p[1];if(DN.includes(k)){S.strip.last=k;S.strip.pcs=seq(p[0]*k/p[1]).map(()=>k)}}go(99);render(0);break;
  case 'toStart':if(S.tool==='strip')S.strip.pcs=[];go(0);render(0);break;
  case 'hidePanel':document.body.classList.add('closed');fit();break;case 'openTab':document.body.classList.remove('closed');fit();break;
  case 'fs':try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(er){}}
});
/* drag a strip piece: a short press adds it, a drag must end in the tray */
let drag=null;
stage.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-add]');if(!b||e.button)return;const g=b.cloneNode(true);g.classList.add('ghost2');g.removeAttribute('data-add');drag={d:+b.dataset.add,x:e.clientX,y:e.clientY,g,mv:0,id:e.pointerId}});
site.on(window,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;if(!drag.mv){drag.mv=1;document.body.append(drag.g)}drag.g.style.left=e.clientX-37+'px';drag.g.style.top=e.clientY-37+'px'});
site.on(window,'pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const {d,mv,g}=drag;drag=null;g.remove();const r=$('#tray')?.getBoundingClientRect();if(!mv||r&&e.clientX>r.left-20&&e.clientX<r.right+20&&e.clientY>r.top-50&&e.clientY<r.bottom+50)addPc(d)});
site.on(window,'pointercancel',()=>{drag?.g.remove();drag=null});
$('#oBlank').addEventListener('change',e=>{S.blanks=e.target.checked;rv.clear();render(0)});
$('#pane').addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(i==='wT'){S.word.ty=v;go(0);render(0)}else if(i==='rk'){cur().r=v;save()}else if(i==='fk'){S.flip.k=v;save()}else if(i==='qK'){S.quiz.k=v;newQ();go(0);render(0)}});
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
function soft(){bi=0;const keep=Object.fromEntries(flds().map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
if(!R[S.tool])S.tool='share';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
