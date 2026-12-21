/* Starter spec. Copy this file into your project, edit it, then build and check it:
     python3 <kit>/bin/build.py diagram.js
     <kit>/bin/check.sh diagram.js
   Full reference: <kit>/docs/spec.md. Cards are placed by their centre.
   The sizes below suit this four-card drawing, they are not rules: set canvas and card to whatever suits yours. */
const DIAGRAM={
 title:'My project',
 canvas:[930,440],
 card:{w:230,h:74},
 nodes:{
  user:{label:'User',      tech:'browser',        icon:'user',     x:175, y:127},
  api: {label:'API',       tech:'FastAPI',        icon:'server',   x:465, y:127},
  db:  {label:'PostgreSQL',tech:'users, orders',  icon:'postgresql', x:755, y:127},
  mail:{label:'Email',     tech:'any provider',   icon:'mail',     x:465, y:313},
 },
 groups:{},
 edges:{
  ask:   'M290 127H350',
  query: 'M580 127H640',
  send:  'M465 164V276',
  arrive:{d:'M350 313H175V164', label:'answer'},
 },
 steps:[
  {at:['user']}, {along:['ask'],dur:.6}, {at:['api']}, {along:['query'],dur:.6}, {at:['db']},
  {along:['send'],dur:.7}, {at:['mail']}, {along:['arrive'],dur:1}, {at:['user']},
 ],
 details:{},
};
