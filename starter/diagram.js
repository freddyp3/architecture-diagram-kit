/* Starter spec. Copy this file into your project, edit it, then build and check it:
     python3 <kit>/bin/build.py diagram.js
     <kit>/bin/check.sh diagram.js
   Full reference: <kit>/docs/spec.md. Cards are placed by their centre.
   The sizes below suit this four-card drawing, they are not rules: set canvas and card to whatever suits yours. */
const DIAGRAM={
 title:'My project',
 subtitle:'What it does, in one line',
 legend:true, numbers:true,
 canvas:[1290,720],
 card:{w:250,h:74},
 nodes:{
  user:{label:'User',     tech:'Browser',         icon:'user',     x:185,  y:260},
  api: {label:'API',      tech:'Python, FastAPI', icon:'server',   x:645,  y:260},
  db:  {label:'Database', tech:'PostgreSQL',      icon:'database', x:1105, y:260},
  mail:{label:'Email',    tech:'any provider',    icon:'mail',     x:645,  y:500, external:true},
 },
 groups:{},
 boundaries:{},
 edges:{
  ask:   {d:'M310 260H520',      label:'asks',         tech:'HTTPS, JSON'},
  query: {d:'M770 260H980',      label:'reads, writes',tech:'SQL', both:true},
  send:  {d:'M645 297V463',      label:'sends',        tech:'SMTP', kind:'async'},
  arrive:{d:'M520 500H185V297',  label:'gets the answer', tech:'email', kind:'async', at:.45},
 },
 steps:[
  {at:['user']}, {along:['ask'],dur:.9}, {at:['api']}, {along:['query'],dur:.9}, {at:['db']},
  {along:['send'],dur:.9}, {at:['mail']}, {along:['arrive'],dur:1.1}, {at:['user']},
 ],
 details:{},
};
