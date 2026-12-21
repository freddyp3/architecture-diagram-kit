/* Starter spec. Copy this file into your project, edit it, then build and check it:
     python3 <kit>/bin/build.py diagram.js
     <kit>/bin/check.sh diagram.js
   Full reference: <kit>/docs/spec.md. Cards are placed by their centre.
   The sizes below suit this four-card drawing, they are not rules: set canvas and card to whatever suits yours. */
const DIAGRAM={
 title:'My project',
 canvas:[1020,440],
 card:{w:260,h:74},
 nodes:{
  user:{label:'User',          icon:'user',     x:190, y:127},
  api: {label:'FastAPI server',icon:'server',   x:510, y:127},
  db:  {label:'PostgreSQL',    icon:'postgresql', x:830, y:127},
  mail:{label:'Email service', icon:'mail',     x:510, y:313},
 },
 groups:{},
 edges:{
  ask:   'M320 127H380',
  query: 'M640 127H700',
  send:  'M510 164V276',
  arrive:{d:'M380 313H190V164', label:'answer'},
 },
 steps:[
  {at:['user']}, {along:['ask'],dur:.6}, {at:['api']}, {along:['query'],dur:.6}, {at:['db']},
  {along:['send'],dur:.7}, {at:['mail']}, {along:['arrive'],dur:1}, {at:['user']},
 ],
 details:{},
};
