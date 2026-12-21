/* A generic web application: request in, data stored, slow work done in the background, user notified. */
const DIAGRAM={
 title:'Example web app',
 canvas:[1220,560], card:{w:230,h:74},
 nodes:{
  user:{label:'User',      tech:'browser',        icon:'user',     x:175,  y:137},
  web: {label:'Web app',   tech:'React',          icon:'window',   x:465,  y:137},
  api: {label:'API',       tech:'FastAPI',        icon:'server',   x:755,  y:137},
  db:  {label:'PostgreSQL',tech:'orders, users',  icon:'postgresql', x:1045, y:137},
 },
 groups:{
  ext: {label:'external services', x:60,  y:330, w:350, h:130, tiles:['mail','card','cloud','lock']},
  jobs:{label:'background jobs',   x:580, y:330, w:350, h:130, tiles:['queue','gear','clock','file']},
 },
 edges:{
  request:'M290 137H350',
  call:   'M580 137H640',
  data:   'M870 137H930',
  enqueue:{d:'M755 174V330', label:'slow work', kind:'async'},
  send:   'M580 395H410',
  notify: {d:'M175 330V174', label:'email receipt'},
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
