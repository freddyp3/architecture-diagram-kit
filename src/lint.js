/* Layout and spec checks, run by bin/check.sh in a real browser, so that text is measured and not guessed.
   problems(spec, page) -> ["error: ...", "warning: ..."]. An error makes the drawing wrong or misleading; a warning makes it harder to read. */
const MOST={label:3, words:40, boxes:10, second:1/3};
const FIELDS={
 spec:['title','subtitle','meta','facts','legend','numbers','canvas','card','nodes','groups','boundaries','edges','steps','details','icons','glyphs'],
 nodes:['label','tech','count','external','icon','x','y','w','h','scale'], groups:['label','x','y','w','h','tiles'],
 boundaries:['label','tech','x','y','w','h'], edges:['d','label','tech','kind','both','at','lx','ly'], steps:['at','along','dur','open'],
};
function problems(spec,{topL,nodes:E,links:L,geometry:G}){
 const out=[],err=m=>out.push('error: '+m),warn=m=>out.push('warning: '+m),[W,H]=spec.canvas||[1720,900];
 const N=spec.nodes||{},groups=spec.groups||{},bounds=spec.boundaries||{},edges=spec.edges||{},near=(a,b)=>Math.abs(a-b)<=1.5;
 const unknown=(o,kind,where)=>Object.keys(o).forEach(k=>{if(!FIELDS[kind].includes(k))err(`${where} has an unknown field "${k}"`)});
 unknown(spec,'spec','the spec');for(const kind of ['nodes','groups','boundaries','edges'])for(const [k,o] of Object.entries(spec[kind]||{}))if(typeof o!=='string')unknown(o,kind,`${kind}.${k}`);
 (spec.steps||[]).forEach((s,i)=>unknown(s,'steps',`steps[${i}]`));

 const rect=(x,y,w,h)=>({x0:x,y0:y,x1:x+w,y1:y+h}),R={};
 for(const [k,n] of Object.entries(N)){const {w=G.cardW,h=G.cardH}={...spec.card,...n};R[k]=rect(n.x-w/2,n.y-h/2,w,h);R[k].copy=n.count?G.copy:0}
 for(const [k,g] of Object.entries(groups))R[k]=rect(g.x,g.y,g.w,g.h);
 const hit=(a,b)=>a.x0<b.x1-1&&b.x0<a.x1-1&&a.y0<b.y1-1&&b.y0<a.y1-1,inside=(a,b)=>a.x0>=b.x0&&a.x1<=b.x1&&a.y0>=b.y0&&a.y1<=b.y1;
 /* A line may also touch the edge of the copies drawn behind a card with a count. */
 const onBorder=([x,y],r)=>{const c=r.copy||0;return x>=r.x0-1.5&&x<=r.x1+c+1.5&&y>=r.y0-1.5&&y<=r.y1+c+1.5
  &&(near(x,r.x0)||near(x,r.x1)||near(x,r.x1+c)||near(y,r.y0)||near(y,r.y1)||near(y,r.y1+c))};
 const canvas=rect(0,0,W,H),box=el=>{const b=el.getBBox();return rect(b.x,b.y,b.width,b.height)};

 const ids=Object.keys(R);
 ids.forEach((a,i)=>{if(!inside(R[a],canvas))err(`"${a}" is partly outside the canvas`);
  ids.slice(i+1).forEach(b=>{if(hit(R[a],R[b])&&!((a in groups)&&inside(R[b],R[a]))&&!((b in groups)&&inside(R[a],R[b])))err(`"${a}" and "${b}" overlap`)})});
 for(const [k,b] of Object.entries(bounds)){const r=rect(b.x,b.y,b.w,b.h);if(!inside(r,canvas))err(`boundary "${k}" is partly outside the canvas`);
  ids.forEach(id=>{if(hit(R[id],r)&&!inside(R[id],r))err(`"${id}" is half inside boundary "${k}"`)})}
 for(const k in N)for(const t of E[k].querySelectorAll('text:not(.count)'))if(box(t).x1>R[k].x1-10||box(t).x0<R[k].x0+4)err(`the text "${t.textContent}" doesn't fit on card "${k}"`);
 for(const k in groups){const n=(groups[k].tiles||[]).length;if(n&&60+(n-1)*G.tileGap+G.tile/2>groups[k].w-4)err(`the tiles of group "${k}" don't fit`)}

 const labels=[];
 for(const [k,l] of Object.entries(L)){const pts=l.pts,ends=[pts[0],pts.at(-1)];
  ends.forEach((p,i)=>{if(!ids.some(id=>onBorder(p,R[id])))err(`edge "${k}" ${i?'ends':'starts'} at ${p.join(' ')}, which isn't on the border of a card or group`)});
  const touches=id=>ends.some(p=>onBorder(p,R[id])||p[0]>R[id].x0&&p[0]<R[id].x1&&p[1]>R[id].y0&&p[1]<R[id].y1);
  pts.slice(1).forEach(([x,y],i)=>{const [a,b]=pts[i],seg={x0:Math.min(a,x)-1.1,x1:Math.max(a,x)+1.1,y0:Math.min(b,y)-1.1,y1:Math.max(b,y)+1.1};
   ids.forEach(id=>{const container=(id in groups)&&!(groups[id].tiles||[]).length,r=R[id],core={x0:r.x0+2,x1:r.x1-2,y0:r.y0+2,y1:r.y1-2};
    if(hit(seg,core)&&!(container&&touches(id)))err(`edge "${k}" runs across "${id}"`)})});
  if(l.label){const r=box(l.label);labels.push([k,r]);if(!inside(r,canvas))err(`the label of edge "${k}" is partly outside the canvas`);
   ids.forEach(id=>{const g=(id in groups)&&!(groups[id].tiles||[]).length;if(hit(r,R[id])&&!(g&&inside(r,R[id])))err(`the label of edge "${k}" covers "${id}"`)})}}
 labels.forEach(([a,r],i)=>{labels.slice(i+1).forEach(([b,t])=>{if(hit(r,t))err(`the labels of edges "${a}" and "${b}" overlap`)});
  for(const [k,l] of Object.entries(L))if(k!==a)l.pts.slice(1).forEach(([x,y],j)=>{const [c,d]=l.pts[j];
   if(hit(r,{x0:Math.min(c,x)-1.1,x1:Math.max(c,x)+1.1,y0:Math.min(d,y)-1.1,y1:Math.max(d,y)+1.1}))err(`the label of edge "${a}" covers edge "${k}"`)})});
 const free=[...topL.querySelectorAll(':scope>.title,:scope>.subtitle,:scope>.fval,:scope>.flabel,:scope>.key')].map(t=>[t.textContent,box(t)]);
 free.forEach(([t,r],i)=>{if(!inside(r,canvas))err(`"${t}" is partly outside the canvas`);
  ids.forEach(id=>{if(hit(r,R[id]))err(`"${t}" covers "${id}"`)});
  for(const [k,b] of Object.entries(bounds))if(hit(r,rect(b.x,b.y,b.w,b.h)))err(`"${t}" covers boundary "${k}"`);
  free.slice(i+1).forEach(([u,s])=>{if(hit(r,s))err(`"${t}" and "${u}" overlap`)})});

 const steps=spec.steps||[],seen=new Set(steps.flatMap(s=>s.at||[])),drawn=new Set(steps.flatMap(s=>s.along||[])),opened=new Set(steps.map(s=>s.open));
 for(const k in N)if(!seen.has(k))warn(`card "${k}" is never reached by a step`);
 for(const k in edges)if(!drawn.has(k))warn(`edge "${k}" is never traced by a step`);
 /* Too much to read */
 const words=t=>(t||'').split(/[\s·]+/).filter(Boolean).length,long=(what,t)=>{if(words(t)>MOST.label)warn(`${what}: "${t}" is long, use ${MOST.label} words or fewer`)};
 for(const kind of ['nodes','groups','edges'])for(const [k,o] of Object.entries(spec[kind]||{})){long(`${kind}.${k}`,o.label);
  if(o.tech&&o.label&&o.label.toLowerCase().includes(o.tech.toLowerCase()))warn(`${kind}.${k}: "${o.tech}" says the same as "${o.label}"`)}
 const second=Object.values(N).filter(n=>n.tech).length;
 if(second>1&&second>MOST.second*Object.keys(N).length)warn(`${second} of ${Object.keys(N).length} cards have a second line: put what matters in the name ("Redis job queue") and drop the rest`);
 const total=[...topL.querySelectorAll('text')].reduce((n,t)=>n+words(t.textContent),0),boxes=ids.length;
 if(total>MOST.words)warn(`${total} words on the drawing, aim for ${MOST.words} or fewer: cut what a reader would guess anyway`);
 if(boxes>MOST.boxes)warn(`${boxes} cards and groups, aim for ${MOST.boxes} or fewer: move some to a detail page`);
 for(const k in spec.details||{})if(!(k in groups))err(`details.${k} has no group with that id`);else if(!opened.has(k))warn(`the detail page "${k}" is only opened by a click`);
 return out;
}
function reportProblems(spec,page){const p=document.createElement('pre');p.id='diagram-check';p.className='error';
 let found;try{found=problems(spec,page)}catch(e){found=['error: '+e.message]}
 p.textContent=['CHECK-START',...found,'CHECK-END'].join('\n');document.body.appendChild(p)}
