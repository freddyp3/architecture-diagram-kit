/* A generic AI product: a recording goes through a chain of models, and the result goes out in several ways.
   Shows named logos in a stage, stacked cards, a diagonal line and a picture of the output. */
const DIAGRAM={
 title:'Example AI pipeline',
 canvas:[1540,640], card:{layout:'stacked'},
 nodes:{
  meeting:{label:'Meeting video',  icon:'video',      x:150, y:170},
  api:    {label:'FastAPI server', icon:'fastapi',    x:920, y:170},
  db:     {label:'PostgreSQL',     icon:'postgresql', x:480, y:467},
 },
 groups:{
  models:{label:'video to notes', x:320, y:83, join:'arrow', tiles:[{icon:'ffmpeg',label:'FFmpeg'},{icon:'openai',label:'Whisper'},{icon:'claude',label:'Claude'}]},
  share: {label:'sent to everyone', x:705, y:380, tiles:[{icon:'slack',label:'Slack'},{icon:'gmail',label:'Gmail'},{icon:'notion',label:'Notion'}]},
  page:  {label:'meeting notes', x:1100, y:83, w:380, h:270, image:'notes.svg'},
 },
 edges:{
  upload:'M240 170H320',
  notes: 'M750 170H830',
  store: 'M830 230L570 407',
  post:  {d:'M920 240V380', label:'action items'},
  show:  'M1010 170H1100',
 },
 steps:[
  {at:['meeting']}, {along:['upload'],dur:.6}, {at:['models']}, {along:['notes'],dur:.6}, {at:['api']},
  {along:['store'],dur:.7}, {at:['db']}, {along:['post'],dur:.7}, {at:['share']}, {along:['show'],dur:.6}, {at:['page']},
 ],
};
