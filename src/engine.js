/* Engine: turns a diagram spec into the interactive page.
   GEOMETRY holds the default sizes; a spec may override card size per diagram or per card (docs/spec.md).
   Knows nothing about any project, colour or icon: those arrive as arguments (spec, library) and CSS tokens.
   Entry point: mountDiagram(spec, {icons, glyphs}). Spec format: docs/spec.md. */
const GEOMETRY={
 cardW:310, cardH:74, cardR:14, iconX:40, labelX:74, labelPx:18, techPx:13,
 arrow:11, copy:7, badgeR:10, margin:60,
 stacked:{w:180, h:140, iconY:-22, iconScale:1.9, labelY:48, techY:66},
 groupR:20, tile:54, tileR:13, tileGap:77,
 named:{slot:130, h:174, pad:20, tile:72, y:86, labelY:148, scale:1.7},   // tiles with a name under them
 picture:{w:360, h:260, pad:16, top:46, r:10},                            // groups that show an image
 detail:{inputX:155, inputW:230, cardW:280, rowGap:150, midY:450, colsX:320, colsW:900, resultX:1260, resultW:420},
};
/* The kinds of connection, with their words in the key. The plain line needs none. Line styles: .kind-* in diagram.css. */
const KINDS={sync:'', async:'async', failure:'on failure'};
/* The mark between named tiles: used together, or one after the other. */
const JOINS={plus:'m-6 0h12m-6-6v12', arrow:'m-9 0h18m-6-6l6 6-6 6'};
/* Sizes, shared with the checker. A card: its own fields, else the spec's `card`, else the default of its layout. */
function cardSize(spec,n){const c={...spec.card,...n},d=c.layout==='stacked'?GEOMETRY.stacked:{w:GEOMETRY.cardW,h:GEOMETRY.cardH};return {...c,w:c.w??d.w,h:c.h??d.h}}
const namedTiles=g=>(g.tiles||[]).some(t=>typeof t!=='string');
/* A group without w or h fits its tiles or its picture. */
function groupSize(g){const G=GEOMETRY,n=(g.tiles||[]).length;
 const d=g.image?G.picture:namedTiles(g)?{w:G.named.slot*n+G.named.pad*2,h:G.named.h}:n?{w:G.tileGap*n+42,h:130}:{};
 return {...g,w:g.w??d.w,h:g.h??d.h}}
/* 'M10 20H50V90' -> [[10,20],[50,20],[50,90]] */
function pathPoints(d){const pts=[];let x=0,y=0;
 if(!/^\s*M\s*-?[\d.]+[\s,]+-?[\d.]+(\s*[HV]\s*-?[\d.]+|\s*L\s*-?[\d.]+[\s,]+-?[\d.]+)+\s*$/.test(d))throw new Error(`Bad edge path "${d}". Use M x y, then H x, V y or L x y (see docs/spec.md)`);
 for(const [,c,a,b] of d.matchAll(/([MHVL])\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+))?/g)){if(c==='M'||c==='L'){x=+a;y=+b}else if(c==='H')x=+a;else y=+a;pts.push([x,y])}
 return pts}
