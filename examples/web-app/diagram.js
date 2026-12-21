/* A generic web application: request in, data stored, slow work done in the background, user notified. */
const DIAGRAM={
 title:'Example web app',
 canvas:[1340,560], card:{w:260,h:74},
 nodes:{
  user:{label:'User',         icon:'user',      x:190,  y:137},
  web: {label:'React web app',icon:'window',    x:510,  y:137},
  api: {label:'FastAPI server',icon:'server',   x:830,  y:137},
  db:  {label:'PostgreSQL',   icon:'postgresql', x:1150, y:137},
 },
 groups:{
  ext: {label:'external services', x:60,  y:330, w:350, h:130, tiles:['mail','card','cloud','lock']},
  jobs:{label:'background jobs',   x:655, y:330, w:350, h:130, tiles:['queue','gear','clock','file']},
 },
 edges:{
  request:'M320 137H380',
  call:   'M640 137H700',
  data:   'M960 137H1020',
  enqueue:{d:'M830 174V330', label:'slow work', kind:'async'},
  send:   'M655 395H410',
  notify: {d:'M190 330V174', label:'email receipt'},
 },
 steps:[
  {at:['user']}, {along:['request'],dur:.6}, {at:['web']}, {along:['call'],dur:.6}, {at:['api']},
  {along:['data'],dur:.6}, {at:['db']},
  {along:['enqueue'],dur:.9}, {at:['jobs']}, {open:'jobs'},
  {along:['send'],dur:.9}, {at:['ext']}, {along:['notify'],dur:.9}, {at:['user']},
 ],
 details:{
  jobs:{title:'background jobs', input:{label:'Job request',icon:'list'}, rows:[
   {steps:[{label:'Queue',icon:'queue'},{label:'Worker',icon:'gear'},{label:'Render document',icon:'file'}], result:'receipts · reports', glyph:'doc'},
   {steps:[{label:'Schedule',icon:'clock'},{label:'Worker',icon:'gear'}], result:'nightly backups', glyph:'check'},
  ]},
 },
};
