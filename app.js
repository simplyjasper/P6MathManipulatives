/* P6 Math Manipulatives: home page, chapter pages and journals.
   To add a chapter: add a line to SITE, then chapters/<id>.css, chapters/<id>.js and journals/<id>.js. */
const SITE=[
 {"n": 1, "id": "fractions", "t": "Fractions", "tools": [["share-a-fraction", "Share a fraction"], ["groups-in-whole-numbers", "Groups in whole numbers"], ["groups-in-a-fraction", "Groups in a fraction"], ["fraction-strips", "Fraction strips"], ["turn-the-divisor-over", "Turn the divisor over"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A Fraction ÷ whole", "B Whole ÷ fraction", "C Fraction ÷ fraction", "D Word problems"]},
 {"n": 2, "id": "ratio", "t": "Ratio", "tools": [["compare-quantities", "Compare quantities"], ["equivalent-ratios", "Equivalent ratios"], ["ratio-table", "Ratio table"], ["missing-numbers", "Missing numbers"], ["join-two-ratios", "Join two ratios"], ["ratio-and-fraction", "Ratio and fraction"], ["length-and-area", "Length and area"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A Equivalent ratios", "B Joining two ratios", "C Ratio and fraction", "D Word problems"]},
 {"n": 3, "id": "percentage", "t": "Percentage", "tools": [["hundred-square", "Hundred square"], ["percentage-of-an-amount", "Percentage of an amount"], ["find-the-whole", "Find the whole"], ["percentage-change", "Percentage change"], ["two-changes-in-a-row", "Two changes in a row"], ["percentage-of-the-remainder", "Percentage of the remainder"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A Finding the whole", "B Increase and decrease", "C Which whole", "D Word problems"]},
 {"n": 4, "id": "angles", "t": "Angles", "tools": [["angles-on-a-line", "Angles on a line or at a point"], ["vertically-opposite-angles", "Vertically opposite angles"], ["angles-in-a-triangle", "Angles in a triangle"], ["isosceles-triangle", "Isosceles triangle"], ["parallelogram-and-rhombus", "Parallelogram and rhombus"], ["trapezium", "Trapezium"], ["angles-in-polygons", "Angles in polygons"], ["many-step-figures", "Many-step figures"], ["quick-questions", "Quick questions"]], "journals": ["A Lines and triangles", "B 4-sided figures", "C Many-step figures", "D Polygons and proof"]},
 {"n": 5, "id": "circles", "t": "Circles", "tools": [["parts-of-a-circle", "Parts of a circle"], ["roll-the-circle", "Roll the circle"], ["circumference", "Circumference"], ["estimate-the-area", "Estimate the area"], ["cut-and-rearrange", "Cut and rearrange"], ["area-of-a-circle", "Area of a circle"], ["semicircle-and-quarter-circle", "Semicircle and quarter circle"], ["change-the-radius", "Change the radius"], ["composite-figures", "Composite figures"], ["quick-questions", "Quick questions"]], "journals": ["A Circumference", "B Area of a circle", "C Fractions of a circle", "D Composite figures"]},
 {"n": 6, "id": "volume", "t": "Volume", "tools": [["build-with-cubes", "Build with 1-cm cubes"], ["find-an-edge", "Find an edge"], ["edge-of-a-cube", "Edge of a cube"], ["edge-from-a-face", "Edge from a face"], ["area-of-a-face", "Area of a face"], ["water-in-a-tank", "Water in a tank"], ["change-the-edges", "Change the edges"], ["pack-the-box", "Pack the box"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A Finding an edge", "B Cube and square roots", "C Area of one face", "D Water in tanks"]},
 {"n": 7, "id": "average", "t": "Average", "tools": [["even-out-the-cubes", "Even out the cubes"], ["even-out-the-water", "Even out the water"], ["find-the-average", "Find the average"], ["average-from-a-graph", "Average from a graph"], ["numbers-in-a-pattern", "Numbers in a pattern"], ["total-average-and-number", "Total, average and number"], ["one-joins-or-leaves", "One joins or leaves"], ["two-groups", "Two groups"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A What average means", "B Total, average and number", "C One joins or leaves", "D Two groups"]},
 {"n": 8, "id": "algebra", "t": "Algebra", "tools": [["what-is-in-the-box", "What is in the box?"], ["words-to-expressions", "Words to expressions"], ["simplify-with-tiles", "Simplify with tiles"], ["find-the-value", "Find the value"], ["balance-the-equation", "Balance the equation"], ["solve-with-a-bar-model", "Solve with a bar model"], ["cash-register", "Cash register"], ["magic-square", "Magic square"], ["word-problems", "Word problems"], ["quick-questions", "Quick questions"]], "journals": ["A Write expressions", "B Simplify", "C Find the value", "D Solve equations"]}
];
const CHAPTERS={},JOURNALS={};
const $id=i=>document.getElementById(i),view=$id('view'),homeHTML=view.innerHTML;
const PANEL=`<main id="stage" aria-live="polite"></main>
<aside id="panel" aria-label="Settings">
 <div class="ph"><b>Settings</b><button class="icon" id="hidePanel" aria-label="Hide settings" title="Hide settings">⟩</button></div>
 <div class="grid2"><a class="btn ghost" id="goHome" href="#home">All chapters</a><a class="btn ghost" id="goJournal">Journals</a></div>
 <div class="menu">
  <label class="f"><span>Chapter</span><select id="chap"></select></label>
  <label class="f"><span>Manipulative</span><select id="tool"></select></label>
 </div>
 <div id="pane"></div>
 <div class="sh">Steps</div>
 <div class="grid2"><button class="btn ghost" data-act="back">Back</button><button class="btn" data-act="next">Next step</button></div>
 <div class="grid2"><button class="btn ghost" id="toEnd">Show answer</button><button class="btn ghost" id="toStart">Start again</button></div>
 <label class="chk" title="Tap “?” to reveal"><input type="checkbox" id="oBlank"> Blanks in the steps (tap “?”)</label>
 <div class="f"><span>Animation</span><div class="seg2" id="spd"><button data-v="slow">Slow</button><button data-v="normal">Normal</button><button data-v="off">Off</button></div></div>
 <div class="pf"><p class="tip" title="After the last step, → opens the next activity.">Keys: → or Space for next, ← for back</p></div>
</aside>
<div id="edge"><button id="fs" aria-label="Full screen"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg><span>Full screen</span></button><button id="openTab" aria-label="Show settings">Settings ⟨</button></div>`;

/* settings bar: use the largest size that fits on the screen; the full screen button is outside the bar */
function fitPanel(signal){
 const p=document.getElementById('panel'),fs=document.getElementById('fs');if(!p)return;
 let top=document;try{if(parent.document&&parent.document.documentElement)top=parent.document}catch(e){}
 const label=()=>{const t=top.fullscreenElement?'Exit full screen':'Full screen';fs.querySelector('span').textContent=t;fs.setAttribute('aria-label',t);fs.title=t};
 fs.hidden=!top.fullscreenEnabled;top.addEventListener('fullscreenchange',label,signal?{signal}:undefined);label();
 let n=0;
 const fit=()=>{n=0;if(!p.clientHeight)return;
  p.querySelectorAll('.f').forEach(f=>{const s=f.querySelector(':scope>.seg,:scope>.seg2');f.classList.toggle('up',!!s&&[...s.children].some(b=>b.textContent.length*6.4>168/s.children.length-8))});
  p.querySelectorAll('.chk').forEach(c=>{const o=[c.previousElementSibling,c.nextElementSibling].find(x=>x&&x.matches('.chk'));c.classList.toggle('half',!!o&&c.textContent.trim().length<20&&o.textContent.trim().length<20)});
  const fits=()=>p.scrollHeight<=p.clientHeight;delete p.dataset.l;
  for(let d=0;d<5;d++){p.dataset.d=d;if(fits())break}
  if(p.querySelector('textarea')&&fits()){for(let l=1;l<5;l++){p.dataset.l=l;if(fits())return}delete p.dataset.l}};
 const ask=()=>{n=n||requestAnimationFrame(fit)};
 new MutationObserver(ask).observe(p,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style','hidden']});
 new ResizeObserver(ask).observe(p);fit();document.fonts&&document.fonts.ready.then(ask);
}

/* The address after # says what to show: #home, #circles, #circles-area-of-a-circle, #circles-journal-b */
function route(){
 let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
 const c=SITE.find(c=>h===c.id||h.startsWith(c.id+'-'));
 if(!c)return{v:'home'};
 const rest=h.slice(c.id.length+1),j=/^journal(?:-([a-d]))?$/.exec(rest);
 return j?{v:'journal',c,l:j[1]||''}:{v:'chapter',c,tool:rest};
}
const loaded={};
const addScript=src=>loaded[src]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete loaded[src];s.remove();no(new Error(src))};document.body.append(s)});
/* one style sheet at a time, swapped only when the new one has arrived */
let sheet=$id('sheet');
const addSheet=href=>new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.media='not all';l.onload=()=>ok(l);l.onerror=()=>{l.remove();no(new Error(href))};document.head.append(l)});
const useSheet=l=>{l.media='all';sheet.remove();sheet=l};

let now='',ticket=0,ctl=new AbortController();
async function show(){
 const r=route(),key=r.v+(r.c?r.c.n:'');
 if(key===now){if(r.v==='journal')drawJournal(r);return}
 const t=++ticket;let l;
 try{
  const files=r.v==='home'?['home.css']:r.v==='journal'?['journal.css',`journals/${r.c.id}.js`]:[`chapters/${r.c.id}.css`,`chapters/${r.c.id}.js`];
  [l]=await Promise.all([addSheet(files[0]),files[1]&&addScript(files[1])]);
 }catch(e){if(t===ticket)$id('note').textContent='This part did not load. Check the internet connection and reload the page.';return}
 if(t!==ticket){l.remove();return}
 ctl.abort();ctl=new AbortController();now=key;$id('note').textContent='';
 document.body.className=r.v;useSheet(l);scrollTo(0,0);
 document.title=(r.c?r.c.t+(r.v==='journal'?' journals':'')+' · ':'')+'P6 Math Manipulatives';
 if(r.v==='home')view.innerHTML=homeHTML,drawHome();
 else if(r.v==='journal')openJournal(r);
 else openChapter(r.c);
}
function openChapter(c){
 view.innerHTML=PANEL;$id('goJournal').href=`#${c.id}-journal`;
 const signal=ctl.signal;
 CHAPTERS[c.n]({
  chapters:SITE,
  tool:()=>{const r=route();return r.v==='chapter'&&r.c===c?r.tool:''},
  setTool:t=>{location.hash=`${c.id}-${t}`},
  /* what comes after the activity on the screen: {href, label} */
  next:t=>{const i=c.tools.findIndex(([s])=>s===t)+1,d=SITE[SITE.indexOf(c)+1];
   return i<c.tools.length?{href:`#${c.id}-${c.tools[i][0]}`,label:c.tools[i][1]}:d?{href:`#${d.id}-${d.tools[0][0]}`,label:`Chapter ${d.n}, ${d.t}`}:null},
  open:n=>{location.hash=SITE.find(x=>x.n===n).id},
  on:(target,type,fn)=>target.addEventListener(type,fn,{signal}), /* removed when the chapter closes */
 });
 fitPanel(signal);
 if(!route().tool)location.replace(`#${c.id}-${$id('tool').value}`); /* so the Back button returns here */
}
function drawHome(){
 for(const c of SITE){
  const el=$id('c-'+c.id);
  el.querySelector('.tools').innerHTML=c.tools.map(([s,l])=>`<li><a href="#${c.id}-${s}">${l}</a></li>`).join('');
  el.querySelector('.jr').innerHTML=c.journals.map(j=>`<li><a href="#${c.id}-journal-${j[0].toLowerCase()}"><b>${j[0]}</b>${j.slice(2)}</a></li>`).join('');
 }
}
/* printing is blocked when the page is shown inside another page */
const framed=(()=>{try{return self!==top}catch(e){return true}})();
function openJournal(r){
 view.innerHTML=`<header class="bar"><a class="b" href="#home">All chapters</a><a class="b" href="#${r.c.id}">Manipulatives</a>
 <label>Chapter <select id="jc">${SITE.map(c=>`<option value="${c.id}"${c===r.c?' selected':''}>${c.n}: ${c.t}</option>`).join('')}</select></label>
 <nav aria-label="Journals">${r.c.journals.map(j=>`<a class="b" data-l="${j[0].toLowerCase()}" href="#${r.c.id}-journal-${j[0].toLowerCase()}">${j}</a>`).join('')}</nav>
 ${framed?'':'<span class="pr"><button class="b go" id="p1"></button><button class="b" id="pA">Print all 4</button></span>'}</header><main id="sheets"></main>`;
 $id('jc').addEventListener('change',e=>{location.hash=e.target.value+'-journal'});
 if(!framed){$id('p1').addEventListener('click',()=>print());$id('pA').addEventListener('click',()=>{put(r.c,'');addEventListener('afterprint',()=>drawJournal(route()),{once:true});print()})}
 drawJournal(r);
}
const put=(c,l)=>{$id('sheets').innerHTML=JOURNALS[c.n].filter(j=>!l||j.name[0].toLowerCase()===l).flatMap(j=>j.pages).map(p=>`<section class="sheet"><div>${p}</div></section>`).join('')};
function drawJournal(r){
 if(r.v!=='journal'||!$id('sheets'))return;
 const l=r.l||'a';put(r.c,l);scrollTo(0,0);
 document.querySelectorAll('.bar nav a').forEach(a=>a.dataset.l===l?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(!framed)$id('p1').textContent=`Print Journal ${l.toUpperCase()}`;
}
addEventListener('hashchange',show);
if(route().v==='home'){drawHome();now='home'}else view.innerHTML='';
show();
