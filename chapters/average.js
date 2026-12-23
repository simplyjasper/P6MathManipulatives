/* Chapter 7: Average. app.js runs this when the chapter opens. */
CHAPTERS[7]=site=>{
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
let S={tool:'evn',step:0,blanks:false,speed:'normal',t:{},word:{ty:'torn',p:{}},quiz:{k:'mix',c:4,q:[]}};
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
const fm=x=>String(Math.round(x*1000)/1000).replace(/^\d{5,}/,m=>m.replace(/\B(?=(\d{3})+$)/g,'\u00a0')),ok3=x=>Math.abs(x*1000-Math.round(x*1000))<1e-6;
const lim=(x,a,b,n)=>!(x>=a)||x>b?`Use ${a} to ${b} for the ${n}.`:'',nt=(...a)=>a.every(ok3)?'':'The average has too many decimal places. Change a number.';
const gw=(a,b='')=>`<div class="gw ${b?'g2':''}"><div>${a}</div>${b?`<div>${b}</div>`:''}</div>`;
const rc=(x,y,w,h,c,e='')=>`<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${e}></rect>`;
const tl=(x,y,t,s=22)=>t_(x,y,t,s,'gt gl'),plus=a=>a.map(fm).join(' + ');
const okL=(a,lo,hi,m,M)=>a.length<lo||a.length>hi?`Type ${lo} to ${hi} numbers with a comma after each.`:a.some(x=>x<m||x>M)?`Use numbers from ${m} to ${M}.`:'';
/* a list of whole numbers that has an average with few decimal places */
const rL=(k,a,b,s=1)=>{for(;;){const o=seq(k).map(()=>rnd(a,b)*s);if(ok3(sum(o)*10/k)&&new Set(o).size>1)return o.join(', ')}};
/* nearest value to y for number i that keeps the average short */
const snap=(a,i,y,M)=>{const r=sum(a)-a[i];let z=a[i],d=1e9;for(let q=0;q<=M;q++)if(ok3((r+q)*10/a.length)&&Math.abs(q-y)<d){d=Math.abs(q-y);z=q}const o=[...a];o[i]=z;return o.join(', ')};
const scale=m=>[1,2,5,10,20,25,50,100,200,500,1000,2000].find(s=>m/s<=7)||5000;
const stack=a=>a.map((n,i)=>String(i).repeat(n)).join('|');
/* move cubes from the tall towers to the short ones */
const level=(a,m)=>{const o=a.map((n,i)=>String(i).repeat(Math.min(n,m))),ex=a.flatMap((n,i)=>seq(Math.max(0,n-m)).map(()=>String(i)));return o.map(s=>{while(s.length<m)s+=ex.shift();return s}).join('|')};
/* amounts that move from one beaker or bar to another. Each layer is [where it came from, amount] */
const NE=x=>Math.round(x*1e6)/1e6,own=a=>a.map((x,i)=>x?[[i,x]]:[]),tot=L=>L.map(s=>NE(s.reduce((p,q)=>p+q[1],0)));
const pack=L=>L.map(s=>s.map(q=>q.join(':')).join(',')).join('|'),unpack=s=>s.split('|').map(x=>x?x.split(',').map(q=>q.split(':').map(Number)):[]);
function pour(L,i,j,amt){const o=L.map(s=>s.map(q=>[...q]));let r=amt;while(r>1e-9&&o[i].length){const q=o[i][o[i].length-1],d=Math.min(q[1],r);q[1]=NE(q[1]-d);r=NE(r-d);if(q[1]<=0)o[i].pop();const z=o[j][o[j].length-1];z&&z[0]===q[0]?z[1]=NE(z[1]+d):o[j].push([q[0],d])}return o}
const each=(a,m)=>{const e=sum(a.map(x=>Math.max(0,x-m)));return [1,2,5,10,20,50,100,200,500].find(s=>e/s<=5)||1000};
/* how much one move takes: never past the average, so that the levels can become equal */
function amount(v,i,j,c,m){let q=Math.min(c,v[i]);if(v[i]>m+1e-9&&v[i]-q<m)q=v[i]-m;if(v[j]<m-1e-9&&v[j]+q>m)q=m-v[j];return NE(q)}
const evened=a=>{const m=sum(a)/a.length;let L=own(a);for(let k=0;k<40;k++){const v=tot(L),i=v.findIndex(x=>x>m+1e-6),j=v.findIndex(x=>x<m-1e-6);if(i<0||j<0)break;L=pour(L,i,j,Math.min(v[i]-m,m-v[j]))}return L};
const same=(v,m)=>v.every(x=>Math.abs(x-m)<1e-5);
/* one drag: always worked out from the amounts when the drag started */
function carry(X,a,i,j,hi){FZ.L??=X.v.mv?unpack(X.v.mv):own(a);const L=FZ.L,v=tot(L),m=sum(a)/a.length;if(j<0||j>=a.length)return;if(i===j)return {n:X.v.n,mv:pack(L)};const q=amount(v,i,j,each(a,m),m);if(!q||v[j]+q>hi+1e-9)return;return {n:X.v.n,mv:pack(pour(L,i,j,q))}}
/* the layers of one beaker or bar; moved layers fly in from where they were */
const layers=(L,a,X,w,y0,u,fly)=>{const out=a.map(()=>0);return L.map((s,i)=>{let h=0;return s.map(([o,q])=>{const y=y0-(h+q)*u,mv=o!==i;h+=q;let e='';if(mv&&fly){out[o]+=q;e=`data-f="${f1(X(o)-X(i))},${f1(y0-(a[o]-out[o]+q)*u-y)}"`}return rc(X(i),y,w,q*u,'c'+o+(mv?' mvd':''),e)}).join('')}).join('')};
const LT='ABCDEFGH',dayN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
/* a bar graph; o: labels, average line, colours, handles */
function bars(a,o={}){const M=o.max||Math.max(...a.filter(x=>x!=null),1),z=o.drag&&FZ,H=250,s=scale(M),top=z?FZ.h2:Math.ceil(M/s+1e-9)*s+(o.drag&&M%s===0?s:0),u=H/top,st=scale(top),w=Math.min(76,440/a.length),g=w*.6,x0=96,y0=286,W=x0+a.length*(w+g)+g+(o.r||30);
 const X=i=>x0+g+i*(w+g);let b=seq(Math.floor(top/st)+1).map(i=>l_(x0,y0-i*st*u,W-(o.r||30),y0-i*st*u,'gr')+t_(x0-14-7*String(i*st).length,y0-i*st*u,fm(i*st),20,'gn')).join('')+p_(`M${x0} ${y0-H-14}V${y0}H${W-(o.r||30)+6}`,'ln');
 b+=a.map((v,i)=>v==null?(o.torn?p_(`M${X(i)} ${y0}V${y0-46}l${f1(w/4)} -12l${f1(w/4)} 14l${f1(w/4)} -16l${f1(w/4)} 12V${y0}Z`,'gbar'):'')+t_(X(i)+w/2,y0-82,o.q??Q,28):rc(X(i),y0-v*u,w,v*u,o.c?.[i]||'gbar')).join('')+a.map((v,i)=>t_(X(i)+w/2,y0+20,o.l?.[i]??'',20,'gn')).join('');
 return {b,u,X,w,x0,y0,W,H:y0+42,top,tf:[u,x0,y0].join(',')}}
const avL=(B,m,t)=>l_(B.x0,B.y0-m*B.u,B.W-34,B.y0-m*B.u,'av')+t_(B.W+16,B.y0-m*B.u,t,22);
const lab=(X,k)=>(X.n[k]||'').split(',').map(s=>esc(s.trim()));
/* rectangles: number of data across, average up */
/* the average is written in every part, because it is the equal share of 1; the total has its own label for the whole rectangle */
function shares(x,w,n,h,y0,v,tt,ly,zz=1){const cw=w/n,s=Math.floor(zz*Math.min(22,Math.floor(cw/(strip(v||'').length*.7+.2)))),cols=v&&n<=12&&s>=12,low=cols&&tt&&h>=92,mid=x+w/2;let b='';
 if(cols&&(!tt||low))b+=seq(n).map(i=>t_(x+cw*(i+.5),tt?y0-18:y0-h/2,v,s)).join('');else if(v&&!tt)b+=h>=60&&w>=76?t_(mid,y0-h/2-13,'average',17,'gn')+t_(mid,y0-h/2+11,v,24):t_(mid,y0-h/2,v,22);
 if(tt){const L=strip(tt).length,two=h>=62;let c=h<36?y0-h-22:y0-(h+(low?26:0))/2;const W=two?Math.max(66,L*17+22):L*17+76,H=two?54:32;if(ly!=null&&Math.abs(c-ly)<H/2+6)c=h>=36&&ly+H/2+6<=y0-(low?30:4)-H/2?ly+H/2+6:ly-H/2-6;b+=rc(mid-W/2,c-H/2,W,H,'tp','rx="10"')+(two?t_(mid,c-14,'Total',16,'gn')+t_(mid,c+10,tt,26):t_(mid,c,'Total '+strip(tt),20))}return b}
function area(R,o={}){const N=sum(R.map(r=>r.n)),M=Math.max(...R.map(r=>r.a),o.line||0),W=430,H=220,u=H/M,x0=110,y0=262;let x=x0;const out={M,u,y0,x0,at:[]};
 out.b=R.map(r=>{const w=W*(r.w??r.n/N);const z=rc(x,y0-r.a*u,w,r.a*u,r.c)+(r.k&&r.n<=12?seq(r.n-1).map(i=>l_(x+w*(i+1)/r.n,y0-r.a*u,x+w*(i+1)/r.n,y0,'gr2')).join(''):'')+(r.t?t_(x+w/2,y0+24,r.t,20,'gn'):'')+(r.v||r.tt?shares(x,w,r.n,r.a*u,y0,r.v,r.tt,r.l==null?null:y0-r.l*u,r.z):r.m?t_(x+w/2,y0-r.a*u/2,r.m,r.s||24):'');out.at.push([x,w]);x+=w;return z}).join('')+l_(x0-14,y0,x+14,y0);out.x1=x;out.W=x+110;out.H=y0+48;return out}
const F2={tri:{t:['Average','Number of data'],a:['Total','Number of data'],n:['Total','Average']},add:{i:'New item',x:'New average'},grp:{o:'Average of Group 2',g:'Average of everyone'}};
const sg=(x,p)=>x<0?`− ${p(-x)}`:`+ ${p(x)}`;
const TL={
 evn:{l:'Even out the cubes',slug:'even-out-the-cubes',sub:'What does “average” mean?',f:[['n','Cubes in each tower','l']],d:{n:'3, 7, 6, 4'},tip:'Drag the top cube of a tower to another tower.',
  ok:v=>okL(v.n,2,8,0,12)||(v.n.some(x=>x%1)?'Use whole numbers.':!sum(v.n)?'Use at least 1 cube.':sum(v.n)%v.n.length?`${sum(v.n)} cubes do not make ${v.n.length} equal towers. Change a number.`:''),
  rnd:()=>{for(;;){const k=rnd(3,6),a=seq(k).map(()=>rnd(rnd(0,3)?1:0,10)),t=sum(a);if(t%k===0&&t>k&&new Set(a).size>1)return {n:a.join(', ')}}},
  drag(h,[x],v,X){const m=(X.v.mv||stack(v.n)).split('|'),i=+h.slice(1),j=Math.floor(x);if(j===i||j<0||j>=m.length||!m[i]||m[j].length>12)return;m[j]+=m[i].slice(-1);m[i]=m[i].slice(0,-1);return {n:X.v.n,mv:m.join('|'),$h:'c'+j}},
  draw(v,n,X){const a=v.n,k=a.length,T=sum(a),m=T/k,st=S.step=clamp(S.step,0,3),cs=(st===0?(X.v.mv||stack(a)):st===1?level(a,m):stack(a)).split('|'),even=cs.every(s=>s.length===m),z=st===0&&FZ,mx=z?FZ.r:Math.max(...cs.map(s=>s.length),m+1),c=z?FZ.c:Math.min(30,280/mx),gap=Math.max(84,c+40),x0=40,y0=z?FZ.oy:24+mx*c;
   const h=[cap(`Move the cubes until all ${k} towers have the same height.`,even?`The towers are equal. The average is <b>${m}</b>.`:`Drag a cube with a blue dot to another tower. The total is always ${T}.`),cap(`If we even out the cubes, each tower has {{${m}}} cube${m===1?'':'s'}.`,`The average number of cubes in each tower is {{${m}}}.`),cap(`Total number of cubes = ${plus(a)} = {{${T}}}`,`Moving the cubes does not change the total.${a.includes(0)?' The tower with 0 cubes still counts as 1 tower.':''}`),cap(`Average = ${T} ÷ ${k} = {{${m}}}`,'Average = Total value ÷ Number of data')][st];
   let b=l_(x0-10,y0,x0+k*gap+10,y0);const gone=a.map(()=>0);cs.forEach((s,i)=>{const x=x0+(i+.5)*gap-c/2;b+=[...s].map((q,j)=>rc(x,y0-(j+1)*c,c,c,'cb c'+q+(st===1&&+q!==i?' mvd':''),st===1&&+q!==i?`data-f="${f1((q-i)*gap)},${f1((j-(a[q]-1-gone[q]++))*c)}"`:'')).join('')+t_(x+c/2,y0+24,s.length,24);if(st===0&&s.length)b+=hdl('c'+i,x+c/2,y0-s.length*c+c/2)});
   if(st===1||st===3)b+=l_(x0-10,y0-m*c,x0+k*gap+10,y0-m*c,'av')+t_(x0+k*gap+44,y0-m*c,q(1,m));
   return h+gw(G(x0*2+k*gap+30,y0+48,b,'Towers of cubes',[gap,x0,y0].join(','))).replace('data-tf=','data-fz="'+[mx,c].join(',')+'" data-tf=')+'|4'}},
 wtr:{l:'Even out the water',slug:'even-out-the-water',sub:'Pour from one beaker to another',f:[['n','Water in each beaker (ml)','l']],d:{n:'40, 80, 30'},tip:'Drag a blue dot to another beaker to pour water into it.',
  ok:v=>okL(v.n,2,5,0,100)||nt(sum(v.n)/v.n.length)||(sum(v.n)?'':'Add some water.'),rnd:()=>{for(;;){const k=rnd(3,5),a=seq(k).map(()=>rnd(1,10)*10);if(sum(a)%(k*5)===0&&new Set(a).size>1)return {n:a.join(', ')}}},
  drag(h,[x],v,X){return carry(X,v.n,+h.slice(1),Math.floor((x*FZ.s+33)/162),105)},
  draw(v,n,X){const a=v.n,k=a.length,T=sum(a),m=T/k,st=S.step=clamp(S.step,0,3),u=2.3,y0=270,w=96,g=66,x0=30,c=each(a,m),L=st===0&&X.v.mv?unpack(X.v.mv):st===1?evened(a):own(a),now=tot(L),even=same(now,m),PX=i=>x0+i*(w+g);
   const h=[cap(`Pour water from one beaker to another until all ${k} beakers have the same amount.`,even?`The levels are equal. The average is <b>${fm(m)} ml</b>.`:`Drag a blue dot to another beaker. Each move pours ${T%c||a.some(x=>x%c)||m%c?'up to ':''}${c} ml. The total is always ${fm(T)} ml.`),cap(`If we even out the water, each beaker has {{${fm(m)}\u00a0ml}}.`,'The colours show which beaker the water came from. The dashed lines show the levels at first.'),cap(`Total amount of water = ${plus(a)} = {{${fm(T)}\u00a0ml}}`,'Pouring from one beaker to another does not change the total.'),cap(`Average = ${fm(T)} ÷ ${k} = {{${fm(m)}\u00a0ml}}`,'Average = Total value ÷ Number of data')][st];
   const lv=st===1||st===3,ol=st===1||st===0&&!!X.v.mv;let b=layers(L,a,PX,w,y0,u,st===1);
   b+=a.map((q0,i)=>{const x=PX(i);return seq(11).map(j=>l_(x+w-(j%5?10:20),y0-j*10*u,x+w,y0-j*10*u,'tk')).join('')+(ol?l_(x,y0-q0*u,x+w,y0-q0*u,'dh'):'')+p_(`M${x-8} ${y0-112*u}L${x} ${y0-108*u}V${y0}H${x+w}V${y0-112*u}`,'ln')+(lv&&Math.abs(m-50)<7?'':t_(x+w+24,y0-50*u,'50',17,'gn'))+(lv&&m>93?'':t_(x+w+26,y0-100*u,'100',17,'gn'))+t_(x+w/2,y0+24,(st===1?q(1,fm(m)):fm(now[i]))+' ml',22)+(st===0&&now[i]?hdl('w'+i,x+w/2,y0-now[i]*u):'')}).join('')+(lv?l_(x0-14,y0-m*u,x0+k*(w+g)-g+14,y0-m*u,'av'):'');
   return h+gw(G(x0+k*(w+g)+10,y0+46,b,'Beakers of water',[u,x0,y0].join(','),'wtr'))+'|4'}},
 lst:{l:'Find the average',slug:'find-the-average',sub:'Total value ÷ Number of data',f:[['n','Numbers','l']],nm:[['u','Unit','kg']],d:{n:'38, 40, 37, 42'},tip:'Type 2 to 8 numbers. Decimals and 0 are allowed.',
  ok:v=>okL(v.n,2,8,0,99999)||nt(sum(v.n)/v.n.length),rnd:()=>{const k=rnd(3,6),d=rnd(0,1);return {n:rL(k,d?11:0,d?99:60,1).split(', ').map(x=>d?fm(x/10):x).join(', ')}},
  draw(v,n){const a=v.n,k=a.length,T=sum(a),m=T/k,U=n.u?' '+n.u:'',st=S.step=clamp(S.step,0,3),lo=Math.min(...a),hi=Math.max(...a),e=(lo+hi)/2;
   const h=[cap(`Find the average of these ${k} numbers.`,'Look at the numbers first. Guess the average.'),cap(`Total = ${plus(a)} = {{${fm(T)}${U}}}`,a.includes(0)?'0 is one of the data. It adds nothing to the total, but we must count it.':'Add all the data.'),cap(`Average = ${fm(T)} ÷ ${k} = {{${fm(m)}${U}}}`,'The average can be a decimal. It does not have to be one of the numbers.'),cap(`Does it make sense? ${fm(lo)} &lt; {{${fm(m)}}} &lt; ${fm(hi)}`.replace(lo===hi?/.*/s:/^$/,'All the numbers are equal, so the average is the same number.'),'The average is always between the smallest and the greatest number.')][st];
   const w=Math.max(84,24+16*Math.max(...a.map(x=>fm(x).length))),b=a.map((x,i)=>rc(20+i*(w+18),20,w,110,'cd '+(st===3&&x===lo?'lo':st===3&&x===hi?'hi':''),'rx="14"')+t_(20+i*(w+18)+w/2,75,fm(x),32,'gn')).join(''),W=22+k*(w+18);
   let nl='';if(st===3&&lo<hi){const X=x=>40+(W-80)*(x-lo)/(hi-lo);nl=l_(X(lo),200,X(hi),200)+a.map(x=>dot(X(x),200,7)).join('')+l_(X(m),180,X(m),220,'av')+t_(X(m),244,q(1,fm(m)),24)+(m-lo>(hi-lo)*.12?t_(X(lo),232,fm(lo),20,'gn'):'')+(hi-m>(hi-lo)*.12?t_(X(hi),232,fm(hi),20,'gn'):'')}
   return h+gw(G(W,st===3?266:150,b+nl,'Number cards'))+'|4'}},
 grf:{l:'Average from a graph',slug:'average-from-a-graph',sub:'Even out the bars',f:[['n','Height of each bar','l']],nm:[['l','Names','Sep, Oct, Nov, Dec'],['t','Title','Number of books']],d:{n:'6, 11, 10, 13'},tip:'Drag a blue dot to another bar to move a part of the bar.',
  ok:v=>okL(v.n,2,7,0,1000)||nt(sum(v.n)/v.n.length)||(sum(v.n)?'':'Use at least one bar.'),rnd:()=>({n:rL(rnd(4,6),1,20,one([1,1,2,5]))}),
  drag(h,[x],v,X){const w=Math.min(76,440/v.n.length),g=w*.6;return carry(X,v.n,+h.slice(1),Math.floor((x*FZ.s-g/2)/(w+g)),FZ.h2)},
  draw(v,n,X){const a=v.n,k=a.length,T=sum(a),m=T/k,st=S.step=clamp(S.step,0,4),c=each(a,m),lb=(n.l||'').split(',').map(s=>s.trim()),up=a.filter(x=>x>m+1e-9).map(x=>x-m),dn=a.filter(x=>x<m-1e-9).map(x=>m-x),L=st===0&&X.v.mv?unpack(X.v.mv):st===1?evened(a):own(a),now=tot(L),even=same(now,m);
   const h=[cap(`${n.t}: move parts of the bars until all ${k} bars are equal.`,even?`The bars are equal. The average is <b>${fm(m)}</b>.`:`Drag a blue dot to another bar. Each move takes ${a.some(x=>x%c)||m%c?'up to ':''}${c}. The total is always ${fm(T)}.`),cap(`If we even out the bars, each bar is {{${fm(m)}}}.`,'The colours show which bar each part came from. The average is the equal height.'),cap(`Total = ${plus(a)} = {{${fm(T)}}}`,`Moving parts from one bar to another does not change the total.${a.includes(0)?' The bar with 0 is also counted.':''}`),cap(`Average = ${fm(T)} ÷ ${k} = {{${fm(m)}}}`,'The dashed line shows the average.'),up.length?cap(`Above: ${up.length>1?plus(up)+' = ':''}{{${fm(sum(up))}}} &nbsp; Below: ${dn.length>1?plus(dn)+' = ':''}{{${fm(sum(dn))}}}`,'The amount above the line fills the gaps below the line exactly.','This is why evening out gives the average.'):cap('All the bars are on the line.','The numbers are equal, so there is nothing to even out.')][st];
   const B=bars(a.map(()=>0),{l:seq(k).map(i=>lb[i]||String(i+1)),max:Math.max(...a,1),drag:1,r:70});let b=B.b+layers(L,a,B.X,B.w,B.y0,B.u,st===1);
   if(st===1||st===0&&X.v.mv)b+=a.map((x,i)=>l_(B.X(i),B.y0-x*B.u,B.X(i)+B.w,B.y0-x*B.u,'dh')).join('');
   if(st===4)a.forEach((x,i)=>{const X0=B.X(i),y=B.y0-Math.max(x,m)*B.u,d=Math.abs(x-m);if(d>1e-9)b+=rc(X0,y,B.w,d*B.u,x>m?'ab':'bl')+t_(X0+B.w/2,d*B.u>30?y+d*B.u/2:y-16,(x>m?'+':'−')+fm(d),20)});else b+=now.map((x,i)=>t_(B.X(i)+B.w/2,B.y0-x*B.u-(st===0&&x?30:16),st===1?q(1,fm(x)):fm(x),22)).join('');
   if(st===1||st>=3)b+=avL(B,m,q(1,fm(m)));if(st===0)b+=now.map((x,i)=>x?hdl('b'+i,B.X(i)+B.w/2,B.y0-x*B.u):'').join('');
   return h+gw(G(B.W+60,B.H,b,'Bar graph',B.tf)).replace('data-tf=','data-top="'+B.top+'" data-tf=')+'|5'}},
 pat:{l:'Numbers in a pattern',slug:'numbers-in-a-pattern',sub:'Find the average without adding all the numbers',f:[['a','First number','v'],['d','Difference','v'],['n','How many numbers','n']],d:{a:'10',d:'10',n:'4'},tip:'The difference is the same each time.',ok:v=>lim(v.a,0,9999,'first number')||lim(v.d,.1,999,'difference')||lim(v.n,2,9,'number of data'),rnd:()=>({a:String(rnd(1,60)),d:String(rnd(1,12)),n:String(rnd(3,9))}),
  draw(v){const {a,d,n}=v,A=seq(n).map(i=>Math.round((a+i*d)*1000)/1000),z=A[n-1],s=a+z,m=s/2,T=sum(A),st=S.step=clamp(S.step,0,3),mid=n%2?A[(n-1)/2]:null;
   const h=[cap(`What is the average of ${A.map(fm).join(', ')}?`,`The difference is always ${fm(d)}. Can we find the average quickly?`),cap(`First + Last = ${fm(a)} + ${fm(z)} = {{${fm(s)}}}`,n>3?'The second number and the second last number also have this sum. Every pair has the same sum.':n===3?'2 × the middle number is also this sum.':'There is only 1 pair.'),cap(`Average = ${fm(s)} ÷ 2 = {{${fm(m)}}}`,mid!=null?'There is a middle number. The average is the middle number.':'There is no middle number. The average is halfway between the 2 numbers in the middle.'),cap(`Check: ${fm(T)} ÷ ${n} = {{${fm(m)}}}`,`Total = ${plus(A)} = ${fm(T)}`,'This quick way works only if the difference is the same each time.')][st];
   const w=Math.max(66,22+15*fm(z).length),g=30,X=i=>30+i*(w+g)+w/2,y=64+(st===1||st===2?((n-1)*13+12)*.8:0);let b=A.map((x,i)=>rc(X(i)-w/2,y-38,w,76,'cd '+(st>=2&&x===mid?'hi':''),'rx="12"')+t_(X(i),y,fm(x),28,'gn')).join('');
   if(st===0||st===3)b+=seq(n-1).map(i=>p_(`M${X(i)+6} ${y+44}Q${(X(i)+X(i+1))/2} ${y+78} ${X(i+1)-6} ${y+44}`,'dm')+t_((X(i)+X(i+1))/2,y+80,'+'+fm(d),18)).join('');
   if(st===1||st===2)b+=seq(Math.floor(n/2)).map(i=>{const j=n-1-i,h2=(j-i)*13+12;return p_(`M${X(i)} ${y-44}Q${X((n-1)/2)} ${y-44-h2*1.6} ${X(j)} ${y-44}`,'pr'+i%4)}).join('');
   if(st===2)b+=p_(`M${X((n-1)/2)} ${y+50}l-10 16h20Z`,'ptr')+t_(X((n-1)/2),y+90,q(1,fm(m)),26);
   return h+gw(G(60+n*(w+g)-g,y+110,b,'Number cards in a pattern'))+'|4'}},
 tri:{l:'Total, average and number',slug:'total-average-and-number',sub:'If we know two, we can find the third',get f(){const [a,b]=F2.tri[S.t.tri?.u||'t'];return [['x',a,'v'],['y',b,b==='Average'?'v':'n']]},nm:[['a','Things','stickers'],['b','Groups','packets']],d:{x:'18',y:'3'},tg:[['u','Find the',[['t','Total'],['a','Average'],['n','Number']]]],dt:{u:'t'},tip:'Choose what to find.',
  ok:(v,X)=>lim(v.x,.01,999999,X.u==='t'?'average':'total')||(X.u==='n'?lim(v.y,.01,99999,'average')||(v.x/v.y%1>1e-9&&1-v.x/v.y%1>1e-9||v.x/v.y<1.5?'The number of data must be a whole number, 2 or more. Change a number.':''):lim(v.y,2,999,'number of data')||nt(v.x/(X.u==='a'?v.y:1))),
  rnd:X=>{const m=rnd(3,60),k=rnd(2,12);return X.u==='t'?{x:String(m),y:String(k)}:X.u==='a'?{x:String(m*k),y:String(k)}:{x:String(m*k),y:String(m)}},
  draw(v,n,X){const u=X.u,N=Math.round(u==='n'?v.x/v.y:v.y),A=u==='t'?v.x:u==='a'?v.x/v.y:v.y,T=u==='t'?v.x*v.y:v.x,st=S.step=clamp(S.step,0,3),{a,b}=n;
   const h=u==='t'?[cap(`The average number of ${a} in ${N} ${b} is ${fm(A)}. How many ${a} are there in total?`,'Think of the average as an equal share.'),cap(`Total = Average × Number of ${b}`,`After we even out, each part has ${fm(A)}.`),cap(`Total = ${fm(A)} × ${N} = {{${fm(T)}}}`,`Do all the ${b} really have ${fm(A)} ${a}?`,'Not always. The average only tells us the equal share after evening out.')]
    :u==='a'?[cap(`There are ${fm(T)} ${a} in ${N} ${b}. What is the average?`,'Share the total equally.'),cap(`Average = Total ÷ Number of ${b}`,`Make ${N} equal parts.`),cap(`Average = ${fm(T)} ÷ ${N} = {{${fm(A)}}}`,'We do not need to know each number.')]
    :[cap(`There are ${fm(T)} ${a} in some ${b}. The average is ${fm(A)}. How many ${b} are there?`,`How many groups of ${fm(A)} make ${fm(T)}?`),cap(`Number of ${b} = Total ÷ Average`,`Each part stands for 1 of the ${b}, after evening out.`),cap(`Number of ${b} = ${fm(T)} ÷ ${fm(A)} = {{${N}}}`,`Every part has ${fm(A)}.`)];
   h.push(cap(`Check: ${fm(A)} × ${N} = {{${fm(T)}}}`,'Average × Number of data = Total value'));
   const c=Math.min(N,12),cut=N>12,hid=u==='n'&&st<2,W=620,x0=30,y=110,w=W/c,kA=u!=='a'||st>=2;let bb=hid?rc(x0,y,W,86,'pt')+l_(x0+90,y,x0+90,y+86)+t_(x0+45,y+43,fm(A),26,'gn')+t_(x0+355,y+43,Q,30):seq(c).map(i=>rc(x0+i*w,y,w,86,'pt')+(cut&&i>4&&i<10?t_(x0+(i+.5)*w,y+43,'…',26,'gn'):t_(x0+(i+.5)*w,y+43,kA?fm(A):'?',Math.min(26,w/(fm(A).length*.68)),kA?'gn':'gn gq'))).join('');
   bb+=dim(x0,y-26,x0+W,y-26,u==='t'?(st>=2?q(1,fm(T)):Q):fm(T),0,-24)+t_(x0+W/2,y+118,hid?`? ${b}`:u==='n'?`${S.blanks?'?':N} ${b}`:`${N} ${b}`,24,'gn');
   return h[st]+gw(G(W+60,y+146,bb,'Equal parts'))+'|4'}},
 add:{l:'One joins or leaves',slug:'one-joins-or-leaves',sub:'How does the average change?',get f(){return [['n','Number of data at first','n'],['a','Average at first','v'],['z',F2.add[S.t.add?.u||'x'],'v']]},d:{n:'3',a:'9.6',z:'10.2'},tg:[['j','One item',[['j','Joins'],['l','Leaves']]],['u','Find the',[['x','Item'],['i','New average']]]],dt:{j:'j',u:'x'},tip:'The new item can be a mass, a height, a score and so on.',
  ok(v,X){const e=lim(v.n,X.j==='l'?3:2,99,'number of data')||lim(v.a,.01,9999,'average at first')||lim(v.z,0,99999,X.u==='x'?'new average':'item');if(e)return e;const r=joinR(v,X);return r.t2<-1e-9||r.x<-1e-9?'The total becomes less than 0. Change a number.':nt(r.b,r.x,r.T)},
  rnd:X=>{for(;;){const n=rnd(3,12),a=rnd(10,60),b=a+rnd(-4,4),J=X.j==='j',x=J?(n+1)*b-n*a:n*a-(n-1)*b;if(b!==a&&x>0)return {n:String(n),a:String(a),z:String(X.u==='x'?b:x)}}},
  draw(v,n,X){const J=X.j==='j',U=X.u,{T,b,x,k,t2}=joinR(v,X),a=v.a,N=v.n,st=S.step=clamp(S.step,0,4),D=b-a,q1=U==='x';
   const h=[cap(`The average of ${N} numbers is ${fm(a)}. ${J?'One more number joins':'One number is taken away'}${q1?`, and the average becomes ${fm(b)}. What is the ${J?'new number':'number that is taken away'}?`:`. It is ${fm(x)}. What is the new average?`}`,D>1e-9||D<-1e-9?`The average goes ${D>0?'up':'down'}. Is the number that ${J?'joins':'leaves'} above or below the average?`:'The average stays the same.'),
    cap(`Total at first = ${fm(a)} × ${N} = {{${fm(T)}}}`,'Always find the total first.'),
    q1?cap(`New total = ${fm(b)} × ${k} = {{${fm(t2)}}}`,`Now there are ${k} numbers.`):cap(`New total = ${fm(T)} ${J?'+':'−'} ${fm(x)} = {{${fm(t2)}}}`,`Now there are ${k} numbers.`),
    q1?cap(`${J?'New number':'Number taken away'} = ${J?`${fm(t2)} − ${fm(T)}`:`${fm(T)} − ${fm(t2)}`} = {{${fm(x)}}}`,'The difference between the totals is this number.'):cap(`New average = ${fm(t2)} ÷ ${k} = {{${fm(b)}}}`,'Divide by the new number of data.'),
    J?(q1?cap(`Another way: ${fm(b)} ${D<0?'−':'+'} ${N} × ${fm(Math.abs(D))} = {{${fm(x)}}}`,D<0?`Each of the ${N} numbers loses ${fm(-D)}. The new number is lower than the new average by this amount.`:`The new number has the new average of ${fm(b)}, and it also gives ${fm(D)} to each of the ${N} numbers.`):cap(`Another way: ${fm(a)} ${x<a?'−':'+'} ${fm(Math.abs(x-a))} ÷ ${k} = {{${fm(b)}}}`,`The new number is ${fm(Math.abs(x-a))} ${x<a?'below':'above'} the average. Share this among all ${k} numbers.`))
     :(q1?cap(`Another way: ${fm(a)} ${D>0?'−':'+'} ${k} × ${fm(Math.abs(D))} = {{${fm(x)}}}`,`Each of the ${k} numbers that stay ${D>0?'gains':'loses'} ${fm(Math.abs(D))}.`):cap(`Another way: ${fm(a)} ${x>a?'−':'+'} ${fm(Math.abs(x-a))} ÷ ${k} = {{${fm(b)}}}`,`The number that leaves is ${fm(Math.abs(x-a))} ${x>a?'above':'below'} the average. The ${k} numbers that stay share the change.`))][st];
   const w1=Math.min(.86,Math.max(.5,(J?N:N-1)/(J?N+1:N))),kn=!q1||st>=3,hx=kn?x:Math.max(a,b)*1.15;
   const R=J?[{n:N,a,w:w1,c:'ga',k:N<=12,t:`${N} numbers`,v:st===4?'':fm(a),m:st===4&&Math.abs(x-a)<1e-9?fm(a):'',tt:st>=1&&st<=3?(st===1?q(1,fm(T)):fm(T)):'',l:q1||st>=3?b:null},{n:1,a:hx,w:1-w1,c:kn?'gb':'un',t:'1 more',m:kn?q(1,fm(x)):Q}]:[{n:N-1,a:st>=2&&(q1||st>=3)?b:a,w:w1,c:'ga',k:N-1<=12,t:`${N-1} stay`,v:st>=2&&(q1||st>=3)?q(1,fm(b)):'',tt:st===2||st===3?(st===2?q(1,fm(t2)):fm(t2)):''},{n:1,a:hx,w:1-w1,c:kn?'gb':'un',t:'1 leaves',m:kn?q(1,fm(x)):Q}];
   if(!J&&!R[0].m)R[0].m='';const g=area(R,{line:Math.max(a,b)}),yl=y=>g.y0-y*g.u,sh=q1||st>=3,cl=Math.abs(yl(a)-yl(b))<30;let bb=g.b;
   if(!J)bb+=l_(g.x0-8,yl(a),g.x1+8,yl(a),'dh')+t_(g.x0-48,yl(a)+(cl?(a<b?15:-15):0),fm(a),21,'gn');
   if(sh)bb+=l_(g.x0-8,yl(b),J?g.x1+8:g.at[0][0]+g.at[0][1]+8,yl(b),'av')+t_(J?g.x1+50:g.x0-48,yl(b)+(cl&&!J?(b<a?15:-15):0),q1?fm(b):q(1,fm(b)),22);
   if(J&&st===4&&Math.abs(x-a)>1e-9)bb+=[[...g.at[0],a,N],[...g.at[1],x,1]].map(([X0,w,z,k2])=>rc(X0,yl(Math.max(z,b)),w,Math.abs(z-b)*g.u,z>b?'ab':'bl')+t_(X0+w/2,Math.abs(z-b)*g.u>26?yl((z+b)/2):yl(Math.max(z,b))-14,`${k2===1?'':k2+' × '}${fm(Math.abs(z-b))}`,20)).join('');
   return h+gw(G(g.W,g.H,bb,'Rectangles: number of data by average'))+'|5'}},
 grp:{l:'Two groups',slug:'two-groups',sub:'The average of everyone',get f(){return [['n','Number in Group 1','n'],['a','Average of Group 1','v'],['m','Number in Group 2','n'],['z',F2.grp[S.t.grp?.u||'o'],'v']]},nm:[['p','Group 1','men'],['q','Group 2','women']],d:{n:'4',a:'10',m:'6',z:'15'},tg:[['u','Find the average of',[['o','Everyone'],['g','Group 2']]]],dt:{u:'o'},tip:'Drag a blue dot to move a part from one group to the other.',
  ex:{o:[{n:'4',a:'10',m:'6',z:'15'},{p:'men',q:'women'}],g:[{n:'3',a:'7',m:'2',z:'10'},{p:'boys',q:'girls'}]},
  ok(v,X){const e=lim(v.n,1,99,'number in Group 1')||lim(v.m,1,99,'number in Group 2')||lim(v.a,.01,9999,'average of Group 1')||lim(v.z,.01,9999,'other average');if(e)return e;const N=v.n+v.m;if(X.u==='o')return nt((v.n*v.a+v.m*v.z)/N);const t=N*v.z-v.n*v.a;return t<=0?'The total of Group 2 becomes less than 0. Change a number.':nt(t/v.m)},
  rnd:X=>{for(;;){const n=rnd(2,8),m=rnd(2,8),a=rnd(5,40),b=rnd(5,40),o=(n*a+m*b)/(n+m);if(a!==b&&ok3(o*10))return {n:String(n),m:String(m),a:String(a),z:fm(X.u==='o'?b:o)}}},
  /* the taller group gives, the shorter group gets; both stop at the average of everyone */
  drag(h,[x,y],v,X){const {o,b}=this.nums(v,X),a=v.a,e=h==='A'?a:b;if(a===b)return;let r=clamp((y-e)/(o-e),0,1);if(r>.95)r=1;if(r<.03)r=0;
   /* steps that change both heights by tidy tenths, so that the total can be checked at any moment */
   const D=v.n*Math.abs(o-a),gc=(p,q)=>q?gc(q,p%q):p,s=v.n*v.m/gc(v.n,v.m)/10;if(r<1&&s<=D/4)r=Math.min(1,Math.round(r*D/s)*s/D);return {...X.v,mv:String(r)}},
  nums(v,X){const N=v.n+v.m,o=X.u==='o'?(v.n*v.a+v.m*v.z)/N:v.z;return {N,o,b:X.u==='o'?v.z:(N*o-v.n*v.a)/v.m}},
  draw(v,s,X){const {n,a,m}=v,O=X.u==='o',{N,o,b}=this.nums(v,X),t1=n*a,t2=m*b,T=t1+t2,st=S.step=clamp(S.step,0,5),{p,q:g2}=s,mid=(a+b)/2,dr=O?0:5,ev=O&&st===1,mov=st===dr,r=mov?+(X.v.mv??0):ev?1:0,r1=x=>fm(Math.round(x*10)/10),c1=a+(o-a)*r,c2=b+(o-b)*r;
   const E=cap(O?`${n} ${p} have an average of ${fm(a)}. ${m} ${g2} have an average of ${fm(b)}. Even out the two groups.`:'Check: even out the two groups.',a===b?'The two averages are already equal.':r===1?`Everyone is equal now. The average of everyone is <b>${fm(o)}</b>. The total is still ${fm(T)}.`:`Drag a blue dot until the two groups have the same height. The total is always ${fm(T)}.`),
    gp=a===b?cap('Both groups have the same average.','The average of everyone is also the same.'):cap(`${n} × ${fm(Math.abs(o-a))} = {{${fm(n*Math.abs(o-a))}}} &nbsp; ${m} × ${fm(Math.abs(b-o))} = {{${fm(m*Math.abs(b-o))}}}`,'The part above the line fills the gap below the line exactly.'),
    tp=cap(`Total of the ${p} = ${fm(a)} × ${n} = {{${fm(t1)}}}`,`Add all ${n} parts. The total is the whole rectangle.`);
   const h=(O?[E,cap(`If we even out the two groups, everyone has {{${fm(o)}}}.`,a===b?'Both groups have the same average.':`The ${a>b?p:g2} give ${fm(Math.abs((a>b?a:b)-o))} each. The ${a>b?g2:p} get ${fm(Math.abs((a>b?b:a)-o))} each.${n===m?'':' The numbers are different because the groups have different sizes.'}`),tp,
     cap(`Total of the ${g2} = ${fm(b)} × ${m} = {{${fm(t2)}}}`,`Total of everyone = ${fm(t1)} + ${fm(t2)} = {{${fm(T)}}}`),
     cap(`Average = ${fm(T)} ÷ ${N} = {{${fm(o)}}}`,n===m?'The groups have the same size, so it is halfway between the two averages.':`It is not ${fm(mid)}. The groups have different sizes, so the larger group pulls the average closer.`),gp]
    :[cap(`${n} ${p} and ${m} ${g2} have an average of ${fm(o)}. The ${n} ${p} have an average of ${fm(a)}. What is the average of the ${g2}?`,`Each part stands for 1 of the ${p}. After evening out, each has ${fm(a)}.`),tp,
     cap(`Total of everyone = ${fm(o)} × ${N} = {{${fm(T)}}}`,`Total of the ${g2} = ${fm(T)} − ${fm(t1)} = {{${fm(t2)}}}`),
     cap(`Average of the ${g2} = ${fm(t2)} ÷ ${m} = {{${fm(b)}}}`,`Divide by the number of ${g2}, not by ${N}.`),gp,E])[st];
   const kn=O||st>=3,gap=st===(O?5:4),W=Math.min(.82,Math.max(.18,n/N)),hb=kn?b:Math.max(a,o)*1.2,A=mov||ev,ts=O?st>=2&&st<=4:st>=1&&st<=3,tt1=ts?(st===(O?2:1)?q(1,fm(t1)):fm(t1)):'',tt2=ts&&st>=(O?3:2)?(st===(O?3:2)?q(1,fm(t2)):fm(t2)):'',g=area([{n,a:A?Math.min(a,c1):a,w:W,c:'ga',k:1,t:`${n} ${p}`,v:gap||A?'':fm(a),tt:tt1,l:!O||st>=4?o:null},{n:m,a:A?Math.min(b,c2):hb,w:1-W,c:kn?'gb':'un',k:kn,t:`${m} ${g2}`,v:gap||A||!kn?'':O?fm(b):q(1,fm(b)),tt:tt2,l:!O||st>=4?o:null,m:kn||gap?'':Q}],{line:Math.max(o,a,hb)}),y=z=>g.y0-z*g.u,[x1,w1]=g.at[0],[x2,w2]=g.at[1];let bb=g.b;
   if(A&&a!==b){const hi=a>b,[xh,wh,H0,H1]=hi?[x1,w1,a,c1]:[x2,w2,b,c2],[xl,wl,L0,L1,nl]=hi?[x2,w2,b,c2,m]:[x1,w1,a,c1,n];
    if(r>0)bb+=rc(xh,y(H0),wh,(H0-H1)*g.u,'bl')+`<g class="mvd" data-f="${f1(xh-xl)},${f1(y(H0)-y(L1))}">${rc(xl,y(L1),wl,(L1-L0)*g.u,hi?'ga':'gb')}${nl<=12?seq(nl-1).map(i=>l_(xl+wl*(i+1)/nl,y(L1),xl+wl*(i+1)/nl,y(L0),'gr2')).join(''):''}</g>`;
    bb+=shares(x1,w1,n,c1*g.u,g.y0,ev?q(1,r1(c1)):r1(c1))+shares(x2,w2,m,c2*g.u,g.y0,ev?q(1,r1(c2)):r1(c2));
    if(mov)bb+=hdl('A',x1+w1/2,y(c1))+hdl('B',x2+w2/2,y(c2))}else if(A)bb+=shares(x1,w1,n,a*g.u,g.y0,fm(a))+shares(x2,w2,m,b*g.u,g.y0,fm(b));
   if(gap&&a!==b)bb+=[[x1,w1,a,n],[x2,w2,b,m]].map(([x,w,z,k])=>rc(x,y(Math.max(z,o)),w,Math.abs(z-o)*g.u,z>o?'ab':'bl')+t_(x+w/2,Math.abs(z-o)*g.u>26?y((z+o)/2):y(Math.max(z,o))-14,`${k} × ${fm(Math.abs(z-o))}`,20)).join('');
   if(!O||ev||st>=4||mov&&r===1)bb+=l_(g.x0-8,y(o),g.x1+8,y(o),'av')+t_(g.x1+52,y(o),O?q(1,fm(o)):fm(o),22);
   return h+gw(G(g.W,g.H,bb,'Two rectangles: number by average',[g.u,g.x0,g.y0].join(',')))+'|6'}}
};
function joinR(v,X){const J=X.j==='j',T=v.n*v.a,k=J?v.n+1:v.n-1;let b,x;if(X.u==='x'){b=v.z;x=J?k*b-T:T-k*b}else{x=v.z;b=(J?T+x:T-x)/k}return {T,k,b,x,t2:J?T+x:T-x}}
const TK=Object.keys(TL);TK.forEach(k=>{const t=TL[k];S.t[k]={v:{...t.d},n:Object.fromEntries((t.nm||[]).map(([a,,d])=>[a,d])),...(t.dt||{})}});
const pV=s=>/^\s*\d{1,6}(\.\d{1,3})?\s*$/.test(s)?+s:null;
/* a list of numbers with commas */
const pL=s=>{const a=String(s).split(',').map(x=>x.trim());return a.every(x=>/^\d{1,6}(\.\d{1,3})?$/.test(x))?a.map(Number):null};
const P1={n:pN,v:pV,l:pL},vals=(f,v)=>Object.fromEntries(f.map(([k,,t])=>[k,P1[t](v[k])]));
function rTool(){const t=TL[S.tool],X=S.t[S.tool],n=Object.fromEntries((t.nm||[]).map(([k,,d])=>[k,esc((X.n[k]||'').trim()||d)])),o=t.draw(vals(t.f,X.v),n,X),i=o.lastIndexOf('|');stage.innerHTML=nb(top(t.l,t.sub)+`<div class="fitw">${o.slice(0,i)}</div>`+actions(+o.slice(i+1)))}

/* ---------- word problems ---------- */
const boxA=(x,y,w,t,c='bx')=>rc(x,y,w,w*.82,c,'rx="5"')+t_(x+w/2,y+w*.41,t,24,'gn');
const TY={
 torn:{l:'A torn graph',f:[['n','Bars we can see','l'],['a','Average of all the bars','v']],d:{n:'56, 44, 52',a:'48'},
  ok:v=>okL(v.n,2,6,0,9999)||(((v.n.length+1)*v.a-sum(v.n)<0)?'The missing bar becomes less than 0. Use a larger average.':nt(v.a))||((v.n.length+1)*v.a-sum(v.n)>5*Math.max(...v.n,1)?'The missing bar is too tall. Use a smaller average.':''),rnd:()=>{for(;;){const k=rnd(3,5),a=seq(k).map(()=>rnd(10,60)),m=rnd(20,50),x=(k+1)*m-sum(a);if(x>4&&x<80)return {n:a.join(', '),a:String(m)}}},
  b(v){const a=v.n,k=a.length+1,T=k*v.a,x=T-sum(a),D=dayN.slice(0,k),B=bars([...a,null],{l:D,torn:1,max:Math.max(...a,x,v.a),r:60}),L=y=>avL(B,v.a,fm(v.a));
   return {fin:2,w:B.W+60,h:B.H,s:`The graph shows the number of packets sold on ${k} days. The average for the ${k} days is ${fm(v.a)}. The bar for the last day is torn off. How many packets were sold on the last day?`,b:e=>(e?bars([...a,x],{l:D,max:Math.max(...a,x,v.a),r:60}).b:B.b)+a.map((y,i)=>t_(B.X(i)+B.w/2,B.y0-y*B.u-16,fm(y),20)).join('')+(e?t_(B.X(k-1)+B.w/2,B.y0-x*B.u-16,fm(x),20):''),
   st:[{o:L(),w:`Find the total for all ${k} days.`,e:`Total = ${fm(v.a)} × ${k} = {{${fm(T)}}}`},{o:'',w:'Take away the days that we know.',e:`Last day = ${fm(T)} − ${a.map(fm).join(' − ')} = {{${fm(x)}}}`},{o:L(),w:'<b>Another way:</b> compare each day with the average.',e:`Above and below: ${a.map((y,i)=>i?sg(y-v.a,fm):fm(y-v.a).replace('-','−')).join(' ')} = {{${fm(sum(a)-(k-1)*v.a).replace('-','−')}}}<br>Last day = ${fm(v.a)} ${sg(x-v.a,fm)} = {{${fm(x)}}}`}]}}},
 scl:{l:'Boxes on a balance',f:[['k','Boxes on the left','n'],['a','Average mass on the left (kg)','v']],d:{k:'2',a:'15'},ok:v=>lim(v.k,2,5,'number of boxes')||nt(2*v.k*v.a/(v.k+1)),rnd:()=>{for(;;){const k=rnd(2,5),a=rnd(4,40);if(ok3(2*k*a*10/(k+1)))return {k:String(k),a:String(a)}}},
  b(v){const {k,a}=v,T=k*a,N=k+1,m=2*T/N,Z='ABCDEF'[k],nm=seq(k).map(i=>'ABCDEF'[i]),w=46,bl=nm.map((c,i)=>boxA(150-k*(w+4)/2+i*(w+4),122-w*.82,w,c)).join(''),br=boxA(450-42,122-84*.82,84,Z,'bx2');
   return {w:600,h:290,s:`${N} boxes are on a balance. Boxes ${nm.slice(0,-1).join(', ')} and ${nm[k-1]} have an average mass of ${fm(a)} kg. Box ${Z} balances them. Find the average mass of all ${N} boxes.`,b:()=>p_('M300 262V96M240 268H360M252 268Q300 230 348 268','ln')+p_('M150 92L300 92L450 92','ln').replace('d="M150 92L300 92L450 92"','d="M100 160L300 160L500 160"')+dot(300,160,8)+p_('M60 126H240L222 146H78ZM360 126H540L522 146H378Z','pan')+l_(150,146,150,160)+l_(450,146,450,160)+bl+br,
   st:[{o:nm.map((c,i)=>rc(150-k*(w+4)/2+i*(w+4),122-w*.82,w,w*.82,'hfr')).join(''),w:'Find the total mass on the left.',e:`Total of ${k} boxes = ${fm(a)} × ${k} = {{${fm(T)} kg}}`},{o:rc(408,122-84*.82,84,84*.82,'hfr'),w:`The two sides balance, so Box ${Z} has the same mass as the other ${k} boxes together.`,e:`Total of ${N} boxes = ${fm(T)} × 2 = {{${fm(2*T)} kg}}`},{o:'',w:`There are ${N} boxes, not 2 sides.`,e:`Average = ${fm(2*T)} ÷ ${N} = {{${fm(m)} kg}}`}]}}},
 ink:{l:'Ink on the scores',f:[['a','Average of 3 rounds','n'],['r','Round 1','n'],['o','Ones digit of Round 2','n'],['t','Tens digit of Round 3','n']],d:{a:'89',r:'89',o:'1',t:'8'},
  ok:v=>{const R=3*v.a-v.r,c=((R-v.o)%10+10)%10,z=v.t*10+c,y=R-z;return v.o>9||v.t>9||v.t<1?'Use 1 digit.':y<10||y>99?'This does not give a 2-digit score for Round 2. Change a number.':''},rnd:()=>{for(;;){const a=[rnd(40,99),rnd(40,99),rnd(40,99)],s=sum(a);if(s%3===0)return {a:String(s/3),r:String(a[0]),o:String(a[1]%10),t:String(Math.floor(a[2]/10))}}},
  b(v){const T=3*v.a,R=T-v.r,c=((R-v.o)%10+10)%10,z=v.t*10+c,y=R-z,row=(i,t,d)=>rc(60,30+i*62,170,62,'cell')+rc(230,30+i*62,150,62,'cell')+t_(145,61+i*62,t,24,'gn')+d,num=(i,a,b)=>t_(290,61+i*62,a,30)+t_(320,61+i*62,b,30),blot=(x,i)=>p_(`M${x-17} ${61+i*62}c-6 -14 8 -12 8 -20c8 6 14 -4 18 6c12 -2 4 10 14 14c-8 6 0 16 -12 14c-2 10 -12 2 -16 8c-4 -10 -18 -6 -12 -22Z`,'blot'),old=r=>r;
   return {w:440,h:240,s:`The average score for 3 rounds is ${v.a}. The score for Round 1 is ${v.r}. There is ink on one digit of Round 2 and one digit of Round 3. Find both scores.`,fin:4,b:e=>row(0,'Round 1',t_(305,61,v.r,30))+row(1,'Round 2',num(1,e?Math.floor(y/10):' ',v.o)+(e?'':blot(290,1)))+row(2,'Round 3',num(2,v.t,e?c:' ')+(e?'':blot(320,2))),
   st:[{o:'',w:'Find the total for 3 rounds.',e:`Total = ${v.a} × 3 = {{${T}}}`},{o:rc(60,92,320,124,'hfr'),w:'Take away Round 1.',e:`Round 2 + Round 3 = ${T} − ${v.r} = {{${R}}}`},{o:rc(306,92,30,124,'hfr'),w:`The sum ends in ${R%10}. Look at the ones digits.`,e:`${v.o} + {{${c}}} = ${v.o+c}, so Round 3 = {{${z}}}`},{o:rc(230,92,150,62,'hfr'),w:'Now find Round 2.',e:`Round 2 = ${R} − ${z} = {{${y}}}`}]}}},
 rec:{l:'A torn receipt',f:[['a','Average price of 3 items ($)','v'],['p','Price of cooking oil ($)','v'],['d','Dollars of detergent','n']],d:{a:'12',p:'10.50',d:'18'},
  ok:v=>{const T=3*v.a,R=T-v.p,c=Math.round((R%1)*100)/100,z=R-v.d-c;return Math.abs(R*100-Math.round(R*100))>1e-6?'Use prices with 2 decimal places.':z<1||z>=v.p||z>=v.d+c?'The kaya must be the cheapest item. Change a number.':''},rnd:()=>{for(;;){const z=rnd(3,9),p=z+rnd(1,8)+one([.2,.5,.8,.4]),d=z+rnd(2,12),T=p+z+d;for(let c=0;c<100;c+=5){const s=Math.round((T+c/100)*100);if(s%300%30===0&&s%3===0)return {a:(s/300).toFixed(2),p:p.toFixed(2),d:String(d)}}}},
  b(v){const T=3*v.a,R=Math.round((T-v.p)*100)/100,c=Math.round((R%1)*100)/100,z=Math.round(R-v.d-c),D=x=>'$'+x.toFixed(2),L=(i,a,b,k='gn')=>`<text class="gn lf" x="70" y="${92+i*44}" font-size="24">${a}</text>`+t_(360,92+i*44,b,24,k);
   return {w:460,h:300,fin:4,s:`Mrs Tan bought 3 items. The average price was ${D(v.a)}. The receipt is torn. The kaya is the cheapest item, and its price is a whole number of dollars. How much was the kaya?`,b:e=>(e?p_('M40 20H420V206H40Z','pap'):p_('M40 20H420V170l-26 14l-22 -10l-24 18l-30 -8l-26 22l-34 -12l-28 20l-34 -10l-32 18l-36 -8l-34 14l-54 -10Z','pap'))+t_(230,48,'Receipt',24)+L(0,'Cooking oil',D(v.p))+L(1,'Detergent',e?D(v.d+c):`$${v.d}.??`)+(e?L(2,'Kaya',D(z)):`<text class="gn lf" x="70" y="180" font-size="24">Kaya</text>`+t_(230,250,'torn off',22,'gn')),
   st:[{o:'',w:'Find the total price of the 3 items.',e:`Total = ${D(v.a)} × 3 = {{${D(T)}}}`},{o:rc(56,72,350,40,'hfr'),w:'Take away the price that we know.',e:`Detergent + Kaya = ${D(T)} − ${D(v.p)} = {{${D(R)}}}`},{o:rc(56,116,350,40,'hfr'),w:'The kaya is a whole number of dollars, so all the cents are in the price of the detergent.',e:`Detergent = {{${D(v.d+c)}}}`},{o:rc(56,160,350,40,'hfr'),w:'Take away the detergent.',e:`Kaya = ${D(R)} − ${D(v.d+c)} = {{${D(z)}}}`}]}}},
 rop:{l:'Possible lengths',f:[['a','Average length of 3 ropes (m)','n'],['m','Shortest length allowed (m)','n']],d:{a:'10',m:'5'},ok:v=>v.a-v.m<1?'The average must be greater than the shortest length.':v.a>30?'Use an average of 30 m or less.':v.a-v.m>8?'There are too many answers to show. Use lengths that are closer.':'',rnd:()=>{const m=rnd(2,12);return {m:String(m),a:String(m+rnd(2,6))}},
  b(v){const T=3*v.a,W=[];for(let x=v.m;x<v.a;x++)for(let y=x+1;T-x-y>y;y++)W.push([x,y,T-x-y]);const f=W.filter(w=>w[0]===v.m),e=W[Math.floor(W.length/2)],mx=e[2],u=190/mx;
   return {w:460,h:290,s:`3 ropes have different lengths. Their average length is ${v.a} m. No rope is shorter than ${v.m} m. Each length is a whole number of metres. What are the possible lengths?`,b:()=>rc(50,26,360,20,'bm')+e.map((x,i)=>p_(`M${110+i*120} 46v${f1(x*u)}`,'rp')+dot(110+i*120,46+x*u,9)+t_(110+i*120,46+x*u+30,x+' m',24)).join(''),
   st:[{o:'',w:'Find the total length first.',e:`Total = ${v.a} × 3 = {{${T} m}}`},{o:'',w:`Be systematic. Start with the shortest rope, ${v.m} m. The other two make ${T-v.m} m.`,e:f.map(w=>w.join(' + ')).join('<br>')},{o:'',w:`Next, try ${v.m+1} m for the shortest rope, and so on. The shortest rope must be less than ${v.a} m.`,e:`There are {{${W.length}}} possible set${W.length===1?'':'s'} of lengths.`}]}}},
 ovl:{l:'Overlapping averages',f:[['c','Average of all 5 numbers','v'],['a','Average of the first 3','v'],['b','Average of the last 3','v']],d:{c:'26',a:'20',b:'30'},ok:v=>3*v.a+3*v.b-5*v.c<0?'The middle number becomes less than 0. Change a number.':nt(3*v.a+3*v.b-5*v.c),rnd:()=>{for(;;){const c=rnd(10,40),a=rnd(8,40),b=rnd(8,40),x=3*a+3*b-5*c;if(x>1&&x<60&&3*a-x>2&&3*b-x>2)return {c:String(c),a:String(a),b:String(b)}}},
  b(v){const {a,b,c}=v,x=3*a+3*b-5*c,X=i=>40+i*88;return {w:520,h:270,fin:3,s:`5 numbers are written in a row. Their average is ${fm(c)}. The average of the first 3 numbers is ${fm(a)}. The average of the last 3 numbers is ${fm(b)}. What is the middle number?`,b:e=>seq(5).map(i=>rc(X(i),100,78,78,'cd','rx="10"')+(i===2?t_(X(i)+39,139,e?fm(x):Q,30):'')).join('')+dim(X(0),80,X(2)+78,80,'average '+fm(a),0,-22)+dim(X(2),200,X(4)+78,200,'average '+fm(b),0,24),
   st:[{o:seq(5).map(i=>rc(X(i),100,78,78,'hfr','rx="10"')).join(''),w:'Find the total of all 5 numbers.',e:`Total = ${fm(c)} × 5 = {{${fm(5*c)}}}`},{o:rc(X(0)-5,95,264,88,'hfr','rx="12"')+rc(X(2)-5,95,264,88,'hfb','rx="12"'),w:'Find the total of the first 3 and the total of the last 3.',e:`${fm(a)} × 3 = {{${fm(3*a)}}}<br>${fm(b)} × 3 = {{${fm(3*b)}}}`},{o:rc(X(2),100,78,78,'hfr','rx="10"'),w:'The middle number is in both groups, so it is counted 2 times.',e:`Middle number = ${fm(3*a)} + ${fm(3*b)} − ${fm(5*c)} = {{${fm(x)}}}`}]}}}
};
Object.values(TY).forEach(t=>{t.nm=[];t.tg=[];t.dt={};t.tip='Type new numbers, or use random numbers.';const ok=t.ok;t.ok=(v,X)=>{for(const [k,l,y] of t.f)if(y!=='l'){const e=lim(v[k],k==='o'?0:1,9999,l.replace(/ \(.*/,'').replace(/^./,c=>c.toLowerCase()));if(e)return e}return ok(v,X)}});
const wp=()=>{const W=S.word;if(!TY[W.ty])W.ty='torn';const Y=TY[W.ty];return W.p[W.ty]??={v:{...Y.d},n:{},...Y.dt}};
function rWord(){
 const P=wp(),Y=TY[S.word.ty],X=Y.b(vals(Y.f,P.v),P),tx=[],N=X.st.length+1,st=S.step=clamp(S.step,0,N-1),z=X.st[st-1];
 const bs=X.b(X.fin&&st>=X.fin&&!S.blanks).replace(/<text.*?<\/text>/g,m=>(tx.push(m),''));
 const wl=X.st.slice(0,st).map((c,i)=>`<div class="stp ${i===st-1?'now':''}"><span>${c.w}</span><b>${i===st-1?T(c.e):c.e.replace(/\{\{(.*?)\}\}/g,'$1')}</b></div>`).join('');
 stage.innerHTML=top('Word problems',Y.l)+`<div class="fitw"><p class="story">${X.s}</p><div class="gw g2 wk3"><div>${G(X.w,X.h,bs+(z?.o||'')+tx.join(''),Y.l)}</div><div class="stps">${wl||'<div class="think">Which total can we find first?</div>'}</div></div></div>`+actions(N);
}
/* ---------- quick questions ---------- */
function mk(k){
 if(k==='mix')k=one(['a','t','n','x','e']);const n=rnd(3,6),m=rnd(4,25),F=(a,b)=>`${a}<small>${b}</small>`;
 if(k==='a'){for(;;){const a=seq(rnd(3,4)).map(()=>rnd(1,30)),s=sum(a);if(s*2%a.length===0)return [F(a.join(', '),'Average'),fm(s/a.length)]}}
 if(k==='t')return [F(`${n} numbers, average ${m}`,'Total'),fm(n*m)];if(k==='n')return [F(`Total ${n*m}, average ${m}`,'How many numbers?'),String(n)];
 if(k==='e'){const d=rnd(2,10),c=rnd(3,6);return [F(seq(c).map(i=>m+i*d).join(', '),'Average, the quick way'),fm(m+(c-1)*d/2)]}
 for(;;){const a=[rnd(2,30),rnd(2,30)],x=3*m-sum(a);if(x>0&&x<60)return [F(`${a.join(', ')}, ▢`,`Average ${m}. Missing number`),String(x)]}
}
function newQ(){const Z=S.quiz,o=[],s=new Set();while(o.length<Z.c){const x=mk(Z.k);if(!s.has(x[0])){s.add(x[0]);o.push(x)}}Z.q=o;open.clear()}
function rQuiz(){const Z=S.quiz;if(Z.q.length!==Z.c)newQ();S.step=clamp(S.step,0,1);
 stage.innerHTML=nb(top('Quick questions','Tap a question to see its answer')+`<div class="fitw"><div class="qg c${Z.c}">${Z.q.map(([a,b],i)=>`<button class="qq" data-open="${i}"><span>${a}</span><span>${S.step||open.has(i)?`<b class="res">${b}</b>`:Q}</span></button>`).join('')}</div></div>`+actions(2,'New questions').replace('Next step','Show answers'))}

/* ---------- draw ---------- */
function fit(){const el=stage.querySelector('.fitw');if(!el)return;el.style.zoom=1;if(innerWidth<=820)return;
 for(const g of[1.3,1.2,1.1,1]){el.style.zoom=g;if(stage.scrollHeight<=stage.clientHeight&&stage.scrollWidth<=stage.clientWidth)return}
 let z=1;for(let i=0;i<6;i++){const o=stage.scrollHeight-stage.clientHeight;if(o<=0)break;const h=el.getBoundingClientRect().height;z=Math.max(.5,z*(h-o)/h-.01);el.style.zoom=z}}
const still=()=>S.speed==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=()=>{try{localStorage.setItem('p6c7',JSON.stringify(S))}catch(e){}};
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
const CHAPS=site.chapters,HERE=7;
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
  if(t==='quiz')h+=sel('qK','Questions',[['a','Find the average'],['t','Find the total'],['n','Find the number of data'],['x','Missing number'],['e','Numbers in a pattern'],['mix','A mix of all five']])+seg('qC','How many at a time',[['1','1'],['4','4'],['8','8']])+'<button class="btn acc wide" id="qNew">New questions</button>';
  else{(P.tg||[]).forEach(([k,l,o])=>h+=seg('tg_'+k,l,o));
   h+=`<div class="grid2">${P.f.map(([k,l,ty])=>`<label class="f ${ty==='l'?'wf':''}"><span>${l}</span><input type="text" id="v_${k}" data-f="${k}" maxlength="50" autocomplete="off"></label>`).join('')}</div><p class="tip">${P.tip||'Type whole numbers.'}</p><button class="btn wide" id="set">Show these numbers</button><p class="msg" id="msg" role="status"></p><button class="btn acc wide" id="rand">Random numbers</button>`;
   if(P.nm)h+=`<div class="grid2">${P.nm.map(([k,l])=>`<label class="f"><span>${l}</span><input type="text" id="n_${k}" data-n="${k}" maxlength="50" autocomplete="off"></label>`).join('')}</div>`;
   if(X.s!=null)h+='<label class="f"><span>Story (optional, replaces the question)</span><textarea id="own" rows="4"></textarea></label>'}
  $('#pane').innerHTML=h}
 P.f.forEach(([k])=>{const e=$('#v_'+k);if(e)e.value=X.v[k]});(P.nm||[]).forEach(([k])=>setv($('#n_'+k),X.n[k]));
 if(t==='word')$('#wT').value=S.word.ty;setv($('#own'),X.s);if($('#qK'))$('#qK').value=X.k;
 const on=(id,v)=>$$('#'+id+' button').forEach(b=>{b.classList.toggle('sel',b.dataset.v===String(v));b.setAttribute('aria-pressed',b.dataset.v===String(v))});on('spd',S.speed);on('qC',X.c);(P.tg||[]).forEach(([k])=>on('tg_'+k,X[k]));
}
function bad(v){const P=spec();for(const [k,l,ty] of P.f)if(v[k]==null)return `${l}: type ${ty==='n'?'a whole number':ty==='l'?'numbers with commas, like 3, 7, 6, 4':'a number like 14 or 3.5'}.`;return P.ok(v,cur())||''}
function use(raw){
 const X=cur(),P=spec(),e=bad(vals(P.f,raw));$('#msg').textContent=e;if(e)return false;
 const nw=Object.fromEntries(P.f.map(([k,,ty])=>[k,ty==='l'?String(raw[k]).trim().replace(/\s*,\s*/g,', '):String(raw[k]).replace(/\s/g,'')]));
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
const drop=e=>{if(!dg||e.pointerId!==dg.id)return;dg=null;FZ=null;document.body.classList.remove('dragging');render(0)};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function soft(){const keep=Object.fromEntries(spec().f.map(([k])=>[k,$('#v_'+k).value]));render(0);for(const k in keep)$('#v_'+k).value=keep[k]}
$('#pane').addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cur().n[n]=e.target.value;soft()}else if(e.target.id==='own'){cur().s=e.target.value;soft()}});
$('#pane').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f)$('#set').click()});
site.on(document,'keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key===' '&&e.target.matches('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back()}});
site.on(window,'hashchange',()=>{const h=site.tool();if(SLUG[h]&&SLUG[h]!==S.tool){chapSel=HERE;fillTools();pick(h)}});
const DEF=JSON.parse(JSON.stringify(S));
try{const v=JSON.parse(localStorage.getItem('p6c7')||'null');if(v){for(const k of['tool','step','blanks','speed'])if(v[k]!=null)S[k]=v[k];for(const k of TK)if(v.t?.[k])S.t[k]={...S.t[k],...v.t[k],v:{...S.t[k].v,...v.t[k].v},...(typeof S.t[k].n==='object'?{n:{...S.t[k].n,...v.t[k].n}}:{})};Object.assign(S.word,v.word);Object.assign(S.quiz,v.quiz)}}catch(e){}
if(!Object.values(SLUG).includes(S.tool))S.tool='evn';if(SLUG[site.tool()]){S.tool=SLUG[site.tool()];S.step=0}
try{render(0)}catch(e){S=DEF;built='';render(0)}
site.on(window,'resize',fit);if(document.fonts)document.fonts.ready.then(fit);
};