function mountDiagram(spec,lib){
 const G=GEOMETRY,ns='http://www.w3.org/2000/svg',q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
 const ICONS={...lib.icons,...spec.icons},GLYPHS={...lib.glyphs,...spec.glyphs},IMAGES=lib.images||{};
 spec={...spec,groups:Object.fromEntries(Object.entries(spec.groups||{}).map(([k,g])=>[k,groupSize(g)]))};
 const topL=$('top'),det=$('detail'),topS=$('topS'),detS=$('detS');
 const mk=(t,a,p,txt)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
 const need=(map,id,what)=>{if(!(id in map))throw new Error(`Unknown ${what} "${id}". Available: ${Object.keys(map).join(', ')}`);return map[id]};

 /* --- shapes --- */
 let masks=0;
 function card(p,{label,tech,count,external,icon,layout,cx,y,w=G.cardW,h=G.cardH,scale:s=1}){const x=cx-w/2,V=layout==='stacked'&&icon?G.stacked:null,el=mk('g',{class:'node'+(external?' external':'')},p);
  if(count)mk('rect',{class:'card behind',x:x+G.copy,y:y-h/2+G.copy,width:w,height:h,rx:Math.min(G.cardR*s,h/2)},el);
  mk('rect',{class:'card',x,y:y-h/2,width:w,height:h,rx:Math.min(G.cardR*s,h/2)},el);
  if(icon)mk('g',{class:'ic',transform:V?`translate(${cx} ${y+(V.iconY-(tech?8:0))*s}) scale(${V.iconScale*s})`:`translate(${x+G.iconX*s} ${y})`+(s===1?'':` scale(${s})`)},el).innerHTML=need(ICONS,icon,'icon');
  const at=dy=>icon&&!V?{x:x+G.labelX*s,y:y+dy*s}:{x:cx,y:y+dy*s,'text-anchor':'middle'};
  const t=mk('text',at(V?V.labelY-(tech?8:0):tech?-2:7),el,label);if(s!==1)t.style.fontSize=G.labelPx*s+'px';
  if(tech){const u=mk('text',{...at(V?V.techY-6:18),class:'tech'},el,tech);if(s!==1)u.style.fontSize=G.techPx*s+'px'}
  if(count)mk('text',{class:'count',x:x+w-14*s,y:y-h/2+22*s,'text-anchor':'end'},el,'×'+count);
  return el}
 function group(p,g){const el=mk('g',{class:'group'},p);
  mk('rect',{x:g.x,y:g.y,width:g.w,height:g.h,rx:G.groupR},el);if(g.label)mk('text',{x:g.x+22,y:g.y+29},el,g.label);
  if(g.image){const P=G.picture,b={x:g.x+P.pad,y:g.y+(g.label?P.top:P.pad),width:g.w-P.pad*2,rx:P.r};b.height=g.y+g.h-P.pad-b.y;const id='pic'+masks++;
   mk('rect',b,mk('clipPath',{id},el));
   mk('image',{class:'gi',href:/^data:/.test(g.image)?g.image:need(IMAGES,g.image,'image'),x:b.x,y:b.y,width:b.width,height:b.height,preserveAspectRatio:'xMidYMin slice','clip-path':`url(#${id})`},el);
   mk('rect',{class:'picture',...b},el)}
  else if(namedTiles(g)){const T=G.named,n=g.tiles.length,slot=(g.w-T.pad*2)/n,h=T.tile/2;g.tiles.forEach((t,i)=>{
   const {icon,label}=typeof t==='string'?{icon:t}:t,x=g.x+T.pad+slot*(i+.5),y=g.y+T.y;
   mk('rect',{class:'tile gi',x:x-h,y:y-h,width:T.tile,height:T.tile,rx:G.tileR+3},el);
   mk('g',{class:'gi',transform:`translate(${x} ${y}) scale(${T.scale})`},el).innerHTML=need(ICONS,icon,'icon');
   if(label)mk('text',{class:'tname',x,y:g.y+T.labelY},el,label);
   if(g.join&&i)mk('path',{class:'join',d:`M${x-slot/2} ${y}`+need(JOINS,g.join,'join')},el)})}
  else (g.tiles||[]).forEach((n,i)=>{const x=g.x+60+i*G.tileGap,y=g.y+82,h=G.tile/2;
   mk('rect',{class:'tile gi',x:x-h,y:y-h,width:G.tile,height:G.tile,rx:G.tileR},el);
   mk('g',{class:'gi',transform:`translate(${x} ${y}) scale(1.15)`},el).innerHTML=need(ICONS,n,'icon')});return el}
 function result(p,{text,glyph,x,y,w}){const el=mk('g',{class:'res'},p);
  mk('rect',{x,y:y-G.cardH/2,width:w,height:G.cardH,rx:G.cardR},el);mk('circle',{cx:x+41,cy:y,r:23},el);
  if(glyph)mk('g',{transform:`translate(${x+41} ${y})`},el).innerHTML=need(GLYPHS,glyph,'glyph');
  mk('text',{x:x+78,y:y+6},el,text);return el}
 /* A connector: resting line, traced line on top, arrowhead at the end. The traced line of a dashed kind is uncovered by a mask,
    because its own dashes are taken. */
 function link(p,e){const {d,kind='sync',both}=typeof e==='string'?{d:e}:e;need(KINDS,kind,'edge kind');
  const pts=pathPoints(d),el=mk('g',{class:'edge kind-'+kind},p),tips=[];mk('path',{class:'line',d},el);
  const traced=mk('path',{class:'prog',d},el);let pr=traced;
  if(kind!=='sync'){const id='trace'+masks++,m=mk('mask',{id,maskUnits:'userSpaceOnUse',x:-1e4,y:-1e4,width:3e4,height:3e4},el);
   pr=mk('path',{d,fill:'none',stroke:'#fff','stroke-width':8},m);traced.setAttribute('mask',`url(#${id})`)}
  const tip=([x,y],[px,py])=>{const a=Math.atan2(y-py,x-px)*180/Math.PI,n=G.arrow;
   tips.push(mk('path',{class:'tip',d:`M0 0L${-n} ${-n*.55}V${n*.55}z`,transform:`translate(${x} ${y}) rotate(${a})`},el))};
  tip(pts.at(-1),pts.at(-2));if(both)tip(pts[0],pts[1]);
  const len=pr.getTotalLength();pr.style.strokeDasharray=len;
  const L={pr,len,pts,el,trace(u){pr.style.strokeDashoffset=len*(1-u);traced.style.opacity=u>0?1:0;el.classList.toggle('done',u>=1)}};
  L.trace(0);return L}
 /* What a connection does (label), how (tech) and when (its number in the story), on the middle of its longest stretch. */
 function edgeLabel(p,L,{label,tech,at,lx,ly},n){if(!label&&!tech&&!n)return null;
  let k=0,best=-1;L.pts.slice(1).forEach(([x,y],i)=>{const l=Math.hypot(x-L.pts[i][0],y-L.pts[i][1]);if(l>best){best=l;k=i}});
  const [a,b]=[L.pts[k],L.pts[k+1]],u=at??.5,cx=lx??a[0]+(b[0]-a[0])*u,cy=ly??a[1]+(b[1]-a[1])*u;
  const el=mk('g',{class:'elabel'},p),bg=mk('rect',{class:'ebg',rx:8},el),r=G.badgeR,pad=n?r*2+7:0,rows=[label,tech].filter(Boolean),texts=[];
  rows.forEach((t,i)=>texts.push(mk('text',{class:t===label?'ename':'etech',y:cy+5+(i-(rows.length-1)/2)*16},el,t)));
  const tw=Math.max(0,...texts.map(t=>t.getComputedTextLength())),w=tw+(rows.length?pad:r*2),x=cx-w/2,h=rows.length>1?36:24;
  texts.forEach(t=>t.setAttribute('x',x+pad));
  for(const [key,v] of Object.entries({x:x-6,y:cy-h/2,width:w+12,height:h}))bg.setAttribute(key,v);
  if(n){mk('circle',{class:'badge',cx:x+r,cy,r},el);mk('text',{class:'bnum',x:x+r,y:cy+4},el,n)}
  L.label=el;return el}
 function boundary(p,b){const el=mk('g',{class:'boundary'},p);mk('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:G.groupR+4},el);
  const t=mk('text',{x:b.x+22,y:b.y+28},el,b.label);if(b.tech)mk('tspan',{class:'btech',dx:8},t,b.tech);return el}
 /* Title and purpose at the top left, key figures at the top right, key and version along the bottom. */
 function frame(p){const [W,H]=spec.canvas||[1720,900],m=G.margin;
  if(spec.subtitle){mk('text',{class:'title',x:m,y:72},p,spec.title);mk('text',{class:'subtitle',x:m,y:102},p,spec.subtitle)}
  let right=W-m;[...(spec.facts||[])].reverse().forEach(f=>{const v=mk('text',{class:'fval',y:70},p,f.value),l=mk('text',{class:'flabel',y:92},p,f.label);
   const w=Math.max(v.getComputedTextLength(),l.getComputedTextLength());[v,l].forEach(t=>t.setAttribute('x',right-w));right-=w+38});
  if(spec.legend){let x=m;const y=H-44,used=k=>Object.values(spec.edges||{}).some(e=>(e.kind||'sync')===k);
   const item=(draw,w,words)=>{draw(x);const t=mk('text',{class:'key',x:x+w+10,y:y+5},p,words);x+=w+10+t.getComputedTextLength()+30};
   for(const k in KINDS)if(KINDS[k]&&used(k))item(x=>{const g=mk('g',{class:'edge key-line kind-'+k},p);mk('path',{class:'line',d:`M${x} ${y}H${x+38}`},g);
    mk('path',{class:'tip',d:`M${x+44} ${y}l${-G.arrow} ${-G.arrow*.55}v${G.arrow*1.1}z`},g)},44,KINDS[k]);}
  if(spec.meta)mk('text',{class:'key',x:W-m,y:H-39,'text-anchor':'end'},p,spec.meta)}
 const dot=p=>mk('circle',{class:'dot',r:7,opacity:0},p);

 /* --- playback: a scene is {els, seq, cur, dots}; seq items are
        ['h', elements]  hold: light these up
        ['m', links, seconds]  move: trace these lines
        ['o', elements, detailId]  open a detail page --- */
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let raf=null,DS=null;
 function render(S,i,u=1){const seen=new Set();let lit=[];
  S.seq.forEach((ph,j)=>{if(ph[0]==='m')ph[1].forEach(L=>{const v=j<i?1:j===i?u:0;L.trace(v)});
   else if(j<=i){ph[1].forEach(e=>seen.add(e));if(j===i)lit=ph[1]}});
  S.els.forEach(e=>{e.classList.toggle('on',lit.includes(e));e.classList.toggle('dim',i>=0&&!seen.has(e))});
  S.dots.forEach(d=>d.setAttribute('opacity',0));const ph=S.seq[i];
  if(ph&&ph[0]==='m')ph[1].forEach((L,n)=>{const pt=L.pr.getPointAtLength(L.len*u),d=S.dots[n];d.setAttribute('cx',pt.x);d.setAttribute('cy',pt.y);d.setAttribute('opacity',1)})}
 function go(S,d){cancelAnimationFrame(raf);
  if(d<0){let i=S.cur;do{i--}while(i>0&&S.seq[i][0]!=='h');S.cur=Math.max(i,0);return render(S,S.cur)}
  const i=S.cur+1;if(i>=S.seq.length)return render(S,S.cur);S.cur=i;const ph=S.seq[i];
  if(ph[0]==='o'){render(S,i);return open(ph[2])}
  if(ph[0]==='h')return render(S,i);
  const dur=calm?1:ph[2]*1000,t0=performance.now();
  (function tick(now){const u=Math.min((now-t0)/dur,1),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;render(S,i,e);
   if(u<1)raf=requestAnimationFrame(tick);else{const nx=S.seq[i+1];if(nx&&nx[0]==='h')S.cur=i+1;render(S,S.cur)}})(t0)}
 const clampStep=(v,S)=>v==='done'?S.seq.length:v==='end'?S.seq.length-1:Math.max(-1,Math.min(+v,S.seq.length-1));

 /* --- detail page: input card -> rows of step cards -> result pill, laid out automatically --- */
 function open(id){const d=spec.details&&spec.details[id];if(!d)return;const T=G.detail;cancelAnimationFrame(raf);det.innerHTML='';
  mk('text',{class:'crumb',x:90,y:108},det,'← '+(spec.title||'Overview')).onclick=close;
  mk('text',{class:'title',x:90,y:160},det,d.title);
  const lines=mk('g',{},det),S=DS={els:[],seq:[],cur:0,dots:[]},R=d.rows.length,half=T.cardW/2,inR=T.inputX+T.inputW/2;
  const slot=(n,i)=>{const g=(T.colsW-T.cardW*n)/(n+1),edge=n===3?0:g,gap=n===3?30:g;return T.colsX+edge+i*(T.cardW+gap)+half};
  const box=(o,cx,y,w)=>{const e=card(det,{...o,cx,y,w});S.els.push(e);return e};
  S.seq.push(['h',[box(d.input,T.inputX,T.midY,T.inputW)]]);
  d.rows.forEach((row,r)=>{const y=T.midY+(r-(R-1)/2)*T.rowGap,N=row.steps.length;
   row.steps.forEach((s,i)=>{const cx=slot(N,i);
    const path=i?`M${slot(N,i-1)+half} ${y}H${cx-half}`:`M${inR} ${T.midY}${y===T.midY?'':`H${inR+25}V${y}`}H${cx-half}`;
    S.seq.push(['m',[link(lines,path)],i?.5:.8],['h',[box(s,cx,y,T.cardW)]])});
   const pill=result(det,{text:row.result,glyph:row.glyph,x:T.resultX,y,w:T.resultW});S.els.push(pill);
   S.seq.push(['m',[link(lines,`M${slot(N,N-1)+half} ${y}H${T.resultX}`)],.5],['h',[pill]])});
  S.dots=[dot(det)];if(q.get('dstep')!=null)S.cur=clampStep(q.get('dstep'),S);
  detS.classList.add('init');render(S,S.cur);detS.getBoundingClientRect();detS.classList.remove('init');topS.classList.add('hide');detS.classList.remove('hide')}
 function close(){cancelAnimationFrame(raf);detS.classList.add('hide');topS.classList.remove('hide')}
 const inDetail=()=>!detS.classList.contains('hide');

 /* --- overview --- */
 if(spec.title)document.title=spec.title;
 frame(topL);
 const L={},E={},M={els:[],seq:[],cur:-1,dots:[]};
 for(const k in spec.boundaries||{})boundary(topL,spec.boundaries[k]);
 for(const k in spec.groups||{}){E[k]=group(topL,spec.groups[k]);
  if(spec.details&&spec.details[k]){E[k].classList.add('click');E[k].onclick=()=>open(k)}}
 const lineLayer=mk('g',{},topL),dotLayer=mk('g',{},topL),labelLayer=mk('g',{},topL),order=[...new Set((spec.steps||[]).flatMap(s=>s.along||[]))].filter(k=>typeof (spec.edges[k]||'')!=='string');
 for(const k in spec.edges){const e=spec.edges[k];L[k]=link(lineLayer,e);
  if(typeof e!=='string')edgeLabel(labelLayer,L[k],e,spec.numbers&&order.includes(k)?order.indexOf(k)+1:0)}
 for(const k in spec.nodes){const n=spec.nodes[k];E[k]=card(topL,{...cardSize(spec,n),cx:n.x})}
 M.els=Object.values(E);
 M.seq=(spec.steps||[]).map(s=>s.at?['h',s.at.map(id=>need(E,id,'node or group'))]
  :s.along?['m',s.along.map(id=>need(L,id,'edge')),s.dur||1]
  :['o',[need(E,s.open,'group')],s.open]);
 describe();
 M.dots=Array.from({length:Math.max(1,...M.seq.map(p=>p[0]==='m'?p[1].length:0))},()=>dot(dotLayer));
 if(q.get('step')!=null){M.cur=clampStep(q.get('step'),M);topS.classList.add('init');render(M,M.cur,+(q.get('u')||1));topS.getBoundingClientRect();topS.classList.remove('init')}
 if(q.get('view'))open(q.get('view'));
 const forward=()=>inDetail()?DS.cur>=DS.seq.length-1?close():go(DS,1):go(M,1),backward=()=>inDetail()?DS.cur<=0?close():go(DS,-1):go(M,-1);
 addEventListener('keydown',e=>{const k=e.code,fwd=k==='ArrowRight'||k==='Space'||k==='PageDown',back=k==='ArrowLeft'||k==='PageUp';
  if(k==='Space'&&e.target.closest('button'))return;
  if(k==='Escape'||k==='Backspace')close();else if(fwd||back){e.preventDefault();fwd?forward():backward()}});
 if(![...q.keys()].length)controls();
 if(q.has('check'))reportProblems(spec,{topL,nodes:E,links:L,geometry:G});

 /* The same story in words, for screen readers. */
 function describe(){const name=id=>(spec.nodes[id]||(spec.groups||{})[id]).label;topS.setAttribute('role','img');
  topS.setAttribute('aria-label',[spec.title,spec.subtitle].filter(Boolean).join('. '));
  const story=(spec.steps||[]).filter(s=>s.at||s.along).map(s=>s.at?s.at.map(name).filter(Boolean).join(', '):s.along.map(k=>spec.edges[k].label).filter(Boolean).join(', ')).filter(Boolean);
  topS.prepend(mk('desc',{},topS,story.join(' > ')))}
 /* Buttons for mouse and touch. Left out when the URL asks for a state, so exports show the drawing only. */
 function controls(){const bar=document.createElement('nav');bar.className='controls';
  for(const [name,sign,f] of [['Step back','←',backward],['Step forward','→',forward]]){const b=document.createElement('button');
   b.textContent=sign;b.ariaLabel=b.title=name;b.onclick=f;bar.appendChild(b)}
  document.body.appendChild(bar)}
}
function showDiagramError(err){const p=document.createElement('pre');p.className='error';p.textContent='Diagram spec error\n\n'+err.message;document.body.appendChild(p);console.error(err)}
