/* Not an example to copy: it uses every feature at once, so that the tests can break each of them. */
const DIAGRAM={
 title:'Example web app',
 subtitle:'Takes orders, stores them, and does the slow work in the background',
 meta:'v2.0 · December 2026',
 facts:[{value:'200 ms',label:'p95 response target'},{value:'99.9 %',label:'availability target'}],
 legend:true, numbers:true,
 canvas:[1690,900], card:{w:250,h:74},
 nodes:{
  user: {label:'User',     tech:'Browser, phone',   icon:'user',     x:185,  y:330},
  web:  {label:'Web app',  tech:'React',            icon:'window',   x:655,  y:330},
  api:  {label:'API',      tech:'Python, FastAPI',  icon:'server',   x:1045, y:330, count:3},
  db:   {label:'Database', tech:'PostgreSQL',       icon:'database', x:1455, y:295},
  cache:{label:'Cache',    tech:'Redis',            icon:'bolt',     x:1455, y:385},
 },
 groups:{
  store:{label:'storage',           x:1310, y:218, w:290, h:224},
  jobs: {label:'background jobs',   x:870,  y:600, w:350, h:130, tiles:['queue','gear','clock','file']},
  ext:  {label:'external services', x:60,   y:600, w:350, h:130, tiles:['mail','card','cloud','lock']},
 },
 boundaries:{
  cloud:{label:'Our cloud', tech:'private network', x:500, y:160, w:1130, h:620},
 },
 edges:{
  request:{d:'M310 330H530',      label:'places an order', tech:'HTTPS'},
  call:   {d:'M780 330H920',      label:'sends it',        tech:'REST, JSON'},
  data:   {d:'M1177 330H1310',    label:'saves it',        tech:'SQL', lx:1246},
  enqueue:{d:'M1045 374V600',     label:'queues the slow work', tech:'AMQP', kind:'async'},
  results:{d:'M1220 665H1455V442',label:'saves results',   tech:'SQL', at:.5},
  send:   {d:'M870 665H410',      label:'charges the card, sends the email', tech:'HTTPS', kind:'async'},
  notify: {d:'M185 600V367',      label:'gets the receipt', tech:'email', kind:'async'},
 },
 steps:[
  {at:['user']}, {along:['request'],dur:.9}, {at:['web']}, {along:['call'],dur:.9}, {at:['api']},
  {along:['data'],dur:.9}, {at:['store','db','cache']},
  {along:['enqueue'],dur:1}, {at:['jobs']}, {open:'jobs'},
  {along:['results'],dur:1}, {at:['store','db']},
  {along:['send'],dur:1.2}, {at:['ext']}, {along:['notify'],dur:1}, {at:['user']},
 ],
 details:{
  jobs:{title:'background jobs', input:{label:'Job request',icon:'list'}, rows:[
   {steps:[{label:'Queue',tech:'RabbitMQ',icon:'queue'},{label:'Worker',tech:'Celery',count:4,icon:'gear'},{label:'Render document',tech:'HTML to PDF',icon:'file'}], result:'receipts · reports · exports', glyph:'doc'},
   {steps:[{label:'Schedule',tech:'cron, 02:00',icon:'clock'},{label:'Worker',tech:'Celery',icon:'gear'}], result:'nightly cleanup · backups', glyph:'check'},
  ]},
 },
};
